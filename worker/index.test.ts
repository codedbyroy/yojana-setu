/**
 * Tests for the YojanaSetu Worker API.
 *
 * Run with Node's built-in test runner (no extra dependencies):
 *   node --experimental-strip-types --test worker/index.test.ts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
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
