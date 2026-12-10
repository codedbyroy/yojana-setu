/**
 * Tests for the YojanaSetu Worker API.
 *
 * Run with Node's built-in test runner (no extra dependencies):
 *   node --experimental-strip-types --test worker/index.test.ts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { URL } from "node:url";
import { conditionInputChecksFor } from "../shared/eligibilityConditions.ts";
import {
  computeLinkStale,
  evaluateEligibility,
  handleRequest,
  validateEligibilityInput,
} from "./index.ts";
import type { Env } from "./index.ts";
import {
  STATE_CODES,
  STATE_KIND,
  STATE_NAMES,
} from "../shared/types.ts";
import type { Scheme, StateCode, StateSummary } from "../shared/types.ts";

function makeScheme(overrides: Partial<Scheme> = {}): Scheme {
  return {
    id: "test-scheme",
    name: "Test Scheme",
    description: "A scheme used in tests.",
    stateCode: "national",
    targetGroup: "families",
    benefit: "₹10,000",
    eligibility: ["Resident of India"],
    documents: ["Aadhaar card"],
    howToApply: "Apply online.",
    schemeUrl: null,
    applyUrl: null,
    applyMode: "unknown",
    applySteps: [],
    helpline: null,
    linkCheckedAt: null,
    linkStatus: "unchecked",
    linkStale: true,
    officialUrl: null,
    minAge: null,
    maxAge: null,
    maxAnnualIncomeInr: null,
    requiresFarmer: false,
    gender: null,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

/** Minimal fake D1 that returns canned rows regardless of the query. */
function makeFakeEnv(schemeRows: object[], ruleRows: object[] = []): Env {
  const db = {
    prepare(sql: string) {
      const rows = sql.includes("govt_rules") ? ruleRows : schemeRows;
      const statement = {
        bind() {
          return statement;
        },
        async all<T>() {
          return { results: rows as unknown as T[] };
        },
      };
      return statement;
    },
  };
  return { DB: db };
}

function schemeRow(overrides: Record<string, unknown> = {}): object {
  return {
    id: "pm-kisan",
    name: "PM-KISAN",
    name_hi: null,
    description: "Income support for farmers.",
    description_hi: null,
    benefit_hi: null,
    eligibility_hi: "[]",
    documents_hi: "[]",
    how_to_apply_hi: null,
    apply_steps_hi: "[]",
    requires_graduate: 0,
    state_code: "national",
    target_group: "farmers",
    benefit: "₹6,000 per year",
    eligibility: '["Landholding farmer families"]',
    documents: '["Aadhaar card"]',
    how_to_apply: "Apply on the portal.",
    official_url: "https://pmkisan.gov.in",
    scheme_url: "https://pmkisan.gov.in/",
    apply_url: "https://pmkisan.gov.in/registrationformnew.aspx",
    apply_mode: "online",
    apply_steps: '["Register on the portal"]',
    helpline: null,
    link_checked_at: "2026-11-02 09:00:00",
    link_status: "ok",
    min_age: 18,
    max_age: null,
    max_annual_income_inr: null,
    requires_farmer: 1,
    gender: null,
    created_at: "2026-01-01 09:00:00",
    updated_at: "2026-11-02 09:00:00",
    ...overrides,
  };
}

// ---------------------------------------------------------------------
// evaluateEligibility
// ---------------------------------------------------------------------

test("eligible when every check passes", () => {
  const scheme = makeScheme({
    minAge: 18,
    maxAge: 60,
    maxAnnualIncomeInr: 250000,
  });
  const result = evaluateEligibility([scheme], {
    stateCode: "national",
    age: 30,
    annualIncomeInr: 200000,
  });
  assert.deepEqual(result.eligible, [scheme]);
  assert.deepEqual(result.ineligible, []);
});

test("omitted input fields never rule a scheme out", () => {
  const scheme = makeScheme({
    minAge: 18,
    maxAnnualIncomeInr: 100000,
    requiresFarmer: true,
    gender: "female",
  });
  const result = evaluateEligibility([scheme], { stateCode: "up" });
  assert.deepEqual(result.eligible, [scheme]);
});

test("state scheme does not apply to another state", () => {
  const scheme = makeScheme({ stateCode: "bihar" });
  const result = evaluateEligibility([scheme], { stateCode: "up" });
  assert.equal(result.eligible.length, 0);
  assert.deepEqual(result.ineligible[0].reasons, [
    "Only available in Bihar",
  ]);
});

test("national scheme applies in every state", () => {
  const scheme = makeScheme({ stateCode: "national" });
  const result = evaluateEligibility([scheme], { stateCode: "mp" });
  assert.deepEqual(result.eligible, [scheme]);
});

test("target group mismatch is reported", () => {
  const scheme = makeScheme({ targetGroup: "students" });
  const result = evaluateEligibility([scheme], {
    stateCode: "national",
    targetGroup: "seniors",
  });
  assert.deepEqual(result.ineligible[0].reasons, ["For students only"]);
});

test("age limits are reported", () => {
  const scheme = makeScheme({ minAge: 60, maxAge: 80 });
  const young = evaluateEligibility([scheme], {
    stateCode: "national",
    age: 30,
  });
  assert.deepEqual(young.ineligible[0].reasons, [
    "Age must be 60 years or above",
  ]);
  const old = evaluateEligibility([scheme], {
    stateCode: "national",
    age: 90,
  });
  assert.deepEqual(old.ineligible[0].reasons, [
    "Age must be 80 years or below",
  ]);
});

test("income cap is reported with Indian digit grouping", () => {
  const scheme = makeScheme({ maxAnnualIncomeInr: 250000 });
  const result = evaluateEligibility([scheme], {
    stateCode: "national",
    annualIncomeInr: 300000,
  });
  assert.deepEqual(result.ineligible[0].reasons, [
    "Annual family income must be up to ₹2,50,000",
  ]);
});

test("farmer-only scheme excludes a non-farmer occupation", () => {
  const scheme = makeScheme({ requiresFarmer: true });
  const result = evaluateEligibility([scheme], {
    stateCode: "national",
    occupation: "salaried",
  });
  assert.deepEqual(result.ineligible[0].reasons, [
    "Only for farmer families",
  ]);
});

test("graduate-only scheme excludes a current student", () => {
  const scheme = makeScheme({ requiresGraduate: true });
  const result = evaluateEligibility([scheme], {
    stateCode: "karnataka",
    occupation: "student",
  });
  assert.deepEqual(result.eligible, []);
  assert.equal(result.ineligible.length, 1);
  assert.match(result.ineligible[0].reasons.join(" "), /graduates or diploma holders/);
});

test("graduate-only scheme allows a non-student for other checks", () => {
  const scheme = makeScheme({ stateCode: "karnataka", requiresGraduate: true });
  const result = evaluateEligibility([scheme], {
    stateCode: "karnataka",
    occupation: "other",
    conditions: { "graduate-or-diploma": true },
  });
  assert.deepEqual(result.eligible, [scheme]);
});

test("Karnataka SC post-matric requires confirmed SC status and current enrollment", () => {
  const scheme = makeScheme({ id: "ka-sc-post-matric-scholarship", stateCode: "karnataka", targetGroup: "students" });
  const base = { stateCode: "karnataka" as const, targetGroup: "students" as const, age: 21, annualIncomeInr: 100000 };
  assert.deepEqual(evaluateEligibility([scheme], base).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], { ...base, conditions: { "sc-community": false, "currently-enrolled": true } }).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], { ...base, conditions: { "sc-community": true, "currently-enrolled": false } }).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], { ...base, conditions: { "sc-community": true, "currently-enrolled": true } }).eligible, [scheme]);
});

test("UP widow pension requires an explicit widow confirmation", () => {
  const scheme = makeScheme({ id: "up-vidhwa-pension", stateCode: "up", targetGroup: "women", minAge: 18 });
  const base = { stateCode: "up" as const, targetGroup: "women" as const, age: 30 };
  assert.deepEqual(evaluateEligibility([scheme], base).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], { ...base, conditions: { widow: false } }).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], { ...base, conditions: { widow: true, "no-other-pension": true } }).eligible, [scheme]);
});

test("Central Sector and other enrolled-course scholarships require a current-enrollment yes", () => {
  const central = makeScheme({
    id: "central-sector-scholarship",
    targetGroup: "students",
    eligibility: ["Passed Class 12", "Regular full-time degree course"],
  });
  const upPostMatric = makeScheme({
    id: "up-post-matric-scholarship",
    stateCode: "up",
    targetGroup: "students",
    eligibility: ["Enrolled in a recognised post-matric course"],
  });
  for (const scheme of [central, upPostMatric]) {
    const base = { stateCode: scheme.stateCode, targetGroup: "students" as const };
    assert.deepEqual(evaluateEligibility([scheme], base).eligible, []);
    assert.deepEqual(evaluateEligibility([scheme], { ...base, conditions: { "currently-enrolled": false } }).eligible, []);
    assert.deepEqual(evaluateEligibility([scheme], { ...base, conditions: { "currently-enrolled": true } }).eligible, [scheme]);
  }
});

test("attendance-gated scholarships need both enrollment and attendance confirmation", () => {
  const scheme = makeScheme({ id: "ap-vidya-deevena", targetGroup: "students", eligibility: ["At least 75% attendance"] });
  const base = { stateCode: "andhra-pradesh" as const, targetGroup: "students" as const };
  assert.deepEqual(evaluateEligibility([scheme], { ...base, conditions: { "currently-enrolled": true } }).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], {
    ...base, conditions: { "currently-enrolled": true, "regular-attendance": true },
  }).eligible, [scheme]);
});

test("condition prompts are exposed for pregnant women, Bihar disability applicants, and students", () => {
  assert.ok(conditionInputChecksFor("national", "women").includes("aadhaar-linked-bank-account"));
  assert.ok(conditionInputChecksFor("bihar", "families").includes("has-disability"));
  assert.ok(conditionInputChecksFor("national", "seniors").includes("has-disability"));
  assert.ok(conditionInputChecksFor("west-bengal", "students").includes("currently-enrolled"));
  assert.ok(conditionInputChecksFor("west-bengal", "students").includes("regular-attendance"));
});

test("PMMVY cannot match without confirming its Aadhaar-linked bank-account prerequisite", () => {
  const scheme = makeScheme({ id: "national-matru-vandana", targetGroup: "women" });
  const input = {
    stateCode: "national" as const,
    targetGroup: "women" as const,
    conditions: {
      "pregnant-or-lactating": true,
      "first-living-child": true,
      "not-regular-government-employee": true,
    },
  };
  assert.deepEqual(evaluateEligibility([scheme], input).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], {
    ...input,
    conditions: { ...input.conditions, "aadhaar-linked-bank-account": true },
  }).eligible, [scheme]);
});

test("Bihar disability pension requires confirmed disability status", () => {
  const scheme = makeScheme({ id: "bihar-divyangjan-pension", stateCode: "bihar", targetGroup: "families" });
  assert.deepEqual(evaluateEligibility([scheme], { stateCode: "bihar", targetGroup: "families" }).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], {
    stateCode: "bihar", targetGroup: "families", conditions: { "has-disability": false },
  }).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], {
    stateCode: "bihar", targetGroup: "families", conditions: { "has-disability": true },
  }).eligible, [scheme]);
});

test("pension age route qualifies; younger applicants need confirmed widow or disability status", () => {
  const scheme = makeScheme({ id: "dl-pension", stateCode: "delhi", targetGroup: "seniors" });
  assert.deepEqual(evaluateEligibility([scheme], { stateCode: "delhi", age: 65 }).eligible, [scheme]);
  assert.deepEqual(evaluateEligibility([scheme], { stateCode: "delhi", age: 40 }).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], { stateCode: "delhi", age: 40, conditions: { "has-disability": true } }).eligible, [scheme]);
  assert.deepEqual(evaluateEligibility([scheme], { stateCode: "delhi", age: 40, conditions: { widow: true } }).eligible, [scheme]);
});

test("PM-KISAN requires farmer, Aadhaar bank-link and e-KYC confirmations", () => {
  const scheme = makeScheme({ id: "pm-kisan", stateCode: "national", targetGroup: "farmers", requiresFarmer: true });
  assert.deepEqual(evaluateEligibility([scheme], { stateCode: "bihar", targetGroup: "farmers", occupation: "farmer" }).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], {
    stateCode: "bihar", targetGroup: "farmers", occupation: "farmer",
    conditions: { "farmer-household": true, "aadhaar-linked-bank-account": true, "e-kyc-completed": true },
  }).eligible, [scheme]);
});

test("other hard prerequisites require explicit yes answers", () => {
  const scheme = makeScheme({ id: "pmay-gramin" });
  const input = { stateCode: "bihar" as const };
  assert.deepEqual(evaluateEligibility([scheme], input).eligible, []);
  assert.deepEqual(evaluateEligibility([scheme], {
    ...input,
    conditions: { "rural-no-pucca-house": true, "secc-listed": true, "no-adult-income-limit": true },
  }).eligible, [scheme]);
});

test("gender-restricted scheme excludes other genders", () => {
  const scheme = makeScheme({ gender: "female" });
  const result = evaluateEligibility([scheme], {
    stateCode: "national",
    gender: "male",
  });
  assert.deepEqual(result.ineligible[0].reasons, [
    "Only for female applicants",
  ]);
});

// ---------------------------------------------------------------------
// validateEligibilityInput
// ---------------------------------------------------------------------

test("validateEligibilityInput accepts a minimal valid body", () => {
  const result = validateEligibilityInput({ stateCode: "up" });
  assert.deepEqual(result, { ok: true, input: { stateCode: "up" } });
});

test("validateEligibilityInput accepts validated explicit condition answers only", () => {
  assert.deepEqual(validateEligibilityInput({ stateCode: "up", conditions: { widow: false } }), {
    ok: true, input: { stateCode: "up", conditions: { widow: false } },
  });
  assert.equal(validateEligibilityInput({ stateCode: "up", conditions: { widow: "yes" } }).ok, false);
  assert.equal(validateEligibilityInput({ stateCode: "up", conditions: { "unknown-check": true } }).ok, false);
});

test("validateEligibilityInput rejects missing or invalid stateCode", () => {
  assert.equal(validateEligibilityInput({}).ok, false);
  assert.equal(validateEligibilityInput({ stateCode: "atlantis" }).ok, false);
  assert.equal(validateEligibilityInput(null).ok, false);
  assert.equal(validateEligibilityInput([1, 2]).ok, false);
});

test("validateEligibilityInput rejects invalid optional fields", () => {
  assert.equal(
    validateEligibilityInput({ stateCode: "up", age: -1 }).ok,
    false,
  );
  assert.equal(
    validateEligibilityInput({ stateCode: "up", age: 30.5 }).ok,
    false,
  );
  assert.equal(
    validateEligibilityInput({ stateCode: "up", annualIncomeInr: -5 }).ok,
    false,
  );
  assert.equal(
    validateEligibilityInput({ stateCode: "up", targetGroup: "kids" }).ok,
    false,
  );
  assert.equal(
    validateEligibilityInput({ stateCode: "up", occupation: "pilot" }).ok,
    false,
  );
  assert.equal(
    validateEligibilityInput({ stateCode: "up", gender: "unknown" }).ok,
    false,
  );
});

// ---------------------------------------------------------------------
// HTTP handler (with fake D1)
// ---------------------------------------------------------------------

test("GET /api/schemes returns mapped schemes with CORS headers", async () => {
  const env = makeFakeEnv([schemeRow()]);
  const res = await handleRequest(
    new Request("http://localhost/api/schemes"),
    env,
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
  const body: Scheme[] = await res.json();
  assert.equal(body.length, 1);
  assert.equal(body[0].stateCode, "national");
  assert.equal(body[0].targetGroup, "farmers");
  assert.equal(body[0].requiresFarmer, true);
  assert.equal(body[0].minAge, 18);
  assert.deepEqual(body[0].eligibility, ["Landholding farmer families"]);
});

test("GET /api/schemes rejects an invalid state filter", async () => {
  const env = makeFakeEnv([]);
  const res = await handleRequest(
    new Request("http://localhost/api/schemes?state=atlantis"),
    env,
  );
  assert.equal(res.status, 400);
});

test("GET /api/rules returns mapped rules", async () => {
  const ruleRow = {
    id: "pm-kisan-ekyc-mandatory",
    title: "PM-KISAN e-KYC is mandatory",
    summary: "Complete e-KYC for every instalment.",
    details: "Farmers must complete Aadhaar e-KYC.",
    state_code: "national",
    category: "agriculture",
    effective_date: "2023-07-01",
    source_url: "https://pmkisan.gov.in",
    created_at: "2026-07-01 09:00:00",
    updated_at: "2026-11-02 09:00:00",
  };
  const env = makeFakeEnv([], [ruleRow]);
  const res = await handleRequest(
    new Request("http://localhost/api/rules?state=national"),
    env,
  );
  assert.equal(res.status, 200);
  const body: Array<{ stateCode: string; effectiveDate: string }> =
    await res.json();
  assert.equal(body[0].stateCode, "national");
  assert.equal(body[0].effectiveDate, "2023-07-01");
});

test("POST /api/eligibility splits eligible and ineligible schemes", async () => {
  const rows = [
    schemeRow({ id: "pm-kisan" }),
    schemeRow({
      id: "ladli-behna",
      name: "Ladli Behna",
      state_code: "mp",
      target_group: "women",
      requires_farmer: 0,
      min_age: 23,
      max_age: 60,
      max_annual_income_inr: 250000,
      gender: "female",
    }),
  ];
  const env = makeFakeEnv(rows);
  const res = await handleRequest(
    new Request("http://localhost/api/eligibility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stateCode: "mp",
        targetGroup: "women",
        age: 30,
        annualIncomeInr: 200000,
        occupation: "homemaker",
        gender: "female",
      }),
    }),
    env,
  );
  assert.equal(res.status, 200);
  const body = (await res.json()) as {
    eligible: Scheme[];
    ineligible: Array<{ scheme: Scheme; reasons: string[] }>;
  };
  assert.deepEqual(
    body.eligible.map((s) => s.id),
    ["ladli-behna"],
  );
  // Deep-link fields are carried through eligibility results.
  assert.equal(
    body.eligible[0].applyUrl,
    "https://pmkisan.gov.in/registrationformnew.aspx",
  );
  assert.equal(body.eligible[0].linkStatus, "ok");
  assert.deepEqual(
    body.ineligible.map((entry) => entry.scheme.id),
    ["pm-kisan"],
  );
  assert.ok(body.ineligible[0].reasons.includes("For farmer families only"));
  assert.ok(body.ineligible[0].reasons.includes("Only for farmer families"));
});

test("POST /api/eligibility rejects invalid JSON and invalid input", async () => {
  const env = makeFakeEnv([]);
  const badJson = await handleRequest(
    new Request("http://localhost/api/eligibility", {
      method: "POST",
      body: "not json",
    }),
    env,
  );
  assert.equal(badJson.status, 400);

  const badInput = await handleRequest(
    new Request("http://localhost/api/eligibility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stateCode: "atlantis" }),
    }),
    env,
  );
  assert.equal(badInput.status, 400);
});

test("unknown routes return 404 and wrong methods return 405", async () => {
  const env = makeFakeEnv([]);
  const notFound = await handleRequest(
    new Request("http://localhost/api/nope"),
    env,
  );
  assert.equal(notFound.status, 404);

  const wrongMethod = await handleRequest(
    new Request("http://localhost/api/eligibility"),
    env,
  );
  assert.equal(wrongMethod.status, 405);
});

test("OPTIONS preflight returns 204 with CORS headers", async () => {
  const env = makeFakeEnv([]);
  const res = await handleRequest(
    new Request("http://localhost/api/schemes", { method: "OPTIONS" }),
    env,
  );
  assert.equal(res.status, 204);
  assert.equal(
    res.headers.get("access-control-allow-methods"),
    "GET, POST, OPTIONS",
  );
});

// ---------------------------------------------------------------------
// Deep links: mapping, staleness, URL validation, /api/apply/:id
// ---------------------------------------------------------------------

async function fetchSchemes(env: Env): Promise<Scheme[]> {
  const res = await handleRequest(
    new Request("http://localhost/api/schemes"),
    env,
  );
  assert.equal(res.status, 200);
  return (await res.json()) as Scheme[];
}

test("GET /api/schemes maps deep-link fields", async () => {
  const recent = new Date().toISOString();
  const env = makeFakeEnv([
    schemeRow({
      scheme_url: "https://pmkisan.gov.in/",
      apply_url: "https://pmkisan.gov.in/registrationformnew.aspx",
      apply_mode: "online",
      apply_steps: '["Step one", "Step two"]',
      name_hi: "योजना का नाम",
      description_hi: "योजना का विवरण",
      benefit_hi: "लाभ का विवरण",
      eligibility_hi: '["पात्रता की शर्त"]',
      documents_hi: '["आधार कार्ड"]',
      how_to_apply_hi: "पोर्टल पर आवेदन करें।",
      apply_steps_hi: '["पंजीकरण करें"]',
      requires_graduate: 1,
      helpline: "155261",
      link_checked_at: recent,
      link_status: "ok",
    }),
  ]);
  const [scheme] = await fetchSchemes(env);
  assert.equal(scheme.schemeUrl, "https://pmkisan.gov.in/");
  assert.equal(
    scheme.applyUrl,
    "https://pmkisan.gov.in/registrationformnew.aspx",
  );
  assert.equal(scheme.applyMode, "online");
  assert.deepEqual(scheme.applySteps, ["Step one", "Step two"]);
  assert.equal(scheme.nameHi, "योजना का नाम");
  assert.equal(scheme.descriptionHi, "योजना का विवरण");
  assert.equal(scheme.benefitHi, "लाभ का विवरण");
  assert.deepEqual(scheme.eligibilityHi, ["पात्रता की शर्त"]);
  assert.deepEqual(scheme.documentsHi, ["आधार कार्ड"]);
  assert.equal(scheme.howToApplyHi, "पोर्टल पर आवेदन करें।");
  assert.deepEqual(scheme.applyStepsHi, ["पंजीकरण करें"]);
  assert.equal(scheme.requiresGraduate, true);
  assert.equal(scheme.helpline, "155261");
  assert.equal(scheme.linkCheckedAt, recent);
  assert.equal(scheme.linkStatus, "ok");
  assert.equal(scheme.linkStale, false);
  assert.equal(scheme.officialUrl, scheme.applyUrl);
});

test("null deep links map to nulls with safe defaults", async () => {
  const env = makeFakeEnv([
    schemeRow({
      official_url: null,
      scheme_url: null,
      apply_url: null,
      apply_mode: null,
      apply_steps: null,
      helpline: null,
      link_checked_at: null,
      link_status: null,
    }),
  ]);
  const [scheme] = await fetchSchemes(env);
  assert.equal(scheme.schemeUrl, null);
  assert.equal(scheme.applyUrl, null);
  assert.equal(scheme.officialUrl, null);
  assert.equal(scheme.applyMode, "unknown");
  assert.deepEqual(scheme.applySteps, []);
  assert.equal(scheme.helpline, null);
  assert.equal(scheme.linkCheckedAt, null);
  assert.equal(scheme.linkStatus, "unchecked");
  assert.equal(scheme.linkStale, true);
});

test("dead links are never returned as clickable", async () => {
  const env = makeFakeEnv([schemeRow({ link_status: "dead" })]);
  const [scheme] = await fetchSchemes(env);
  assert.equal(scheme.linkStatus, "dead");
  assert.equal(scheme.applyUrl, null);
  assert.equal(scheme.schemeUrl, null);
  assert.equal(scheme.officialUrl, null);
});

test("linkStale is true for old or missing check dates, false for recent", async () => {
  const env = makeFakeEnv([
    schemeRow({ id: "old", link_checked_at: "2020-01-01" }),
    schemeRow({
      id: "recent",
      link_checked_at: new Date().toISOString(),
    }),
    schemeRow({ id: "never", link_checked_at: null }),
  ]);
  const schemes = await fetchSchemes(env);
  const byId = new Map(schemes.map((s) => [s.id, s]));
  assert.equal(byId.get("old")?.linkStale, true);
  assert.equal(byId.get("recent")?.linkStale, false);
  assert.equal(byId.get("never")?.linkStale, true);

  assert.equal(computeLinkStale("2020-01-01"), true);
  assert.equal(computeLinkStale(new Date().toISOString()), false);
  assert.equal(computeLinkStale(null), true);
  assert.equal(computeLinkStale("not-a-date"), true);
  // D1 storage shape ("YYYY-MM-DD HH:MM:SS") parses as UTC.
  assert.equal(
    computeLinkStale("2020-01-01 09:00:00", new Date("2020-01-10T00:00:00Z")),
    false,
  );
});

test("outbound URLs are restricted to official https hosts", async () => {
  const env = makeFakeEnv([
    schemeRow({
      id: "http-scheme",
      apply_url: "http://pmkisan.gov.in/registrationformnew.aspx",
    }),
    schemeRow({
      id: "evil-host",
      scheme_url: "https://apply-now.example.com/",
      apply_url: "https://apply-now.example.com/form",
    }),
    schemeRow({
      id: "gov-host",
      apply_url: "https://scholarship.up.gov.in/",
    }),
    schemeRow({
      id: "allowed-host",
      apply_url: "https://www.mahadiscom.in/bill",
    }),
  ]);
  const schemes = await fetchSchemes(env);
  const byId = new Map(schemes.map((s) => [s.id, s]));
  assert.equal(byId.get("http-scheme")?.applyUrl, null);
  assert.equal(byId.get("evil-host")?.applyUrl, null);
  assert.equal(byId.get("evil-host")?.schemeUrl, null);
  assert.equal(
    byId.get("gov-host")?.applyUrl,
    "https://scholarship.up.gov.in/",
  );
  assert.equal(
    byId.get("allowed-host")?.applyUrl,
    "https://www.mahadiscom.in/bill",
  );
});

test("officialUrl is applyUrl ?? schemeUrl (back-compat)", async () => {
  const env = makeFakeEnv([
    schemeRow({
      id: "both",
      scheme_url: "https://pmkisan.gov.in/",
      apply_url: "https://pmkisan.gov.in/registrationformnew.aspx",
    }),
    schemeRow({
      id: "info-only",
      scheme_url: "https://pmayg.nic.in/",
      apply_url: null,
    }),
  ]);
  const schemes = await fetchSchemes(env);
  const byId = new Map(schemes.map((s) => [s.id, s]));
  assert.equal(
    byId.get("both")?.officialUrl,
    "https://pmkisan.gov.in/registrationformnew.aspx",
  );
  assert.equal(byId.get("info-only")?.officialUrl, "https://pmayg.nic.in/");
});

test("GET /api/apply/:id redirects to the apply URL", async () => {
  const env = makeFakeEnv([schemeRow({ id: "pm-kisan" })]);
  const res = await handleRequest(
    new Request("http://localhost/api/apply/pm-kisan"),
    env,
  );
  assert.equal(res.status, 302);
  assert.equal(
    res.headers.get("location"),
    "https://pmkisan.gov.in/registrationformnew.aspx",
  );
  assert.equal(
    res.headers.get("cache-control"),
    "public, max-age=300",
  );
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
});

test("GET /api/apply/:id returns 404 when there is no application link", async () => {
  const noLink = await handleRequest(
    new Request("http://localhost/api/apply/pm-kisan"),
    makeFakeEnv([schemeRow({ apply_url: null })]),
  );
  assert.equal(noLink.status, 404);
  assert.deepEqual(await noLink.json(), { error: "No application link" });

  const dead = await handleRequest(
    new Request("http://localhost/api/apply/pm-kisan"),
    makeFakeEnv([schemeRow({ link_status: "dead" })]),
  );
  assert.equal(dead.status, 404);
  assert.deepEqual(await dead.json(), { error: "No application link" });

  const unknown = await handleRequest(
    new Request("http://localhost/api/apply/pm-kisan"),
    makeFakeEnv([]),
  );
  assert.equal(unknown.status, 404);
});

test("GET /api/apply/:id returns 400 for a malformed id", async () => {
  const env = makeFakeEnv([schemeRow()]);
  const uppercase = await handleRequest(
    new Request("http://localhost/api/apply/PM-KISAN"),
    env,
  );
  assert.equal(uppercase.status, 400);

  const spaced = await handleRequest(
    new Request("http://localhost/api/apply/bad%20id"),
    env,
  );
  assert.equal(spaced.status, 400);
});

// ---------------------------------------------------------------------
// All-jurisdiction expansion: 37 codes, /api/states, seed audit, 0003
// ---------------------------------------------------------------------

test("STATE_CODES covers all 37 jurisdictions with names and kinds", () => {
  assert.equal(STATE_CODES.length, 37);
  assert.equal(new Set(STATE_CODES).size, 37);
  for (const code of STATE_CODES) {
    assert.match(code, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
  assert.deepEqual(Object.keys(STATE_NAMES), [...STATE_CODES]);
  assert.deepEqual(Object.keys(STATE_KIND), [...STATE_CODES]);
  for (const code of STATE_CODES) {
    assert.ok(STATE_NAMES[code].length > 0, code);
    assert.ok(["national", "state", "ut"].includes(STATE_KIND[code]), code);
  }
  assert.equal(STATE_NAMES.delhi, "Delhi (NCT)");
  assert.equal(STATE_KIND.delhi, "ut");
  assert.equal(STATE_KIND.ladakh, "ut");
  assert.equal(STATE_KIND["tamil-nadu"], "state");
  assert.equal(STATE_KIND.national, "national");
  assert.equal(STATE_NAMES["andaman-and-nicobar-islands"], "Andaman & Nicobar Islands");
});

test("every non-national state code is accepted by GET /api/schemes", async () => {
  const rows = STATE_CODES.filter((code) => code !== "national").map(
    (code) => schemeRow({ id: `${code}-scheme`, state_code: code }),
  );
  const env = makeFakeEnv(rows);
  for (const code of STATE_CODES) {
    const res = await handleRequest(
      new Request(`http://localhost/api/schemes?state=${code}`),
      env,
    );
    assert.equal(res.status, 200, code);
    const body = (await res.json()) as Scheme[];
    assert.ok(Array.isArray(body) && body.length > 0, code);
    if (code !== "national") {
      assert.ok(body.some((s) => s.stateCode === code), code);
    }
  }
});

test("GET /api/states returns all 37 jurisdictions with counts", async () => {
  const env = makeFakeEnv(
    [
      { state_code: "national", count: 6 },
      { state_code: "up", count: 5 },
      { state_code: "delhi", count: 5 },
    ],
    [
      { state_code: "national", count: 4 },
      { state_code: "delhi", count: 1 },
    ],
  );
  const res = await handleRequest(
    new Request("http://localhost/api/states"),
    env,
  );
  assert.equal(res.status, 200);
  const body = (await res.json()) as StateSummary[];
  assert.equal(body.length, 37);
  assert.deepEqual(
    body.map((s) => s.code),
    [...STATE_CODES],
  );
  const byCode = new Map(body.map((s) => [s.code, s]));
  assert.deepEqual(byCode.get("delhi"), {
    code: "delhi",
    name: "Delhi (NCT)",
    kind: "ut",
    schemeCount: 5,
    ruleCount: 1,
  });
  assert.deepEqual(byCode.get("national"), {
    code: "national",
    name: "National",
    kind: "national",
    schemeCount: 6,
    ruleCount: 4,
  });
  // Zero-count jurisdictions are present, not hidden.
  assert.equal(byCode.get("ladakh")?.schemeCount, 0);
  assert.equal(byCode.get("ladakh")?.ruleCount, 0);
  assert.equal(byCode.get("ladakh")?.kind, "ut");
});

function readRepoFile(rel: string): string {
  return readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
}

function seededDb(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(readRepoFile("db/schema.sql"));
  db.exec(readRepoFile("db/seed.sql"));
  return db;
}

test("Karnataka student check has a second current-student match and excludes Yuvanidhi", () => {
  const db = seededDb();
  const rows = db.prepare(
    "SELECT id, state_code, target_group, min_age, max_age, max_annual_income_inr, requires_graduate " +
      "FROM schemes WHERE target_group = 'students' AND state_code IN ('national', 'karnataka')",
  ).all() as unknown as Array<{
    id: string; state_code: StateCode; target_group: Scheme["targetGroup"];
    min_age: number | null; max_age: number | null; max_annual_income_inr: number | null;
    requires_graduate: number;
  }>;
  const schemes = rows.map((row) => makeScheme({
    id: row.id,
    stateCode: row.state_code,
    targetGroup: row.target_group,
    minAge: row.min_age,
    maxAge: row.max_age,
    maxAnnualIncomeInr: row.max_annual_income_inr,
    requiresGraduate: row.requires_graduate === 1,
  }));
  const result = evaluateEligibility(schemes, {
    stateCode: "karnataka", targetGroup: "students", age: 20,
    annualIncomeInr: 150000, occupation: "student",
    conditions: { "sc-community": true, "currently-enrolled": true },
  });
  const possibleIds = result.eligible.map((scheme) => scheme.id);
  assert.ok(possibleIds.includes("central-sector-scholarship"));
  assert.ok(possibleIds.includes("ka-sc-post-matric-scholarship"));
  assert.ok(!possibleIds.includes("ka-yuvanidhi"));
});

test("every seeded scheme has a Hindi display name", () => {
  const db = seededDb();
  const missing = db.prepare("SELECT id FROM schemes WHERE name_hi IS NULL OR trim(name_hi) = ''").all() as unknown as Array<{ id: string }>;
  assert.deepEqual(missing, []);
});

test("Hindi detail copy is complete in both catalogue snapshots and seeded D1", () => {
  const snapshots = ["data/schemes.json", "client/public/data/schemes.json"].map((path) =>
    JSON.parse(readRepoFile(path)) as Array<Record<string, unknown>>,
  );
  assert.deepEqual(snapshots[0], snapshots[1], "public catalogue must match canonical data");
  for (const scheme of snapshots[0]) {
    for (const key of ["nameHi", "descriptionHi", "benefitHi", "eligibilityHi", "documentsHi", "howToApplyHi"]) {
      const value = scheme[key];
      assert.ok(typeof value === "string" ? value.trim() : Array.isArray(value) && value.length > 0, `${scheme.id}: missing ${key}`);
    }
  }
  const db = seededDb();
  const missing = db.prepare("SELECT id FROM schemes WHERE name_hi IS NULL OR trim(name_hi) = '' OR description_hi IS NULL OR trim(description_hi) = '' OR benefit_hi IS NULL OR trim(benefit_hi) = '' OR eligibility_hi = '[]' OR documents_hi = '[]' OR how_to_apply_hi IS NULL OR trim(how_to_apply_hi) = ''").all();
  assert.deepEqual(missing, [], "seed must include Hindi names and full card detail for every scheme");
  const hindiRows = db.prepare("SELECT id, name_hi, description_hi, benefit_hi, eligibility_hi, documents_hi, how_to_apply_hi FROM schemes").all() as unknown as Array<Record<string, string>>;
  for (const row of hindiRows) {
    for (const field of ["name_hi", "description_hi", "benefit_hi", "eligibility_hi", "documents_hi", "how_to_apply_hi"]) {
      assert.match(row[field], /[\u0900-\u097F]/, `${row.id}: ${field} is not localized in Hindi`);
    }
  }
  for (const id of ["bihar-vridhjan-pension", "pm-jay-ayushman", "pmay-gramin"]) {
    const row = db.prepare("SELECT name_hi, description_hi, benefit_hi, eligibility_hi, documents_hi, how_to_apply_hi FROM schemes WHERE id = ?").get(id) as Record<string, string>;
    assert.ok(row, `${id}: missing from D1`);
    for (const [field, value] of Object.entries(row)) assert.match(value, /[\u0900-\u097F]/, `${id}: ${field} is not Hindi`);
  }
});

test("timed-mission schemes have Hindi benefit, conditions, documents and guidance", () => {
  const db = seededDb();
  const rows = db.prepare(
    "SELECT id, description_hi, benefit_hi, eligibility, eligibility_hi, documents, documents_hi, how_to_apply_hi " +
      "FROM schemes WHERE id IN ('up-post-matric-scholarship', 'pm-kisan', 'maharashtra-vayoshri', 'ka-sc-post-matric-scholarship')",
  ).all() as unknown as Array<{
    id: string; description_hi: string | null; benefit_hi: string | null;
    eligibility: string; eligibility_hi: string; documents: string; documents_hi: string;
    how_to_apply_hi: string | null;
  }>;
  assert.equal(rows.length, 4);
  for (const row of rows) {
    assert.ok(row.description_hi, `${row.id}: no Hindi description`);
    assert.ok(row.benefit_hi, `${row.id}: no Hindi benefit`);
    assert.ok(row.how_to_apply_hi, `${row.id}: no Hindi application guidance`);
    assert.equal(JSON.parse(row.eligibility_hi).length, JSON.parse(row.eligibility).length, `${row.id}: untranslated conditions`);
    assert.equal(JSON.parse(row.documents_hi).length, JSON.parse(row.documents).length, `${row.id}: untranslated documents`);
  }
});

test("seed includes national PMMVY and Ujjwala and bilingual Yuvanidhi metadata", () => {
  const db = seededDb();
  const rows = db.prepare(
    "SELECT id, name_hi, benefit_hi, requires_graduate FROM schemes WHERE id IN (?, ?, ?) ORDER BY id",
  ).all("ka-yuvanidhi", "national-matru-vandana", "national-ujjwala") as unknown as Array<{
    id: string; name_hi: string | null; benefit_hi: string | null; requires_graduate: number;
  }>;
  assert.equal(rows.length, 3);
  const byId = new Map(rows.map((row) => [row.id, row]));
  assert.ok(byId.get("national-matru-vandana")?.name_hi);
  assert.ok(byId.get("national-ujjwala")?.name_hi);
  assert.ok(byId.get("ka-yuvanidhi")?.name_hi);
  assert.equal(byId.get("ka-yuvanidhi")?.requires_graduate, 1);
});

const PRIORITY_STATES = [
  "up",
  "bihar",
  "mp",
  "maharashtra",
  "rajasthan",
  "tamil-nadu",
  "kerala",
  "karnataka",
  "west-bengal",
  "gujarat",
  "odisha",
  "punjab",
  "telangana",
  "andhra-pradesh",
  "assam",
  "delhi",
];

test("seed audit: every jurisdiction covered with deep apply links", () => {
  const db = seededDb();
  const rows = db
    .prepare("SELECT id, state_code, scheme_url, apply_url, apply_mode, helpline FROM schemes")
    .all() as unknown as Array<{
    id: string;
    state_code: string;
    scheme_url: string | null;
    apply_url: string | null;
    apply_mode: string;
    helpline: string | null;
  }>;
  const validCodes = new Set<string>(STATE_CODES);
  const counts = new Map<string, number>();
  const withApply = new Set<string>();
  for (const row of rows) {
    assert.ok(validCodes.has(row.state_code), row.state_code);
    counts.set(row.state_code, (counts.get(row.state_code) ?? 0) + 1);
    if (row.apply_url) {
      withApply.add(row.state_code);
      const url = new URL(row.apply_url);
      assert.notEqual(url.pathname, "", row.apply_url);
      assert.notEqual(url.pathname, "/", row.apply_url);
    }
    // A deep apply_url is best, but an official scheme_url is a valid
    // fallback when the department only publishes an information/portal page.
    assert.ok(
      row.apply_url !== null || row.scheme_url !== null,
      `${row.id}: no official application or scheme page`,
    );
  }
  for (const code of STATE_CODES) {
    if (code === "national") continue;
    const need = PRIORITY_STATES.includes(code) ? 5 : 2;
    assert.ok((counts.get(code) ?? 0) >= need, `${code}: ${counts.get(code) ?? 0} < ${need}`);
    assert.ok(withApply.has(code), `${code}: no apply_url rows`);
  }
});

test("migration 0003 rebuild preserves all rows and accepts new codes", () => {
  const db = seededDb();
  const count = (table: string): number =>
    (
      db
        .prepare(`SELECT COUNT(*) AS n FROM ${table}`)
        .get() as unknown as { n: number }
    ).n;
  const before = { schemes: count("schemes"), rules: count("govt_rules") };
  db.exec(readRepoFile("db/migrations/0003_expand_states.sql"));
  assert.deepEqual(
    { schemes: count("schemes"), rules: count("govt_rules") },
    before,
  );
  // The rebuilt CHECK accepts jurisdictions the old one rejected.
  db.prepare(
    "INSERT INTO schemes (id, name, description, state_code, target_group, benefit, how_to_apply) " +
      "VALUES ('dl-test', 'T', 'd', 'delhi', 'families', 'b', 'a')",
  ).run();
  assert.equal(count("schemes"), before.schemes + 1);
});

test("seed hygiene: scheme ids are unique and stable across state codes", () => {
  const db = seededDb();
  const rows = db
    .prepare("SELECT id, state_code FROM schemes")
    .all() as unknown as Array<{ id: string; state_code: string }>;
  const ids = rows.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate scheme ids in DB");
  const stateById = new Map<string, Set<string>>();
  for (const row of rows) {
    const states = stateById.get(row.id) ?? new Set<string>();
    states.add(row.state_code);
    stateById.set(row.id, states);
  }
  for (const [id, states] of stateById) {
    assert.equal(states.size, 1, `${id} spans multiple state codes`);
  }

  // Text-level: the seed must not define more scheme tuples than rows
  // in the DB (INSERT OR REPLACE would silently collapse duplicates).
  const seedText = readRepoFile("db/seed.sql");
  const tupleRe = /^ {2}\('([a-z0-9-]+)',/gm;
  const allIds = [...seedText.matchAll(tupleRe)].map((m) => m[1]);
  const rulesStart = seedText.indexOf("INSERT OR REPLACE INTO govt_rules");
  const rulesEnd = seedText.indexOf(";", rulesStart);
  const ruleIds = new Set(
    [...seedText.slice(rulesStart, rulesEnd).matchAll(new RegExp(tupleRe.source, "gm"))].map(
      (m) => m[1],
    ),
  );
  const schemeIds = allIds.filter((id) => !ruleIds.has(id));
  assert.equal(schemeIds.length, rows.length, "seed tuples != DB rows (collapsed duplicates?)");
  assert.equal(new Set(schemeIds).size, schemeIds.length, "duplicate ids in seed text");

  // Each id is defined under exactly one state code in the seed text.
  const pairRe =
    /\('([a-z0-9-]+)',\s*'[^']*',\s*'[^']*',\s*'([a-z0-9-]+)',\s*'(?:farmers|families|students|women|seniors)'/g;
  const seedStateById = new Map<string, string>();
  for (const m of seedText.matchAll(pairRe)) {
    const prev = seedStateById.get(m[1]);
    assert.ok(prev === undefined || prev === m[2], `${m[1]} defined for ${prev} and ${m[2]}`);
    seedStateById.set(m[1], m[2]);
  }
  assert.equal(seedStateById.size, rows.length);
});

test("a scraped batch upserted twice does not duplicate rows", () => {
  const db = seededDb();
  const countSchemes = (): number =>
    (
      db
        .prepare("SELECT COUNT(*) AS n FROM schemes")
        .get() as unknown as { n: number }
    ).n;
  const before = countSchemes();
  const insert = db.prepare(
    "INSERT OR REPLACE INTO schemes " +
      "(id, name, description, state_code, target_group, benefit, how_to_apply, apply_url) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const batch = (suffix: string): unknown[][] => [
    [`scrape-batch-1-${suffix}`, "Batch One", "d", "delhi", "families", "b", "a", "https://www.delhi.gov.in/apply/batch-one"],
    [`scrape-batch-2-${suffix}`, "Batch Two", "d", "ladakh", "students", "b", "a", "https://www.ladakh.gov.in/apply/batch-two"],
    [`scrape-batch-3-${suffix}`, "Batch Three", "d", "tamil-nadu", "women", "b", "a", "https://www.tn.gov.in/apply/batch-three"],
  ];
  for (const row of batch("v1")) insert.run(...(row as never[]));
  assert.equal(countSchemes(), before + 3);

  // Same ids again (next scrape run): REPLACE updates in place.
  const renamed = batch("v1").map((row) => {
    const copy = [...row];
    copy[1] = `${String(copy[1])} Updated`;
    return copy;
  });
  for (const row of renamed) insert.run(...(row as never[]));
  assert.equal(countSchemes(), before + 3);
  const updated = db
    .prepare("SELECT name FROM schemes WHERE id = 'scrape-batch-1-v1'")
    .get() as unknown as { name: string };
  assert.equal(updated.name, "Batch One Updated");
});

/** Fake D1 that honours the state filter and GROUP BY counts. */
function makeDatasetEnv(schemeRows: object[], ruleRows: object[]): Env {
  const db = {
    prepare(sql: string) {
      let params: unknown[] = [];
      const source = (
        sql.includes("govt_rules") ? ruleRows : schemeRows
      ) as Array<Record<string, unknown>>;
      const statement = {
        bind(...values: unknown[]) {
          params = values;
          return statement;
        },
        async all<T>() {
          if (sql.includes("GROUP BY")) {
            const counts = new Map<string, number>();
            for (const row of source) {
              const code = String(row.state_code);
              counts.set(code, (counts.get(code) ?? 0) + 1);
            }
            const results = [...counts.entries()].map(([state_code, count]) => ({
              state_code,
              count,
            }));
            return { results: results as unknown as T[] };
          }
          const stateParam = params.find(
            (p): p is string =>
              typeof p === "string" &&
              (STATE_CODES as readonly string[]).includes(p),
          );
          const rows = stateParam
            ? source.filter((r) => r.state_code === stateParam)
            : source;
          return { results: rows as unknown as T[] };
        },
      };
      return statement;
    },
  };
  return { DB: db };
}

test("/api/states counts match per-state list endpoints", async () => {
  const mkSchemes = (code: StateCode, n: number): object[] =>
    Array.from({ length: n }, (_, i) =>
      schemeRow({ id: `${code}-s${i}`, state_code: code }),
    );
  const mkRules = (code: StateCode, n: number): object[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `${code}-r${i}`,
      state_code: code,
    }));
  const env = makeDatasetEnv(
    [
      ...mkSchemes("delhi", 5),
      ...mkSchemes("ladakh", 2),
      ...mkSchemes("tamil-nadu", 5),
      ...mkSchemes("up", 5),
      ...mkSchemes("national", 2),
    ],
    [...mkRules("delhi", 1), ...mkRules("tamil-nadu", 2), ...mkRules("up", 2)],
  );

  const statesRes = await handleRequest(
    new Request("http://localhost/api/states"),
    env,
  );
  assert.equal(statesRes.status, 200);
  const states = (await statesRes.json()) as StateSummary[];
  const byCode = new Map(states.map((s) => [s.code, s]));

  const sampled: StateCode[] = ["delhi", "ladakh", "tamil-nadu", "up"];
  for (const code of sampled) {
    const entry = byCode.get(code);
    assert.ok(entry, code);
    const schemesRes = await handleRequest(
      new Request(`http://localhost/api/schemes?state=${code}`),
      env,
    );
    assert.equal(schemesRes.status, 200, code);
    assert.equal(
      ((await schemesRes.json()) as Scheme[]).length,
      entry.schemeCount,
      `${code} schemeCount`,
    );
    const rulesRes = await handleRequest(
      new Request(`http://localhost/api/rules?state=${code}`),
      env,
    );
    assert.equal(rulesRes.status, 200, code);
    assert.equal(
      ((await rulesRes.json()) as unknown[]).length,
      entry.ruleCount,
      `${code} ruleCount`,
    );
  }
});

test("GET / advertises the states and apply endpoints", async () => {
  const env = makeFakeEnv([]);
  const res = await handleRequest(new Request("http://localhost/"), env);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { endpoints: string[] };
  assert.ok(body.endpoints.includes("GET /api/states"));
  assert.ok(body.endpoints.includes("GET /api/apply/:id"));
});
