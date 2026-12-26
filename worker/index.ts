/**
 * YojanaSetu API — Cloudflare Worker backed by D1.
 *
 * Endpoints:
 *   GET  /api/schemes?state=&group=&q=
 *   GET  /api/rules?state=&q=
 *   POST /api/eligibility   ({ stateCode, targetGroup?, age?,
 *                              annualIncomeInr?, occupation?, gender? })
 *   GET  /api/apply/:id     302 redirect to the scheme's apply page
 *   GET  /api/states          all jurisdictions with scheme/rule counts
 *   GET  /api/health
 *
 * List endpoints return bare JSON arrays. Errors return
 * `{ "error": "..." }` with a 4xx/5xx status.
 */
import { missingEligibilityChecks } from "../shared/eligibilityConditions.ts";
import {
  ELIGIBILITY_CHECKS,
  STATE_CODES,
  STATE_KIND,
  STATE_NAMES,
  TARGET_GROUPS,
  isApplyMode,
  isGender,
  isLinkStatus,
  isOccupation,
  isStateCode,
  isTargetGroup,
} from "../shared/types.ts";
import type {
  ApplyMode,
  EligibilityInput,
  EligibilityResult,
  Gender,
  GovtRule,
  LinkStatus,
  Occupation,
  Scheme,
  StateCode,
  StateSummary,
  TargetGroup,
} from "../shared/types.ts";

/**
 * Minimal subset of the D1 API used by this worker. Declared locally
 * so the file type-checks without `@cloudflare/workers-types`; it is
 * structurally compatible with the real `D1Database` binding.
 */
export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  all<T>(): Promise<{ results: T[] }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

export interface Env {
  DB: D1DatabaseLike;
}

// ---------------------------------------------------------------------
// Row shapes as stored in D1 (snake_case), mapped to shared types.
// ---------------------------------------------------------------------

interface SchemeRow {
  id: string;
  name: string;
  name_hi?: string | null;
  description: string;
  description_hi?: string | null;
  benefit_hi?: string | null;
  eligibility_hi?: string | null;
  documents_hi?: string | null;
  how_to_apply_hi?: string | null;
  apply_steps_hi?: string | null;
  requires_graduate?: number;
  state_code: StateCode;
  target_group: TargetGroup;
  benefit: string;
  eligibility: string;
  documents: string;
  how_to_apply: string;
  official_url: string | null;
  // Deep-link columns (migration 0002). Optional so rows read before
  // the migration is applied still map cleanly.
  scheme_url?: string | null;
  apply_url?: string | null;
  apply_mode?: string | null;
  apply_steps?: string | null;
  helpline?: string | null;
  link_checked_at?: string | null;
  link_status?: string | null;
  min_age: number | null;
  max_age: number | null;
  max_annual_income_inr: number | null;
  requires_farmer: number;
  gender: Gender | null;
  created_at: string;
  updated_at: string;
}

interface GovtRuleRow {
  id: string;
  title: string;
  summary: string;
  details: string;
  state_code: StateCode;
  category: string;
  effective_date: string | null;
  source_url: string | null;
  created_at: string;
  updated_at: string;
}

const SCHEME_COLUMNS =
  "id, name, name_hi, description, description_hi, benefit_hi, " +
  "eligibility_hi, documents_hi, how_to_apply_hi, apply_steps_hi, " +
  "requires_graduate, state_code, target_group, benefit, eligibility, " +
  "documents, how_to_apply, official_url, scheme_url, " +
  "apply_url, apply_mode, apply_steps, helpline, link_checked_at, " +
  "link_status, min_age, max_age, max_annual_income_inr, requires_farmer, " +
  "gender, created_at, updated_at";

const RULE_COLUMNS =
  "id, title, summary, details, state_code, category, effective_date, " +
  "source_url, created_at, updated_at";

function parseJsonStringArray(text: string): string[] {
  try {
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

/**
 * Official hosts that are not under `.gov.in` / `.nic.in` but whose
 * links may be returned. Everything else must be a government host.
 */
export const ALLOWED_HOSTS: readonly string[] = ["mahadiscom.in"];

/**
 * Last line of defence against bad scraped data: only return outbound
 * URLs that use https and sit on a `.gov.in` / `.nic.in` host (or an
 * explicitly allowed host). Anything else becomes `null`.
 */
export function sanitizeOutboundUrl(
  value: string | null | undefined,
): string | null {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase();
  if (
    host === "gov.in" ||
    host.endsWith(".gov.in") ||
    host === "nic.in" ||
    host.endsWith(".nic.in")
  ) {
    return value;
  }
  if (ALLOWED_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))) {
    return value;
  }
  return null;
}

const LINK_STALE_AFTER_MS = 45 * 24 * 60 * 60 * 1000;

/**
 * True when links were last checked more than 45 days ago, or never.
 * Accepts ISO dates and the `YYYY-MM-DD HH:MM:SS` shape stored by D1.
 */
export function computeLinkStale(
  linkCheckedAt: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!linkCheckedAt) return true;
  let iso = linkCheckedAt.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    iso = `${iso}T00:00:00Z`;
  } else {
    iso = iso.replace(" ", "T");
    if (!/(Z|[+-]\d{2}:?\d{2})$/.test(iso)) {
      iso = `${iso}Z`;
    }
  }
  const checkedAt = Date.parse(iso);
  if (Number.isNaN(checkedAt)) return true;
  return now.getTime() - checkedAt > LINK_STALE_AFTER_MS;
}

export function mapSchemeRow(row: SchemeRow): Scheme {
  const linkStatus: LinkStatus = isLinkStatus(row.link_status)
    ? row.link_status
    : "unchecked";
  const applyMode: ApplyMode = isApplyMode(row.apply_mode)
    ? row.apply_mode
    : "unknown";

  // Fall back to the legacy official_url for rows read before
  // migration 0002 backfilled scheme_url.
  let schemeUrl = sanitizeOutboundUrl(row.scheme_url ?? row.official_url);
  let applyUrl = sanitizeOutboundUrl(row.apply_url);
  if (linkStatus === "dead") {
    // Never present a dead link as clickable.
    schemeUrl = null;
    applyUrl = null;
  }

  return {
    id: row.id,
    name: row.name,
    nameHi: row.name_hi ?? null,
    description: row.description,
    descriptionHi: row.description_hi ?? null,
    stateCode: row.state_code,
    targetGroup: row.target_group,
    benefit: row.benefit,
    benefitHi: row.benefit_hi ?? null,
    eligibility: parseJsonStringArray(row.eligibility),
    eligibilityHi: parseJsonStringArray(row.eligibility_hi ?? "[]"),
    documents: parseJsonStringArray(row.documents),
    documentsHi: parseJsonStringArray(row.documents_hi ?? "[]"),
    howToApply: row.how_to_apply,
    howToApplyHi: row.how_to_apply_hi ?? null,
    applyStepsHi: parseJsonStringArray(row.apply_steps_hi ?? "[]"),
    requiresGraduate: row.requires_graduate === 1,
    schemeUrl,
    applyUrl,
    applyMode,
    applySteps: parseJsonStringArray(row.apply_steps ?? "[]"),
    helpline: row.helpline ?? null,
    linkCheckedAt: row.link_checked_at ?? null,
    linkStatus,
    linkStale: computeLinkStale(row.link_checked_at ?? null),
    officialUrl: applyUrl ?? schemeUrl,
    minAge: row.min_age,
    maxAge: row.max_age,
    maxAnnualIncomeInr: row.max_annual_income_inr,
    requiresFarmer: row.requires_farmer === 1,
    gender: row.gender,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapRuleRow(row: GovtRuleRow): GovtRule {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    details: row.details,
    stateCode: row.state_code,
    category: row.category,
    effectiveDate: row.effective_date,
    sourceUrl: sanitizeOutboundUrl(row.source_url),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ---------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

function errorResponse(message: string, status: number): Response {
  return jsonResponse({ error: message }, status);
}

/** Escape `%`, `_` and `\` so user input cannot act as LIKE wildcards. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

// ---------------------------------------------------------------------
// Eligibility
// ---------------------------------------------------------------------

const TARGET_GROUP_LABELS: Record<TargetGroup, string> = {
  farmers: "farmer families",
  families: "families",
  students: "students",
  women: "women",
  seniors: "senior citizens",
};

/** Format a number with Indian digit grouping, e.g. 250000 -> "2,50,000". */
export function formatIndianNumber(value: number): string {
  const digits = String(Math.trunc(Math.abs(value)));
  if (digits.length <= 3) return digits;
  const lastThree = digits.slice(-3);
  let rest = digits.slice(0, -3);
  const groups: string[] = [];
  while (rest.length > 2) {
    groups.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  groups.unshift(rest);
  return `${groups.join(",")},${lastThree}`;
}

/**
 * Match schemes against user input. A scheme is eligible when no
 * check rules it out; omitted input fields never rule a scheme out.
 * Each failed check adds a plain-language reason.
 */
export function evaluateEligibility(
  schemes: Scheme[],
  input: EligibilityInput,
): EligibilityResult {
  const eligible: Scheme[] = [];
  const ineligible: EligibilityResult["ineligible"] = [];

  for (const scheme of schemes) {
    const reasons: string[] = [];

    if (
      scheme.stateCode !== "national" &&
      scheme.stateCode !== input.stateCode
    ) {
      reasons.push(
        `Only available in ${STATE_NAMES[scheme.stateCode]}`,
      );
    }

    if (
      input.targetGroup !== undefined &&
      scheme.targetGroup !== input.targetGroup
    ) {
      reasons.push(
        `For ${TARGET_GROUP_LABELS[scheme.targetGroup]} only`,
      );
    }

    if (
      input.age !== undefined &&
      scheme.minAge !== null &&
      input.age < scheme.minAge
    ) {
      reasons.push(`Age must be ${scheme.minAge} years or above`);
    }
    if (
      input.age !== undefined &&
      scheme.maxAge !== null &&
      input.age > scheme.maxAge
    ) {
      reasons.push(`Age must be ${scheme.maxAge} years or below`);
    }

    if (
      input.annualIncomeInr !== undefined &&
      scheme.maxAnnualIncomeInr !== null &&
      input.annualIncomeInr > scheme.maxAnnualIncomeInr
    ) {
      reasons.push(
        `Annual family income must be up to ₹${formatIndianNumber(
          scheme.maxAnnualIncomeInr,
        )}`,
      );
    }

    if (
      scheme.requiresFarmer &&
      input.occupation !== undefined &&
      input.occupation !== "farmer"
    ) {
      reasons.push("Only for farmer families");
    }

    if (scheme.requiresGraduate && input.occupation === "student") {
      reasons.push("For graduates or diploma holders who have completed their course");
    }

    if (
      scheme.gender !== null &&
      input.gender !== undefined &&
      scheme.gender !== input.gender
    ) {
      reasons.push(`Only for ${scheme.gender} applicants`);
    }

    for (const check of missingEligibilityChecks(scheme, input.conditions, input.age)) {
      reasons.push(`Must confirm: ${check.replaceAll("-", " ")}`);
    }

    if (reasons.length === 0) {
      eligible.push(scheme);
    } else {
      ineligible.push({ scheme, reasons });
    }
  }

  return { eligible, ineligible };
}

export type EligibilityValidation =
  | { ok: true; input: EligibilityInput }
  | { ok: false; error: string };

/** Validate an untrusted request body as an `EligibilityInput`. */
export function validateEligibilityInput(
  body: unknown,
): EligibilityValidation {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const data = body as Record<string, unknown>;

  if (!isStateCode(data.stateCode)) {
    return {
      ok: false,
      error: `stateCode is required and must be one of: ${STATE_CODES.join(", ")}.`,
    };
  }

  const input: EligibilityInput = { stateCode: data.stateCode };

  if (data.targetGroup !== undefined) {
    if (!isTargetGroup(data.targetGroup)) {
      return {
        ok: false,
        error: `targetGroup must be one of: ${TARGET_GROUPS.join(", ")}.`,
      };
    }
    input.targetGroup = data.targetGroup;
  }

  if (data.age !== undefined) {
    if (
      typeof data.age !== "number" ||
      !Number.isInteger(data.age) ||
      data.age < 0 ||
      data.age > 150
    ) {
      return {
        ok: false,
        error: "age must be a whole number between 0 and 150.",
      };
    }
    input.age = data.age;
  }

  if (data.annualIncomeInr !== undefined) {
    if (
      typeof data.annualIncomeInr !== "number" ||
      !Number.isFinite(data.annualIncomeInr) ||
      data.annualIncomeInr < 0
    ) {
      return {
        ok: false,
        error: "annualIncomeInr must be a non-negative number.",
      };
    }
    input.annualIncomeInr = data.annualIncomeInr;
  }

  if (data.occupation !== undefined) {
    if (!isOccupation(data.occupation)) {
      return {
        ok: false,
        error:
          "occupation must be one of: farmer, student, salaried, " +
          "self-employed, homemaker, retired, other.",
      };
    }
    input.occupation = data.occupation as Occupation;
  }

  if (data.gender !== undefined) {
    if (!isGender(data.gender)) {
      return {
        ok: false,
        error: "gender must be one of: male, female, other.",
      };
    }
    input.gender = data.gender as Gender;
  }

  if (data.conditions !== undefined) {
    if (typeof data.conditions !== "object" || data.conditions === null || Array.isArray(data.conditions)) {
      return { ok: false, error: "conditions must be an object of named yes/no answers." };
    }
    const conditions = data.conditions as Record<string, unknown>;
    for (const [check, answer] of Object.entries(conditions)) {
      if (!(ELIGIBILITY_CHECKS as readonly string[]).includes(check) || typeof answer !== "boolean") {
        return { ok: false, error: "conditions must contain only supported checks with boolean answers." };
      }
    }
    input.conditions = conditions as EligibilityInput["conditions"];
  }

  return { ok: true, input };
}

// ---------------------------------------------------------------------
// Route handlers
// ---------------------------------------------------------------------

async function queryAll<T>(
  env: Env,
  sql: string,
  params: unknown[],
): Promise<T[]> {
  let statement = env.DB.prepare(sql);
  if (params.length > 0) {
    statement = statement.bind(...params);
  }
  const { results } = await statement.all<T>();
  return results;
}

async function listSchemes(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const state = url.searchParams.get("state")?.trim() || null;
  const group = url.searchParams.get("group")?.trim() || null;
  const q = url.searchParams.get("q")?.trim() || null;

  if (state !== null && !isStateCode(state)) {
    return errorResponse(
      `state must be one of: ${STATE_CODES.join(", ")}.`,
      400,
    );
  }
  if (group !== null && !isTargetGroup(group)) {
    return errorResponse(
      `group must be one of: ${TARGET_GROUPS.join(", ")}.`,
      400,
    );
  }

  const clauses: string[] = [];
  const params: unknown[] = [];
  if (state !== null) {
    clauses.push("state_code = ?");
    params.push(state);
  }
  if (group !== null) {
    clauses.push("target_group = ?");
    params.push(group);
  }
  if (q !== null) {
    clauses.push(
      "(name LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' " +
        "OR benefit LIKE ? ESCAPE '\\')",
    );
    const pattern = `%${escapeLike(q)}%`;
    params.push(pattern, pattern, pattern);
  }

  const where =
    clauses.length > 0 ? ` WHERE ${clauses.join(" AND ")}` : "";
  const sql =
    `SELECT ${SCHEME_COLUMNS} FROM schemes${where} ` +
    "ORDER BY updated_at DESC, name ASC";

  const rows = await queryAll<SchemeRow>(env, sql, params);
  return jsonResponse(rows.map(mapSchemeRow));
}

async function listRules(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const state = url.searchParams.get("state")?.trim() || null;
  const q = url.searchParams.get("q")?.trim() || null;

  if (state !== null && !isStateCode(state)) {
    return errorResponse(
      `state must be one of: ${STATE_CODES.join(", ")}.`,
      400,
    );
  }

  const clauses: string[] = [];
  const params: unknown[] = [];
  if (state !== null) {
    clauses.push("state_code = ?");
    params.push(state);
  }
  if (q !== null) {
    clauses.push(
      "(title LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\' " +
        "OR details LIKE ? ESCAPE '\\')",
    );
    const pattern = `%${escapeLike(q)}%`;
    params.push(pattern, pattern, pattern);
  }

  const where =
    clauses.length > 0 ? ` WHERE ${clauses.join(" AND ")}` : "";
  const sql =
    `SELECT ${RULE_COLUMNS} FROM govt_rules${where} ` +
    "ORDER BY updated_at DESC, title ASC";

  const rows = await queryAll<GovtRuleRow>(env, sql, params);
  return jsonResponse(rows.map(mapRuleRow));
}

async function checkEligibility(
  request: Request,
  env: Env,
): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Request body must be valid JSON.", 400);
  }

  const validation = validateEligibilityInput(body);
  if (!validation.ok) {
    return errorResponse(validation.error, 400);
  }
  const { input } = validation;

  const sql =
    `SELECT ${SCHEME_COLUMNS} FROM schemes ` +
    "WHERE state_code = 'national' OR state_code = ? " +
    "ORDER BY updated_at DESC, name ASC";
  const rows = await queryAll<SchemeRow>(env, sql, [input.stateCode]);

  return jsonResponse(evaluateEligibility(rows.map(mapSchemeRow), input));
}

const SCHEME_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

/**
 * `GET /api/apply/:id` — redirect to the scheme's application page.
 * The URL comes from the mapped scheme, so dead links and non-official
 * hosts have already been nulled out by the mapper.
 */
async function applyRedirect(
  idSegment: string,
  env: Env,
): Promise<Response> {
  let id: string;
  try {
    id = decodeURIComponent(idSegment);
  } catch {
    return errorResponse("Malformed scheme id.", 400);
  }
  if (!SCHEME_ID_PATTERN.test(id)) {
    return errorResponse("Malformed scheme id.", 400);
  }

  const sql =
    `SELECT ${SCHEME_COLUMNS} FROM schemes WHERE id = ?`;
  const rows = await queryAll<SchemeRow>(env, sql, [id]);
  const scheme = rows.length > 0 ? mapSchemeRow(rows[0]) : null;

  if (!scheme || !scheme.applyUrl) {
    return errorResponse("No application link", 404);
  }

  return new Response(null, {
    status: 302,
    headers: {
      ...CORS_HEADERS,
      Location: scheme.applyUrl,
      "Cache-Control": "public, max-age=300",
    },
  });
}

/**
 * `GET /api/states` — every jurisdiction with its scheme/rule counts,
 * including zero-count codes, in `STATE_CODES` order.
 */
async function listStates(env: Env): Promise<Response> {
  const countByState =
    "SELECT state_code, COUNT(*) AS count FROM {table} GROUP BY state_code";
  const [schemeCountRows, ruleCountRows] = await Promise.all([
    queryAll<{ state_code: StateCode; count: number }>(
      env,
      countByState.replace("{table}", "schemes"),
      [],
    ),
    queryAll<{ state_code: StateCode; count: number }>(
      env,
      countByState.replace("{table}", "govt_rules"),
      [],
    ),
  ]);
  const schemeCounts = new Map(
    schemeCountRows.map((row) => [row.state_code, row.count]),
  );
  const ruleCounts = new Map(
    ruleCountRows.map((row) => [row.state_code, row.count]),
  );
  const states: StateSummary[] = STATE_CODES.map((code) => ({
    code,
    name: STATE_NAMES[code],
    kind: STATE_KIND[code],
    schemeCount: schemeCounts.get(code) ?? 0,
    ruleCount: ruleCounts.get(code) ?? 0,
  }));
  return jsonResponse(states);
}

// ---------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------

export async function handleRequest(
  request: Request,
  env: Env,
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    if (path === "/" || path === "/api/health") {
      if (request.method !== "GET") {
        return errorResponse("Method not allowed.", 405);
      }
      if (path === "/") {
        return jsonResponse({
          name: "YojanaSetu API",
          endpoints: [
            "GET /api/schemes?state=&group=&q=",
            "GET /api/rules?state=&q=",
            "POST /api/eligibility",
            "GET /api/apply/:id",
            "GET /api/states",
            "GET /api/health",
          ],
        });
      }
      return jsonResponse({ status: "ok" });
    }

    if (path === "/api/schemes") {
      if (request.method !== "GET") {
        return errorResponse("Method not allowed.", 405);
      }
      return await listSchemes(request, env);
    }

    if (path === "/api/rules") {
      if (request.method !== "GET") {
        return errorResponse("Method not allowed.", 405);
      }
      return await listRules(request, env);
    }

    if (path === "/api/eligibility") {
      if (request.method !== "POST") {
        return errorResponse("Method not allowed.", 405);
      }
      return await checkEligibility(request, env);
    }

    if (path === "/api/states") {
      if (request.method !== "GET") {
        return errorResponse("Method not allowed.", 405);
      }
      return await listStates(env);
    }

    const applyMatch = path.match(/^\/api\/apply\/(.+)$/);
    if (applyMatch) {
      if (request.method !== "GET") {
        return errorResponse("Method not allowed.", 405);
      }
      return await applyRedirect(applyMatch[1], env);
    }

    return errorResponse("Not found.", 404);
  } catch (error) {
    console.error("Unhandled error", error);
    return errorResponse("Internal server error.", 500);
  }
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
