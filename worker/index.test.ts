/**
 * Tests for the YojanaSetu Worker API.
 *
 * Run with Node's built-in test runner (no extra dependencies):
 *   node --experimental-strip-types --test worker/index.test.ts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeLinkStale,
  evaluateEligibility,
  handleRequest,
  validateEligibilityInput,
} from "./index.ts";
import type { Env } from "./index.ts";
import type { Scheme } from "../shared/types.ts";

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
    description: "Income support for farmers.",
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

test("validateEligibilityInput rejects missing or invalid stateCode", () => {
  assert.equal(validateEligibilityInput({}).ok, false);
  assert.equal(validateEligibilityInput({ stateCode: "goa" }).ok, false);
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
    new Request("http://localhost/api/schemes?state=goa"),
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
      body: JSON.stringify({ stateCode: "goa" }),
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
