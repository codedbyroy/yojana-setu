import type { Gender, GovtRule, Scheme, StateCode, TargetGroup } from "../../shared/types.ts";
export type { GovtRule, Scheme } from "../../shared/types.ts";

export const STATE_NAME_TO_CODE: Record<string, StateCode> = {
  national: "national",
  india: "national",
  central: "national",
  "central government": "national",
  "government of india": "national",
  up: "up",
  "uttar pradesh": "up",
  bihar: "bihar",
  maharashtra: "maharashtra",
  rajasthan: "rajasthan",
  mp: "mp",
  "madhya pradesh": "mp",
};

export interface SchemeNormalizationDefaults {
  stateCode?: StateCode;
  /** Human-readable fallback accepted for state portals. */
  state?: string | null;
  level?: "national" | "state";
  sourceUrl?: string | null;
  baseUrl?: string;
  scrapedAt?: string;
  idPrefix?: string;
}

export interface GovtRuleNormalizationDefaults {
  stateCode?: StateCode;
  state?: string | null;
  level?: "national" | "state";
  sourceUrl?: string | null;
  baseUrl?: string;
  scrapedAt?: string;
  idPrefix?: string;
}

export interface FetchRetryOptions extends RequestInit {
  /** Number of retries after the first request. Defaults to two. */
  retries?: number;
  /** Per-attempt timeout in milliseconds. Defaults to 8 seconds. */
  timeoutMs?: number;
  /** Initial exponential-backoff delay. Defaults to 250 milliseconds. */
  retryDelayMs?: number;
  /** Optional fetch implementation, useful for tests and alternate runtimes. */
  fetcher?: typeof fetch;
}

export interface HtmlLink {
  text: string;
  href: string;
  title: string | null;
}

export interface ParsedHtml {
  title: string;
  text: string;
  links: HtmlLink[];
  jsonLd: unknown[];
}

const RETRYABLE_STATUSES = new Set([408, 425, 429]);
const DEFAULT_USER_AGENT = "Mozilla/5.0 (compatible; YojanaSetuScraper/1.0)";
const COLLECTION_KEYS = [
  "schemes",
  "schemeList",
  "governmentSchemes",
  "govtRules",
  "rules",
  "releases",
  "announcements",
  "notifications",
  "results",
  "records",
  "items",
  "itemListElement",
  "content",
  "data",
  "response",
  "hits",
  "policies",
];

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, milliseconds)));
}

function isRetryableStatus(status: number): boolean {
  return RETRYABLE_STATUSES.has(status) || status >= 500;
}

function retryAfterMilliseconds(response: Response, fallback: number): number {
  const retryAfter = response.headers.get("retry-after");
  if (!retryAfter) return fallback;
  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, 10_000);
  const date = Date.parse(retryAfter);
  return Number.isNaN(date) ? fallback : Math.min(Math.max(0, date - Date.now()), 10_000);
}

/** Fetch with an abort timeout and bounded retries for network/transient errors. */
export async function fetchWithRetry(
  input: RequestInfo | URL,
  options: FetchRetryOptions = {},
): Promise<Response> {
  const {
    retries = 2,
    timeoutMs = 8_000,
    retryDelayMs = 250,
    fetcher = globalThis.fetch,
    signal: parentSignal,
    ...requestInit
  } = options;
  if (typeof fetcher !== "function") throw new Error("This runtime does not provide fetch().");

  const retryCount = Math.max(0, Math.floor(retries));
  const timeout = Math.max(0, timeoutMs);
  const headers = new Headers(requestInit.headers);
  if (!headers.has("user-agent")) headers.set("user-agent", DEFAULT_USER_AGENT);
  if (!headers.has("accept")) headers.set("accept", "application/json, text/html;q=0.9, */*;q=0.8");

  for (let attempt = 0; attempt <= retryCount; attempt += 1) {
    const controller = new AbortController();
    const abortFromParent = (): void => controller.abort(parentSignal?.reason);
    if (parentSignal?.aborted) throw parentSignal.reason ?? new Error("The scraper request was aborted.");
    parentSignal?.addEventListener("abort", abortFromParent, { once: true });
    const timeoutHandle = timeout
      ? setTimeout(() => controller.abort(new Error(`Scraper request timed out after ${timeout}ms.`)), timeout)
      : undefined;

    let response: Response;
    try {
      response = await fetcher(input, { ...requestInit, headers, signal: controller.signal });
    } catch (error) {
      if (timeoutHandle !== undefined) clearTimeout(timeoutHandle);
      parentSignal?.removeEventListener("abort", abortFromParent);
      if (parentSignal?.aborted) throw parentSignal.reason ?? error;
      if (attempt >= retryCount) throw error;
      await delay(Math.min(retryDelayMs * 2 ** attempt, 4_000));
      continue;
    }

    if (timeoutHandle !== undefined) clearTimeout(timeoutHandle);
    parentSignal?.removeEventListener("abort", abortFromParent);
    if (!isRetryableStatus(response.status) || attempt >= retryCount) return response;

    const wait = retryAfterMilliseconds(response, Math.min(retryDelayMs * 2 ** attempt, 4_000));
    try {
      await response.body?.cancel();
    } catch {
      // A custom fetcher may return an already-consumed body.
    }
    await delay(wait);
  }
  throw new Error("Scraper request exhausted its retry loop.");
}

function decodeHtmlEntities(value: string): string {
  const named: Record<string, string> = {
    amp: "&", apos: "'", bull: "•", copy: "©", gt: ">", hellip: "…",
    ldquo: "“", lsquo: "‘", lt: "<", mdash: "—", nbsp: " ", ndash: "–",
    quot: '"', rdquo: "”", reg: "®", rsquo: "’", trade: "™",
  };
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z][a-z\d]+);/gi, (entity, code: string) => {
    const lower = code.toLowerCase();
    if (lower.startsWith("#x")) {
      const point = Number.parseInt(code.slice(2), 16);
      return Number.isFinite(point) && point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    }
    if (lower.startsWith("#")) {
      const point = Number.parseInt(code.slice(1), 10);
      return Number.isFinite(point) && point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    }
    return named[lower] ?? entity;
  });
}

/** Remove markup and decode common HTML entities. */
export function stripHtml(value: string): string {
  return decodeHtmlEntities(
    value
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
      .replace(/<(?:br|hr)\b[^>]*>/gi, " ")
      .replace(/<\/(?:p|div|li|h[1-6]|article|section|tr)\s*>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  ).replace(/[\u00a0\s]+/g, " ").trim();
}

function readAttribute(attributes: string, name: string): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = attributes.match(new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  const raw = match?.[1] ?? match?.[2] ?? match?.[3];
  return raw ? decodeHtmlEntities(raw.trim()) : null;
}

function resolveHref(href: string, baseUrl?: string): string {
  if (!baseUrl) return href;
  try {
    return new URL(href, baseUrl).toString();
  } catch {
    return href;
  }
}

function parseHtmlLinks(html: string, baseUrl?: string): HtmlLink[] {
  const links: HtmlLink[] = [];
  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)) {
    const attributes = match[1] ?? "";
    const rawHref = readAttribute(attributes, "href");
    const text = stripHtml(match[2] ?? "");
    if (!rawHref || !text || /^(?:javascript:|mailto:|tel:|#)/i.test(rawHref)) continue;
    links.push({ text, href: resolveHref(rawHref, baseUrl), title: readAttribute(attributes, "title") });
  }
  return links;
}

/** Parse government HTML without requiring a browser or DOM package. */
export function parseHtml(html: string, baseUrl?: string): ParsedHtml {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  const jsonLd: unknown[] = [];
  const scriptPattern = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  for (const match of html.matchAll(scriptPattern)) {
    const attributes = match[1] ?? "";
    if (!/application\/ld\+json/i.test(readAttribute(attributes, "type") ?? "")) continue;
    const parsed = parseJson(match[2] ?? "");
    if (Array.isArray(parsed)) jsonLd.push(...parsed);
    else if (parsed !== null) jsonLd.push(parsed);
  }
  return {
    title: titleMatch ? stripHtml(titleMatch[1] ?? "") : "",
    text: stripHtml(html.replace(scriptPattern, " ")),
    links: parseHtmlLinks(html, baseUrl),
    jsonLd,
  };
}

export const parseHTML = parseHtml;

/** Parse JSON, including common anti-XSSI prefixes and simple JSONP wrappers. */
export function parseJson<T = unknown>(input: string): T | null {
  let text = input.replace(/^\uFEFF/, "").trim();
  if (!text) return null;
  text = text.replace(/^\)\]\}',?\s*/, "");
  try {
    return JSON.parse(text) as T;
  } catch {
    const jsonp = text.match(/^[\w.$]+\s*\(([\s\S]*)\)\s*;?$/);
    if (!jsonp?.[1]) return null;
    try {
      return JSON.parse(jsonp[1]) as T;
    } catch {
      return null;
    }
  }
}

export const parseJSON = parseJson;

export async function parseJsonResponse<T = unknown>(response: Response): Promise<T | null> {
  return parseJson<T>(await response.text());
}

function normalizedKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z\d]/g, "");
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function getProperty(record: Record<string, unknown>, names: string[]): unknown {
  const wanted = new Set(names.map(normalizedKey));
  for (const [key, value] of Object.entries(record)) {
    if (wanted.has(normalizedKey(key)) && value !== undefined && value !== null) return value;
  }
  return undefined;
}

function unwrapRecord(value: unknown): Record<string, unknown> | null {
  const outer = asRecord(value);
  if (!outer) return null;
  const inner = asRecord(getProperty(outer, ["_source", "scheme", "rule", "item"]));
  return inner ? { ...inner, ...outer } : outer;
}

function valueToText(value: unknown, depth = 0): string {
  if (value === null || value === undefined || depth > 5) return "";
  if (typeof value === "string") return stripHtml(value);
  if (typeof value === "number" || typeof value === "bigint") return String(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.map((item) => valueToText(item, depth + 1)).filter(Boolean).join("; ");
  const record = asRecord(value);
  if (!record) return "";
  const nested = getProperty(record, ["en", "english", "label", "name", "title", "text", "value", "amount", "description"]);
  return nested === undefined ? "" : valueToText(nested, depth + 1);
}

function firstValue(record: Record<string, unknown>, names: string[]): unknown {
  return getProperty(record, names);
}

function firstText(record: Record<string, unknown>, names: string[]): string {
  return valueToText(firstValue(record, names));
}

function textForList(value: unknown): string {
  if (typeof value !== "string") return valueToText(value);
  return decodeHtmlEntities(value
    .replace(/<br\b[^>]*>/gi, "\n")
    .replace(/<\/(?:p|li|div|h[1-6])\s*>/gi, "\n")
    .replace(/<[^>]+>/g, " "));
}

function splitList(value: unknown): string[] {
  const values = Array.isArray(value) ? value : value === null || value === undefined ? [] : [value];
  const result: string[] = [];
  const seen = new Set<string>();
  for (const item of values) {
    const text = textForList(item);
    for (const part of text.split(/[\r\n;]+/)) {
      const clean = stripHtml(part).trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        result.push(clean);
      }
    }
  }
  return result;
}

function normalizeDate(value: unknown): string | null {
  const text = valueToText(value);
  if (!text) return null;
  const indian = text.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/);
  if (indian) {
    const day = Number(indian[1]);
    const month = Number(indian[2]);
    const year = Number(indian[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day) {
      return date.toISOString().slice(0, 10);
    }
  }
  const timestamp = Date.parse(text);
  return Number.isNaN(timestamp) ? null : new Date(timestamp).toISOString().slice(0, 10);
}

function normalizeTimestamp(value: unknown, fallback: string): string {
  const text = valueToText(value);
  if (!text) return fallback;
  const timestamp = Date.parse(text);
  return Number.isNaN(timestamp) ? fallback : new Date(timestamp).toISOString();
}

function normalizeUrl(value: unknown, baseUrl?: string): string | null {
  const raw = valueToText(value);
  if (!raw || /^(?:javascript:|mailto:|tel:|data:)/i.test(raw)) return null;
  try {
    const url = baseUrl ? new URL(raw, baseUrl) : new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function slugify(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z\d]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
}

function normalizedId(explicit: string, name: string, idPrefix?: string): string {
  const base = slugify(explicit || name) || `record-${slugify(name) || "unknown"}`;
  const prefix = slugify(idPrefix ?? "");
  if (!prefix || base === prefix || base.startsWith(`${prefix}-`)) return base;
  return `${prefix}-${base}`;
}

function collectRecords(value: unknown, depth = 0, seen = new Set<object>()): unknown[] | null {
  if (Array.isArray(value)) return value;
  const record = asRecord(value);
  if (!record || depth > 8 || seen.has(record)) return null;
  seen.add(record);
  for (const key of COLLECTION_KEYS) {
    const nested = getProperty(record, [key]);
    if (nested === undefined) continue;
    const result = collectRecords(nested, depth + 1, seen);
    if (result !== null) return result;
  }
  for (const nested of Object.values(record)) {
    if (!nested || typeof nested !== "object") continue;
    const result = collectRecords(nested, depth + 1, seen);
    if (result !== null) return result;
  }
  return getProperty(record, ["name", "schemeName", "title", "ruleTitle", "pressReleaseTitle"]) !== undefined
    ? [record]
    : null;
}

function deduplicate<T extends { id: string }>(records: T[]): T[] {
  const seen = new Set<string>();
  return records.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function stateCodeFrom(record: Record<string, unknown>, defaults: SchemeNormalizationDefaults | GovtRuleNormalizationDefaults): StateCode {
  const rawState = firstText(record, ["stateCode", "state_code", "state", "stateName", "state_name", "jurisdiction"]);
  const normalizedState = rawState.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  const rawStateCode = Object.hasOwn(STATE_NAME_TO_CODE, normalizedState)
    ? STATE_NAME_TO_CODE[normalizedState]
    : undefined;
  if (rawStateCode) return rawStateCode;

  const level = firstText(record, ["level", "schemeLevel", "governmentLevel", "scope"]).toLowerCase();
  if (/national|central|india/.test(level)) return "national";

  const defaultState = (defaults.state ?? "").trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  const defaultStateCode = Object.hasOwn(STATE_NAME_TO_CODE, defaultState)
    ? STATE_NAME_TO_CODE[defaultState]
    : undefined;
  if (defaultStateCode) return defaultStateCode;
  return defaults.stateCode ?? "national";
}

const TARGET_GROUP_VALUES: readonly TargetGroup[] = ["farmers", "families", "students", "women", "seniors"];

function explicitTargetGroup(value: unknown): TargetGroup | null {
  const text = valueToText(value).toLowerCase().trim();
  return TARGET_GROUP_VALUES.find((group) => group === text) ?? null;
}

function inferTargetGroup(record: Record<string, unknown>): TargetGroup {
  const explicit = explicitTargetGroup(firstValue(record, ["targetGroup", "target_group", "beneficiaryGroup"]));
  if (explicit) return explicit;
  const tags = splitList(firstValue(record, ["tags", "keywords", "targetGroups", "audience"]));
  for (const tag of tags) {
    const value = tag.toLowerCase();
    if (/farmer|kisan|agricultur|crop/.test(value)) return "farmers";
    if (/student|scholarship|education|school|college|university/.test(value)) return "students";
    if (/senior|elder|old age|vayoshri/.test(value)) return "seniors";
    if (/women|woman|girl|beti|ladki|maternal/.test(value)) return "women";
    if (/famil|household|health|housing|awas|pmjay|insurance/.test(value)) return "families";
  }
  const category = firstText(record, ["category", "categoryName", "schemeCategory", "sector", "theme"]);
  const value = category.toLowerCase();
  if (/farmer|kisan|agricultur|crop/.test(value)) return "farmers";
  if (/student|scholarship|education|school|college|university/.test(value)) return "students";
  if (/senior|elder|old age|vayoshri/.test(value)) return "seniors";
  if (/women|woman|girl|beti|ladki|maternal/.test(value)) return "women";
  if (/famil|household|health|housing|awas|pmjay|insurance/.test(value)) return "families";
  // TargetGroup is required by D1; use families when source metadata has no signal,
  // including national fallback records, rather than inferring from an amount or rule.
  return "families";
}

function nullableNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : null;
  if (typeof value !== "string" || !/^\s*(?:₹|INR\s*)?[\d,]+(?:\.\d+)?\s*$/i.test(value)) return null;
  const parsed = Number(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function nullableBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  return ["true", "1", "yes", "required"].includes(valueToText(value).toLowerCase());
}

function nullableGender(value: unknown): Gender | null {
  const text = valueToText(value).toLowerCase().trim();
  return text === "male" || text === "female" || text === "other" ? text : null;
}

/** Normalize one loosely shaped source record to the shared D1 Scheme row. */
export function normalizeScheme(input: unknown, defaults: SchemeNormalizationDefaults = {}): Scheme | null {
  const record = unwrapRecord(input);
  if (!record) return null;
  const name = firstText(record, ["name", "schemeName", "schemeTitle", "title", "programName", "programmeName"]);
  if (!name) return null;

  const scrapedAt = normalizeTimestamp(defaults.scrapedAt, new Date().toISOString());
  const rawUrl = firstValue(record, ["applicationUrl", "applyUrl", "applicationLink", "applyLink", "portalUrl", "officialUrl", "sourceUrl", "websiteUrl", "url", "link", "href"]);
  const officialUrl = normalizeUrl(rawUrl, defaults.baseUrl ?? defaults.sourceUrl ?? undefined)
    ?? normalizeUrl(defaults.sourceUrl, defaults.baseUrl);
  const description = firstText(record, ["description", "details", "about", "summary", "shortDescription", "briefDescription"]);
  const howToApply = firstText(record, ["howToApply", "applicationProcess", "applicationInstructions", "applyDetails"])
    || "Check the official portal or relevant government office for current application instructions.";
  const explicitId = firstText(record, ["id", "schemeId", "schemeCode", "scheme_id", "code", "slug"]);

  return {
    id: normalizedId(explicitId, name, defaults.idPrefix),
    name,
    description,
    stateCode: stateCodeFrom(record, defaults),
    targetGroup: inferTargetGroup(record),
    benefit: firstText(record, ["benefit", "benefits", "financialAssistance", "assistance", "incentive", "entitlements"]),
    eligibility: splitList(firstValue(record, ["eligibility", "eligibilityCriteria", "eligibilityCriteriaText", "beneficiaryCriteria", "whoCanApply"])),
    documents: splitList(firstValue(record, ["documents", "documentsRequired", "requiredDocuments", "documentList"])),
    howToApply,
    officialUrl,
    minAge: nullableNumber(firstValue(record, ["minAge", "minimumAge", "ageMin"])),
    maxAge: nullableNumber(firstValue(record, ["maxAge", "maximumAge", "ageMax"])),
    maxAnnualIncomeInr: nullableNumber(firstValue(record, ["maxAnnualIncomeInr", "maxAnnualIncome", "maximumAnnualIncomeInr", "incomeLimitInr"])),
    requiresFarmer: nullableBoolean(firstValue(record, ["requiresFarmer", "farmerOnly", "farmerRequired"])),
    gender: nullableGender(firstValue(record, ["gender", "eligibleGender"])),
    createdAt: normalizeTimestamp(firstValue(record, ["createdAt", "created_at", "createdOn"]), scrapedAt),
    updatedAt: normalizeTimestamp(firstValue(record, ["updatedAt", "updated_at", "lastUpdated", "updatedOn", "modifiedAt", "modifiedOn"]), scrapedAt),
  };
}

/** Normalize a payload containing one or many schemes. */
export function normalizeSchemes(payload: unknown, defaults: SchemeNormalizationDefaults = {}): Scheme[] {
  return deduplicate((collectRecords(payload) ?? [])
    .map((record) => normalizeScheme(record, defaults))
    .filter((item): item is Scheme => item !== null));
}

function summaryFrom(details: string): string {
  const trimmed = details.trim();
  if (!trimmed) return "Government update.";
  const firstSentence = trimmed.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? trimmed;
  return firstSentence.length <= 200 ? firstSentence : `${firstSentence.slice(0, 197).trimEnd()}...`;
}

/** Normalize one loosely shaped source record to the shared D1 GovtRule row. */
export function normalizeGovtRule(input: unknown, defaults: GovtRuleNormalizationDefaults = {}): GovtRule | null {
  const record = unwrapRecord(input);
  if (!record) return null;
  const title = firstText(record, ["title", "ruleTitle", "notificationTitle", "pressReleaseTitle", "name", "subject", "headline"]);
  if (!title) return null;
  const scrapedAt = normalizeTimestamp(defaults.scrapedAt, new Date().toISOString());
  const details = firstText(record, ["description", "details", "body", "content", "fullText", "summary"]);
  const suppliedSummary = firstText(record, ["summary", "shortDescription", "briefDescription"]);
  const summary = suppliedSummary ? summaryFrom(suppliedSummary) : summaryFrom(details || title);
  const sourceUrl = normalizeUrl(firstValue(record, ["sourceUrl", "source_url", "officialUrl", "url", "link", "href"]), defaults.baseUrl ?? defaults.sourceUrl ?? undefined)
    ?? normalizeUrl(defaults.sourceUrl, defaults.baseUrl);
  const explicitId = firstText(record, ["id", "ruleId", "notificationId", "releaseId", "code", "slug"]);
  return {
    id: normalizedId(explicitId, title, defaults.idPrefix),
    title,
    summary,
    details: details || summary,
    stateCode: stateCodeFrom(record, defaults),
    category: firstText(record, ["category", "type", "ruleType", "topic", "subjectCategory"]) || "government-update",
    effectiveDate: normalizeDate(firstValue(record, ["effectiveDate", "effective_date", "effectiveFrom", "commencementDate", "comesIntoForce"])),
    sourceUrl,
    createdAt: normalizeTimestamp(firstValue(record, ["createdAt", "created_at", "createdOn"]), scrapedAt),
    updatedAt: normalizeTimestamp(firstValue(record, ["updatedAt", "updated_at", "lastUpdated", "updatedOn", "modifiedAt", "modifiedOn"]), scrapedAt),
  };
}

/** Normalize a payload containing one or many government rules/releases. */
export function normalizeGovtRules(payload: unknown, defaults: GovtRuleNormalizationDefaults = {}): GovtRule[] {
  return deduplicate((collectRecords(payload) ?? [])
    .map((record) => normalizeGovtRule(record, defaults))
    .filter((item): item is GovtRule => item !== null));
}

interface HtmlCard {
  html: string;
  attributes: string;
}

function findHtmlCards(html: string): HtmlCard[] {
  const cards: HtmlCard[] = [];
  for (const match of html.matchAll(/<(article|li|div)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi)) {
    const attributes = match[2] ?? "";
    if (/(?:scheme|yojana|benefit|welfare|program|programme|card|result|release|press|notification|news|policy)/i.test(attributes)) {
      cards.push({ html: match[3] ?? "", attributes });
    }
  }
  return cards;
}

function cardTitle(html: string): string {
  const heading = html.match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]\s*>/i);
  if (heading) return stripHtml(heading[1] ?? "");
  const link = html.match(/<a\b[^>]*>([\s\S]*?)<\/a\s*>/i);
  return link ? stripHtml(link[1] ?? "") : "";
}

function cardDescription(html: string): string {
  const match = html.match(/<(?:p|summary)\b[^>]*>([\s\S]*?)<\/(?:p|summary)\s*>/i);
  return match ? stripHtml(match[1] ?? "") : "";
}

function cardDate(html: string): string | null {
  const time = html.match(/<time\b([^>]*)>([\s\S]*?)<\/time\s*>/i);
  if (!time) return null;
  const date = readAttribute(time[1] ?? "", "datetime") ?? stripHtml(time[2] ?? "");
  return date || null;
}

function firstCardLink(html: string, baseUrl?: string): HtmlLink | null {
  return parseHtmlLinks(html, baseUrl)[0] ?? null;
}

function genericLinkLabel(value: string): boolean {
  const label = value.replace(/[.!?]+$/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  return /^(?:apply(?: now)?|learn more|read more|know more|click here|view(?: all| more| details)?|see all|browse all|more details|details|home|back|next|previous|(?:government |state |central )?schemes?(?: list)?|yojanas?|programs?|programmes?|benefits?|rules?|notifications?(?: list)?|press releases?|(?:all|latest) releases?|release archive|search schemes?)$/.test(label);
}

/** Extract scheme-like records from an HTML listing and its JSON-LD metadata. */
export function parseHtmlSchemes(html: string, defaults: SchemeNormalizationDefaults = {}): Scheme[] {
  const baseUrl = defaults.baseUrl ?? defaults.sourceUrl ?? undefined;
  const parsed = parseHtml(html, baseUrl);
  const records: Scheme[] = parsed.jsonLd.flatMap((item) => normalizeSchemes(item, defaults));
  for (const card of findHtmlCards(html)) {
    const name = cardTitle(card.html);
    if (!name || !/(?:scheme|yojana|benefit|welfare|program|programme|scholarship|pension|subsidy)/i.test(`${name} ${card.attributes}`)) continue;
    const link = firstCardLink(card.html, baseUrl);
    const item = normalizeScheme({
      name,
      description: cardDescription(card.html),
      sourceUrl: link?.href ?? defaults.sourceUrl,
      applicationUrl: link?.href,
      updatedAt: cardDate(card.html),
    }, defaults);
    if (item) records.push(item);
  }
  const relevant = /scheme|yojana|benefit|welfare|program|programme|scholarship|pension|subsidy/i;
  for (const link of parsed.links) {
    if (!relevant.test(`${link.href} ${link.text}`) || link.text.length < 4 || genericLinkLabel(link.text)) continue;
    const item = normalizeScheme({ name: link.text, sourceUrl: link.href, applicationUrl: link.href }, defaults);
    if (item) records.push(item);
  }
  return deduplicate(records);
}

/** Extract rule, notification, policy, or PIB-release records from HTML. */
export function parseHtmlGovtRules(html: string, defaults: GovtRuleNormalizationDefaults = {}): GovtRule[] {
  const baseUrl = defaults.baseUrl ?? defaults.sourceUrl ?? undefined;
  const parsed = parseHtml(html, baseUrl);
  const records: GovtRule[] = parsed.jsonLd.flatMap((item) => normalizeGovtRules(item, defaults));
  for (const card of findHtmlCards(html)) {
    const title = cardTitle(card.html);
    if (!title || !/(?:rule|notification|gazette|circular|policy|order|release|press|act|guideline|advisory)/i.test(`${title} ${card.attributes}`)) continue;
    const link = firstCardLink(card.html, baseUrl);
    const item = normalizeGovtRule({
      title,
      details: cardDescription(card.html),
      sourceUrl: link?.href ?? defaults.sourceUrl,
    }, defaults);
    if (item) records.push(item);
  }
  const relevant = /pressrelease|release|notification|gazette|\brules?\b|circular|policy|\bacts?\b|guideline|advisory/i;
  for (const link of parsed.links) {
    if (!relevant.test(`${link.href} ${link.text}`) || link.text.length < 5 || genericLinkLabel(link.text)) continue;
    const item = normalizeGovtRule({ title: link.text, sourceUrl: link.href }, defaults);
    if (item) records.push(item);
  }
  return deduplicate(records);
}
