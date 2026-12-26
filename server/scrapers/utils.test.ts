import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
import type { ScrapeOutput } from "./run.ts";
import { scrapeOutputToSql } from "./to-sql.ts";
import { OFFLINE_SCHEMES } from "./national/myscheme.ts";
import { STATE_CODES, STATE_KIND, STATE_NAMES } from "../../shared/types.ts";
import { STATE_CATALOG } from "./states/catalog.ts";
import { stateScrapers } from "./states/index.ts";
import { EXISTING_STATE_FALLBACKS, fallbackRecordsFor } from "./states/fallbacks.ts";
import { mySchemeStateSearchUrl, scrapeStateCatalog } from "./states/common.ts";
import {
  CRAWLER_USER_AGENT,
  emptyLinkCache,
  enrichGovtRulesWithLinks,
  enrichSchemesWithLinks,
  extractMySchemeListingUrl,
  mySchemeDetailUrlFromRecord,
  extractSchemePageDetails,
  extractStateListingApplyUrl,
  extractStateListingSchemeUrl,
  extractStateListingUrls,
  inspectOfficialUrl,
  LinkChecker,
  robotsAllowsPath,
  type LinkFetcher,
  type SchemeWithDiscovery,
} from "./links.ts";
import {
  fetchWithRetry,
  normalizeGovtRule,
  normalizeScheme,
  parseJson,
} from "./utils.ts";

async function readFixture(name: string): Promise<string> {
  return readFile(new URL(`./tests/fixtures/${name}`, import.meta.url), "utf8");
}

function makeSchemeCandidate(overrides: Partial<SchemeWithDiscovery> = {}): SchemeWithDiscovery {
  return {
    id: "scheme-fixture",
    name: "Fixture Scheme",
    description: "A test scheme.",
    stateCode: "national",
    targetGroup: "families",
    benefit: "Fixture benefit",
    eligibility: [],
    documents: [],
    howToApply: "",
    officialUrl: null,
    minAge: null,
    maxAge: null,
    maxAnnualIncomeInr: null,
    requiresFarmer: false,
    gender: null,
    createdAt: "2026-12-07T00:00:00.000Z",
    updatedAt: "2026-12-07T00:00:00.000Z",
    linkDiscovery: { schemeUrl: null, applyUrl: null, discoveryUrls: [] },
    ...overrides,
  };
}

function mockResponse(
  status: number,
  url: string,
  body = "",
  redirected = false,
): { status: number; url: string; redirected: boolean; text: () => Promise<string> } {
  return { status, url, redirected, text: async () => body };
}

function makeOfflineLinkClient(
  handler: LinkFetcher,
  robotsBody: string,
): { client: LinkChecker; requests: Array<{ url: string; method: string; init: RequestInit; at: number }> } {
  let clock = Date.parse("2026-12-07T00:00:00.000Z");
  const requests: Array<{ url: string; method: string; init: RequestInit; at: number }> = [];
  const fetcher: LinkFetcher = async (url, init) => {
    const method = init.method ?? "GET";
    requests.push({ url, method, init, at: clock });
    if (new URL(url).pathname === "/robots.txt") return mockResponse(200, url, robotsBody);
    return handler(url, init);
  };
  const client = new LinkChecker({
    fetcher,
    now: () => clock,
    sleep: async (milliseconds) => { clock += milliseconds; },
  });
  return { client, requests };
}

test("normalizeScheme maps state, eligibility, and benefits to the D1 row shape", () => {
  const scheme = normalizeScheme(
    {
      id: "test-yojana",
      name: "Test Yojana",
      state: "Uttar Pradesh",
      category: "Agriculture",
      benefits: "Seed assistance",
      eligibility: "Resident of Uttar Pradesh; Owns eligible land\nAadhaar e-KYC completed",
      documentsRequired: ["Aadhaar card", "Land record"],
      applicationUrl: "https://example.gov.in/apply",
      tags: ["farmers", "agriculture"],
    },
    { scrapedAt: "2026-12-07T00:00:00.000Z" },
  );

  assert.ok(scheme);
  assert.equal(scheme.stateCode, "up");
  assert.equal(scheme.targetGroup, "farmers");
  assert.deepEqual(scheme.eligibility, [
    "Resident of Uttar Pradesh",
    "Owns eligible land",
    "Aadhaar e-KYC completed",
  ]);
  assert.equal(scheme.benefit, "Seed assistance");
  assert.deepEqual(scheme.documents, ["Aadhaar card", "Land record"]);
  assert.equal(scheme.officialUrl, "https://example.gov.in/apply");
  assert.equal(scheme.minAge, null);
  assert.equal(scheme.maxAge, null);
  assert.equal(scheme.maxAnnualIncomeInr, null);
  assert.equal(scheme.requiresFarmer, false);
  assert.equal(scheme.gender, null);
  const national = normalizeScheme(
    { name: "National benefit", state: null, level: "national" },
    { state: "Uttar Pradesh", stateCode: "up", level: "state" },
  );
  assert.equal(national?.stateCode, "national");
  assert.equal(national?.targetGroup, "families");
  assert.deepEqual(Object.keys(scheme).sort(), [
    "benefit",
    "createdAt",
    "description",
    "documents",
    "eligibility",
    "gender",
    "howToApply",
    "id",
    "maxAge",
    "maxAnnualIncomeInr",
    "minAge",
    "name",
    "officialUrl",
    "requiresFarmer",
    "stateCode",
    "targetGroup",
    "updatedAt",
  ].sort());
});

test("catalog covers exactly the shared 36 non-national jurisdictions", () => {
  const sharedCodes = STATE_CODES.filter((code) => code !== "national");
  assert.equal(STATE_CATALOG.length, 36);
  assert.equal(stateScrapers.length, 36);
  assert.deepEqual(stateScrapers.map((scraper) => scraper.id), sharedCodes);
  assert.deepEqual(STATE_CATALOG.map((entry) => entry.code), sharedCodes);
  assert.equal(new Set(STATE_CATALOG.map((entry) => entry.code)).size, 36);
  for (const entry of STATE_CATALOG) {
    assert.equal(entry.name, STATE_NAMES[entry.code]);
    assert.equal(entry.kind, STATE_KIND[entry.code]);
    assert.ok(entry.portals.length > 0);
    assert.ok(entry.listingHints.length > 0);
    assert.ok(entry.portals.every((portal) => inspectOfficialUrl(portal, undefined, true).url));
    assert.deepEqual(Object.keys(entry).sort(), ["code", "kind", "listingHints", "name", "portals"]);
  }
  const search = new URL(mySchemeStateSearchUrl("karnataka"));
  assert.equal(search.searchParams.get("state"), "karnataka");
  assert.equal(search.searchParams.get("size"), "20");
});

test("all eight existing fallback scheme records remain available offline", () => {
  const stateRecords = Object.values(EXISTING_STATE_FALLBACKS).flatMap((records) => [...(records ?? [])]);
  const records = [...OFFLINE_SCHEMES, ...stateRecords];
  assert.equal(records.length, 8);
  assert.deepEqual(records.map((record) => record.id).sort(), [
    "ayushman-bharat-pm-jay",
    "ladli-laxmi-yojana",
    "majhi-ladki-bahin-yojana",
    "mukhyamantri-kanya-sumangala-yojana",
    "mukhyamantri-kanya-utthan-yojana",
    "mukhyamantri-rajshri-yojana",
    "pm-kisan",
    "pmay-urban",
  ]);
  assert.ok(records.every((record) => typeof record.name === "string" && record.name.trim()));
});

test("every jurisdiction returns a correctly scoped fallback when both sources are offline", async () => {
  const client = { fetchPage: async () => null };
  const rowsByState = await Promise.all(STATE_CATALOG.map((entry) => scrapeStateCatalog(entry, { client })));
  const fallbackRows = rowsByState.flat();
  const fallbackIds = fallbackRows.map((row) => row.id);
  assert.equal(fallbackRows.length, 36);
  assert.equal(new Set(fallbackIds).size, 36);
  assert.deepEqual(
    fallbackRows.map((row) => row.stateCode).sort(),
    STATE_CATALOG.map((entry) => entry.code).sort(),
  );
  for (const entry of STATE_CATALOG) {
    const matching = fallbackRows.filter((row) => row.stateCode === entry.code);
    assert.equal(matching.length, 1);
    assert.ok(matching[0]?.id.startsWith(`fallback-state-${entry.code}-`));
    assert.ok(fallbackIds.includes(matching[0]!.id));
  }
  assert.equal(fallbackRecordsFor(STATE_CATALOG.find((entry) => entry.code === "assam")!)?.length, 1);
});

test("a jurisdiction scrape is capped at one portal listing and twenty scheme details", async () => {
  const entry = STATE_CATALOG.find((candidate) => candidate.code === "karnataka");
  assert.ok(entry);
  const apiUrl = mySchemeStateSearchUrl(entry.code);
  const apiItems = Array.from({ length: 25 }, (_, index) => ({
    id: `fixture-scheme-${index + 1}`,
    name: `Karnataka Fixture Scheme ${index + 1}`,
    state: "Karnataka",
    schemeUrl: `https://www.myscheme.gov.in/schemes/karnataka-fixture-${index + 1}`,
  }));
  const calls: string[] = [];
  const client = {
    fetchPage: async (url: string) => {
      calls.push(url);
      const parsed = new URL(url);
      if (url.startsWith(apiUrl)) {
        return { finalUrl: url, body: JSON.stringify({ items: apiItems }) };
      }
      if (parsed.pathname === "/") {
        return {
          finalUrl: url,
          body: '<a href="/welfare/schemes">Scheme directory</a><a href="/welfare/yojanas">Yojana directory</a>',
        };
      }
      return { finalUrl: url, body: "<html><body>No fixture records.</body></html>" };
    },
  };

  const rows = await scrapeStateCatalog(entry, { client });
  assert.equal(rows.length, 20);
  assert.ok(rows.every((row) => row.stateCode === entry.code));
  assert.equal(calls.filter((url) => new URL(url).pathname === "/welfare/schemes").length, 1);
  assert.equal(calls.filter((url) => new URL(url).pathname === "/welfare/yojanas").length, 0);
  assert.equal(calls.filter((url) => new URL(url).hostname === "www.myscheme.gov.in").length, 0);
});

test("normalizeGovtRule derives summary and details from description", () => {
  const rule = normalizeGovtRule(
    {
      id: "bihar-rule",
      title: "Bihar benefit notification",
      description: "Applicants must complete e-KYC. The rule applies to eligible households.",
      stateName: "Bihar",
      category: "welfare",
      sourceUrl: "https://example.gov.in/notification",
    },
    { scrapedAt: "2026-12-07T00:00:00.000Z" },
  );

  assert.ok(rule);
  assert.equal(rule.stateCode, "bihar");
  assert.equal(rule.summary, "Applicants must complete e-KYC.");
  assert.equal(rule.details, "Applicants must complete e-KYC. The rule applies to eligible households.");
  assert.equal(rule.sourceUrl, "https://example.gov.in/notification");
  assert.deepEqual(Object.keys(rule).sort(), [
    "category",
    "createdAt",
    "details",
    "effectiveDate",
    "id",
    "sourceUrl",
    "stateCode",
    "summary",
    "title",
    "updatedAt",
  ].sort());
});

test("parseJson returns null for invalid JSON", () => {
  assert.equal(parseJson("not valid JSON"), null);
});

test("fetchWithRetry retries a 429 response and returns the successful response", async () => {
  let calls = 0;
  const response = await fetchWithRetry("https://example.gov.in/schemes", {
    retries: 1,
    retryDelayMs: 0,
    timeoutMs: 100,
    fetcher: async () => {
      calls += 1;
      return calls === 1
        ? new Response("rate limited", { status: 429, headers: { "retry-after": "0" } })
        : new Response("ok", { status: 200 });
    },
  });

  assert.equal(response.status, 200);
  assert.equal(await response.text(), "ok");
  assert.equal(calls, 2);
});

test("scrapeOutputToSql emits schema-aligned inserts and skips every fallback ID", () => {
  const scheme: ScrapeOutput["schemes"][number] = {
    id: "scheme-live",
    name: "O'Brien's Scheme",
    description: "Farmer's benefit",
    stateCode: "up",
    targetGroup: "farmers",
    benefit: "₹6,000 per year",
    eligibility: ["Farmer's family", "Landholding farmers"],
    documents: ["Aadhaar card", "Land record"],
    howToApply: "Apply through the official portal",
    officialUrl: "https://apply.gov.in/start",
    minAge: 18,
    maxAge: null,
    maxAnnualIncomeInr: 500000,
    requiresFarmer: true,
    gender: "female",
    createdAt: "2026-12-07T00:00:00.000Z",
    updatedAt: "2026-12-07T00:00:00.000Z",
    schemeUrl: "https://www.myscheme.gov.in/schemes/scheme-live",
    applyUrl: "https://apply.gov.in/start",
    applyMode: "online",
    applySteps: [],
    helpline: null,
    linkCheckedAt: "2026-12-07",
    httpStatus: 200,
    finalUrl: "https://apply.gov.in/start",
    linkStatus: "ok",
    schemeHttpStatus: 200,
    schemeFinalUrl: "https://www.myscheme.gov.in/schemes/scheme-live",
    schemeLinkStatus: "ok",
    applyHttpStatus: 200,
    applyFinalUrl: "https://apply.gov.in/start",
    applyLinkStatus: "ok",
  };
  const rule: ScrapeOutput["govtRules"][number] = {
    id: "rule-live",
    title: "O'Reilly notification",
    summary: "Applicants' details must be verified.",
    details: "The applicant's details must be verified before applying.",
    stateCode: "national",
    category: "agriculture",
    effectiveDate: null,
    sourceUrl: "https://example.gov.in/official?name=O'Brien",
    createdAt: "2026-12-07T00:00:00.000Z",
    updatedAt: "2026-12-07T00:00:00.000Z",
    verifiedAt: "2026-12-07",
    httpStatus: 200,
    finalUrl: "https://example.gov.in/official?name=O'Brien",
    linkStatus: "ok",
  };
  const output: ScrapeOutput = {
    schemaVersion: 1,
    scrapedAt: "2026-12-07T00:00:00.000Z",
    counts: { schemes: 2, govtRules: 2, fallbackRecords: 2 },
    fallbackIds: ["fallback-scheme", "fallback-rule"],
    schemes: [scheme, { ...scheme, id: "fallback-scheme" }],
    govtRules: [rule, { ...rule, id: "fallback-rule" }],
  };

  const sql = scrapeOutputToSql(output);
  const expectedScheme = "INSERT OR REPLACE INTO schemes (id, name, description, state_code, target_group, benefit, eligibility, documents, how_to_apply, official_url, min_age, max_age, max_annual_income_inr, requires_farmer, gender, created_at, updated_at) VALUES ('scheme-live', 'O''Brien''s Scheme', 'Farmer''s benefit', 'up', 'farmers', '₹6,000 per year', '[\"Farmer''s family\",\"Landholding farmers\"]', '[\"Aadhaar card\",\"Land record\"]', 'Apply through the official portal', 'https://apply.gov.in/start', 18, NULL, 500000, 1, 'female', '2026-12-07T00:00:00.000Z', '2026-12-07T00:00:00.000Z');";
  const expectedRule = "INSERT OR REPLACE INTO govt_rules (id, title, summary, details, state_code, category, effective_date, source_url, created_at, updated_at) VALUES ('rule-live', 'O''Reilly notification', 'Applicants'' details must be verified.', 'The applicant''s details must be verified before applying.', 'national', 'agriculture', NULL, 'https://example.gov.in/official?name=O''Brien', '2026-12-07T00:00:00.000Z', '2026-12-07T00:00:00.000Z');";

  assert.equal(sql, `${expectedScheme}\n${expectedRule}`);
  assert.ok(!sql.includes("fallback-scheme"));
  assert.ok(!sql.includes("fallback-rule"));
});

test("detail and listing fixtures yield deep links and page-backed application data", async () => {
  const detailHtml = await readFixture("myscheme-detail.html");
  const listingHtml = await readFixture("myscheme-listing.html");
  const stateListingHtml = await readFixture("state-listing.html");
  const detail = extractSchemePageDetails(detailHtml, "https://www.myscheme.gov.in/schemes/pm-kisan");

  assert.equal(detail.schemeUrl, "https://www.myscheme.gov.in/schemes/pm-kisan");
  assert.equal(detail.applyUrl, "https://pmkisan.gov.in/farmerRegistrationForm?schemeId=pm-kisan");
  assert.equal(detail.applyMode, "online");
  assert.deepEqual(detail.documents, ["Aadhaar card", "Bank account details"]);
  assert.equal(detail.applySteps.length, 3);
  assert.equal(detail.helpline, "1800-11-5526");
  assert.equal(detail.prefillSchema, undefined);

  assert.equal(
    extractMySchemeListingUrl(
      listingHtml,
      "https://www.myscheme.gov.in/schemes",
      "Pradhan Mantri Kisan Samman Nidhi",
      "myscheme-pm-kisan",
    ),
    "https://www.myscheme.gov.in/schemes/pm-kisan",
  );
  assert.equal(mySchemeDetailUrlFromRecord({ slug: "pm-kisan" }), "https://www.myscheme.gov.in/schemes/pm-kisan");
  assert.equal(mySchemeDetailUrlFromRecord({ id: "pm-kisan" }), null);
  assert.deepEqual(
    extractStateListingUrls(stateListingHtml, "https://medhasoft.bih.nic.in/"),
    [
      "https://medhasoft.bih.nic.in/schemes",
      "https://medhasoft.bih.nic.in/search?type=scheme",
    ],
  );
  assert.equal(
    extractStateListingSchemeUrl(
      stateListingHtml,
      "https://medhasoft.bih.nic.in/",
      "Mukhyamantri Kanya Utthan Yojana",
      "fallback-state-bihar-mukhyamantri-kanya-utthan-yojana",
    ),
    "https://medhasoft.bih.nic.in/schemes/mukhyamantri-kanya-utthan-yojana",
  );
  assert.equal(inspectOfficialUrl("https://medhasoft.bih.nic.in/").reason, "homepage");
});

test("a new Karnataka catalog entry resolves a deep scheme page and its apply link offline", async () => {
  const robots = await readFixture("robots-allow.txt");
  const emptySearch = await readFixture("myscheme-empty-search.json");
  const portal = await readFixture("karnataka-portal.html");
  const listing = await readFixture("karnataka-schemes.html");
  const detail = await readFixture("karnataka-gruha-lakshmi.html");
  const { client, requests } = makeOfflineLinkClient(async (url, init) => {
    const parsed = new URL(url);
    if (parsed.hostname === "api.myscheme.gov.in") return mockResponse(200, url, emptySearch);
    if (parsed.hostname === "www.karnataka.gov.in") {
      if (parsed.pathname === "/") return mockResponse(200, url, portal);
      if (parsed.pathname === "/welfare/schemes") return mockResponse(200, url, listing);
      if (parsed.pathname === "/welfare/schemes/gruha-lakshmi") {
        return init.method === "HEAD" ? mockResponse(200, url) : mockResponse(200, url, detail);
      }
    }
    return mockResponse(200, url);
  }, robots);
  const entry = STATE_CATALOG.find((candidate) => candidate.code === "karnataka");
  assert.ok(entry);

  const discovered = await scrapeStateCatalog(entry, { client });
  assert.equal(discovered.length, 1);
  assert.equal(discovered[0]?.stateCode, "karnataka");
  assert.equal(discovered[0]?.linkDiscovery?.schemeUrl, "https://www.karnataka.gov.in/welfare/schemes/gruha-lakshmi");
  assert.equal(discovered[0]?.linkDiscovery?.applyUrl, null);
  assert.equal(
    requests.filter((request) => new URL(request.url).hostname === "www.karnataka.gov.in" && new URL(request.url).pathname === "/welfare/schemes").length,
    1,
    "only the first discovered portal listing is fetched",
  );
  assert.ok(requests.some((request) => new URL(request.url).searchParams.get("state") === "karnataka"));

  const enriched = await enrichSchemesWithLinks(discovered, { linkChecker: client, cache: emptyLinkCache() });
  assert.equal(enriched.schemes[0]?.schemeUrl, "https://www.karnataka.gov.in/welfare/schemes/gruha-lakshmi");
  assert.equal(enriched.schemes[0]?.applyUrl, "https://sevasindhu.karnataka.gov.in/benefit/apply/gruha-lakshmi");
  assert.equal(enriched.schemes[0]?.applyLinkStatus, "ok");
  assert.equal(enriched.schemes[0]?.officialUrl, enriched.schemes[0]?.applyUrl);
});

test("scheme enrichment extracts and verifies the in-page application destination", async () => {
  const robots = await readFixture("robots-allow.txt");
  const detailHtml = await readFixture("myscheme-detail.html");
  const { client } = makeOfflineLinkClient(async (url, init) => {
    if (new URL(url).hostname === "www.myscheme.gov.in") {
      return init.method === "HEAD" ? mockResponse(200, url) : mockResponse(200, url, detailHtml);
    }
    return mockResponse(200, url);
  }, robots);
  const source = makeSchemeCandidate({
    linkDiscovery: {
      schemeUrl: "https://www.myscheme.gov.in/schemes/pm-kisan",
      applyUrl: null,
      discoveryUrls: ["https://www.myscheme.gov.in/schemes"],
    },
  });

  const result = await enrichSchemesWithLinks([source], { linkChecker: client, cache: emptyLinkCache() });
  assert.equal(result.schemes[0]?.schemeUrl, "https://www.myscheme.gov.in/schemes/pm-kisan");
  assert.equal(result.schemes[0]?.applyUrl, "https://pmkisan.gov.in/farmerRegistrationForm?schemeId=pm-kisan");
  assert.equal(result.schemes[0]?.applyLinkStatus, "ok");
  assert.equal(result.schemes[0]?.linkCheckedAt, "2026-12-07");
  assert.equal(result.schemes[0]?.officialUrl, result.schemes[0]?.applyUrl ?? result.schemes[0]?.schemeUrl);
  assert.equal(result.schemes[0]?.applyMode, "online");
  assert.deepEqual(result.schemes[0]?.documents, ["Aadhaar card", "Bank account details"]);
  assert.equal(result.schemes[0]?.applySteps.length, 3);
  assert.equal(result.schemes[0]?.helpline, "1800-11-5526");
  assert.equal(result.schemes[0]?.prefillSchema, undefined);
});

test("robots rules are matched for the crawler user-agent", async () => {
  const rules = await readFixture("robots-disallow.txt");
  assert.equal(robotsAllowsPath(rules, CRAWLER_USER_AGENT, "/private/start"), false);
  assert.equal(robotsAllowsPath(rules, CRAWLER_USER_AGENT, "/private/public/apply"), true);
  assert.equal(robotsAllowsPath(rules, CRAWLER_USER_AGENT, "/generic"), true);
});

test("redirect verification follows the response, preserves finalUrl, and rate-limits a host", async () => {
  const robots = await readFixture("robots-allow.txt");
  const redirectPage = await readFixture("redirect.html");
  const { client, requests } = makeOfflineLinkClient(async (url, init) => {
    assert.equal(init.redirect, "follow");
    assert.equal(new Headers(init.headers).get("User-Agent"), CRAWLER_USER_AGENT);
    return mockResponse(200, "https://apply.gov.in/application/start", redirectPage, true);
  }, robots);
  const source = makeSchemeCandidate({
    linkDiscovery: {
      schemeUrl: null,
      applyUrl: "https://apply.gov.in/start",
      discoveryUrls: ["https://apply.gov.in/"],
    },
  });

  const result = await enrichSchemesWithLinks([source], { client, cache: emptyLinkCache() });
  const scheme = result.schemes[0];
  assert.ok(scheme);
  assert.equal(scheme.applyUrl, "https://apply.gov.in/start");
  assert.equal(scheme.applyMode, "online");
  assert.equal(scheme.applyLinkStatus, "redirected");
  assert.equal(scheme.applyFinalUrl, "https://apply.gov.in/application/start");
  assert.equal(scheme.finalUrl, "https://apply.gov.in/application/start");
  assert.equal(result.report.redirected, 1);
  const redirectedPage = await client.fetchPage("https://apply.gov.in/start");
  assert.equal(redirectedPage?.finalUrl, "https://apply.gov.in/application/start");
  assert.equal(redirectedPage?.body, redirectPage);

  const hostRequests = requests.filter((request) => new URL(request.url).hostname === "apply.gov.in");
  for (let index = 1; index < hostRequests.length; index += 1) {
    assert.ok(hostRequests[index]!.at - hostRequests[index - 1]!.at >= 1_000);
  }
  assert.equal(hostRequests.find((request) => request.method === "HEAD")?.init.redirect, "follow");
});

test("login and captcha destinations are not emitted or scraped", async () => {
  const robots = await readFixture("robots-allow.txt");
  const { client, requests } = makeOfflineLinkClient(async (url, init) => {
    if (init.method === "HEAD") return mockResponse(200, "https://apply.gov.in/login", "", true);
    return mockResponse(200, url, "<html>Sign in</html>");
  }, robots);

  const directLogin = await client.verify("https://apply.gov.in/login");
  assert.equal(directLogin.status, "unchecked");
  assert.equal(directLogin.url, null);
  assert.equal(requests.length, 0);

  const redirectedLogin = await client.verify("https://apply.gov.in/start");
  assert.equal(redirectedLogin.status, "unchecked");
  assert.equal(redirectedLogin.url, null);
  assert.equal(redirectedLogin.checked, false);
  assert.equal(requests.filter((request) => request.method === "HEAD").length, 1);
});

test("ranged GET rejects password and CAPTCHA walls after a successful HEAD", async () => {
  const robots = await readFixture("robots-allow.txt");
  const { client, requests } = makeOfflineLinkClient(async (url, init) => {
    if (init.method === "HEAD") return mockResponse(200, url);
    const body = new URL(url).pathname === "/apply-start"
      ? '<html><h1>Sign in</h1><form><input type="password" name="password"></form></html>'
      : '<html><div class="g-recaptcha" data-sitekey="fixture"></div></html>';
    return mockResponse(200, url, body);
  }, robots);

  for (const path of ["/apply-start", "/apply-verify"]) {
    const result = await client.verify(`https://apply.gov.in${path}`);
    assert.equal(result.status, "unchecked");
    assert.equal(result.url, null);
    assert.equal(result.reason, "authentication-or-captcha-wall");
  }
  const pageRequests = requests.filter((request) => new URL(request.url).pathname.startsWith("/apply-"));
  assert.deepEqual(pageRequests.map((request) => request.method), ["HEAD", "GET", "HEAD", "GET"]);
  for (const request of pageRequests.filter((item) => item.method === "GET")) {
    assert.equal(new Headers(request.init.headers).get("Range"), "bytes=0-2048");
  }
});

test("a 404 application URL is cleared while a healthy scheme page remains", async () => {
  const robots = await readFixture("robots-allow.txt");
  const notFound = await readFixture("not-found.html");
  const { client, requests } = makeOfflineLinkClient(async (url, init) => {
    const parsed = new URL(url);
    if (parsed.hostname === "www.myscheme.gov.in") {
      return init.method === "HEAD"
        ? mockResponse(200, url)
        : mockResponse(200, url, "<html><body><h1>Scheme detail</h1></body></html>");
    }
    if (init.method === "HEAD") return mockResponse(405, url);
    return mockResponse(404, url, notFound);
  }, robots);
  const source = makeSchemeCandidate({
    linkDiscovery: {
      schemeUrl: "https://www.myscheme.gov.in/schemes/fixture-scheme",
      applyUrl: "https://apply.gov.in/start",
      discoveryUrls: ["https://www.myscheme.gov.in/schemes"],
    },
  });

  const result = await enrichSchemesWithLinks([source], { client, cache: emptyLinkCache() });
  const scheme = result.schemes[0];
  assert.ok(scheme);
  assert.equal(scheme.schemeUrl, "https://www.myscheme.gov.in/schemes/fixture-scheme");
  assert.equal(scheme.schemeLinkStatus, "ok");
  assert.equal(scheme.applyUrl, null);
  assert.equal(scheme.officialUrl, scheme.applyUrl ?? scheme.schemeUrl);
  assert.equal(scheme.applyLinkStatus, "dead");
  assert.equal(scheme.linkStatus, "dead");
  assert.equal(result.report.dead, 1);

  const applyRequests = requests.filter((request) => new URL(request.url).hostname === "apply.gov.in" && new URL(request.url).pathname === "/start");
  assert.deepEqual(applyRequests.map((request) => request.method), ["HEAD", "GET"]);
  assert.equal(new Headers(applyRequests[1]?.init.headers).get("Range"), "bytes=0-2048");
});

test("DNS and TLS failures mark application links dead and keep applyUrl null", async () => {
  const robots = await readFixture("robots-allow.txt");
  const { client } = makeOfflineLinkClient(async (url) => {
    if (new URL(url).hostname === "dns-failure.gov.in") throw new Error("getaddrinfo ENOTFOUND");
    if (new URL(url).hostname === "tls-failure.gov.in") throw new Error("certificate verify failed");
    return mockResponse(200, url);
  }, robots);
  const sources = [
    makeSchemeCandidate({ id: "dns-failure", linkDiscovery: { schemeUrl: null, applyUrl: "https://dns-failure.gov.in/apply" } }),
    makeSchemeCandidate({ id: "tls-failure", linkDiscovery: { schemeUrl: null, applyUrl: "https://tls-failure.gov.in/apply" } }),
  ];

  const result = await enrichSchemesWithLinks(sources, { linkChecker: client, cache: emptyLinkCache() });
  assert.deepEqual(result.schemes.map((scheme) => scheme.applyUrl), [null, null]);
  assert.deepEqual(result.schemes.map((scheme) => scheme.applyLinkStatus), ["dead", "dead"]);
  assert.equal(result.report.dead, 2);
});

test("a 410 HEAD response is dead without trying to reuse the homepage", async () => {
  const robots = await readFixture("robots-allow.txt");
  const { client, requests } = makeOfflineLinkClient(async (url) => mockResponse(410, url), robots);
  const result = await client.verify("https://apply.gov.in/gone");
  assert.equal(result.status, "dead");
  assert.equal(result.httpStatus, 410);
  assert.equal(result.url, "https://apply.gov.in/gone");
  assert.deepEqual(requests.filter((request) => new URL(request.url).pathname === "/gone").map((request) => request.method), ["HEAD"]);
});

test("a failed check uses the last-known-good cached link with stale status", async () => {
  const robots = await readFixture("robots-allow.txt");
  const notFound = await readFixture("not-found.html");
  const cachedUrl = "https://www.myscheme.gov.in/schemes/last-known-good";
  const { client } = makeOfflineLinkClient(async (url, init) => {
    if (url.includes("new-slug")) return mockResponse(404, url, notFound);
    if (init.method === "HEAD") return mockResponse(200, url);
    return mockResponse(200, url, notFound);
  }, robots);
  const cache = emptyLinkCache();
  cache.entries["scheme-fixture"] = {
    scheme: {
      url: cachedUrl,
      finalUrl: cachedUrl,
      httpStatus: 200,
      linkStatus: "ok",
      verifiedAt: "2026-11-30",
    },
    applyMode: "online",
    documents: ["Cached identity document"],
    applySteps: ["Use the verified cached application instructions."],
    helpline: null,
  };
  const source = makeSchemeCandidate({
    linkDiscovery: { schemeUrl: "https://www.myscheme.gov.in/schemes/new-slug", applyUrl: null },
  });

  const result = await enrichSchemesWithLinks([source], { client, cache });
  const scheme = result.schemes[0];
  assert.ok(scheme);
  assert.equal(scheme.schemeUrl, cachedUrl);
  assert.equal(scheme.schemeLinkStatus, "stale");
  assert.equal(scheme.linkStatus, "stale");
  assert.equal(scheme.linkCheckedAt, "2026-12-07");
  assert.deepEqual(scheme.documents, ["Cached identity document"]);
  assert.deepEqual(scheme.applySteps, ["Use the verified cached application instructions."]);
  assert.equal(result.cache.entries["scheme-fixture"]?.scheme?.url, cachedUrl);
  assert.equal(result.report.stale, 1);
});

test("homepage candidates are rejected and recorded as homepage-only discoveries", async () => {
  const robots = await readFixture("robots-allow.txt");
  const { client, requests } = makeOfflineLinkClient(async (url) => mockResponse(200, url), robots);
  const source = makeSchemeCandidate({
    linkDiscovery: {
      schemeUrl: "https://medhasoft.bih.nic.in/",
      applyUrl: null,
      discoveryUrls: ["https://medhasoft.bih.nic.in/"],
    },
  });

  const result = await enrichSchemesWithLinks([source], { client, cache: emptyLinkCache() });
  const scheme = result.schemes[0];
  assert.ok(scheme);
  assert.equal(scheme.schemeUrl, null);
  assert.equal(scheme.officialUrl, null);
  assert.equal(scheme.linkStatus, "unchecked");
  assert.equal(result.report.homepageRejected, 1);
  assert.equal(result.report.homepageOnly, 1);
  assert.equal(result.report.missing, 1);
  assert.equal(requests.length, 0);
  assert.ok(result.report.attempts.some((attempt) => attempt.result === "homepageRejected"));
});

test("empty and relative root-path links count as homepageRejected", async () => {
  const robots = await readFixture("robots-allow.txt");
  const { client, requests } = makeOfflineLinkClient(async (url) => mockResponse(200, url), robots);
  const source = makeSchemeCandidate({
    linkDiscovery: { schemeUrl: "", applyUrl: "/", discoveryUrls: [] },
  });
  const result = await enrichSchemesWithLinks([source], { linkChecker: client, cache: emptyLinkCache() });

  assert.equal(result.report.homepageRejected, 2);
  assert.equal(result.report.missing, 1);
  assert.ok(result.report.attempts.some((attempt) => attempt.reason === "empty-or-root-path-rejected"));
  assert.equal(requests.length, 0);
});

test("listing pages are not emitted as exact scheme detail links", async () => {
  const robots = await readFixture("robots-allow.txt");
  const { client, requests } = makeOfflineLinkClient(async (url) => mockResponse(200, url), robots);
  const source = makeSchemeCandidate({
    linkDiscovery: { schemeUrl: "https://medhasoft.bih.nic.in/schemes", applyUrl: null },
  });
  const result = await enrichSchemesWithLinks([source], { client, cache: emptyLinkCache() });
  assert.equal(result.schemes[0]?.schemeUrl, null);
  assert.equal(result.schemes[0]?.linkStatus, "unchecked");
  assert.ok(result.report.attempts.some((attempt) => attempt.reason === "non-specific-listing-page"));
  assert.equal(requests.length, 0);
});

test("government-rule source links are verified and homepage-only rules are nulled", async () => {
  const robots = await readFixture("robots-allow.txt");
  const { client, requests } = makeOfflineLinkClient(async (url, init) => mockResponse(200, url, init.method === "GET" ? "<html></html>" : ""), robots);
  const defaults = { scrapedAt: "2026-12-07T00:00:00.000Z", sourceUrl: "https://pib.gov.in/" };
  const rule = normalizeGovtRule({
    id: "pib-fixture-rule",
    title: "Fixture PIB notification",
    details: "A fixture notification.",
    sourceUrl: "https://pib.gov.in/PressReleasePage.aspx?PRID=123",
  }, defaults);
  assert.ok(rule);

  const result = await enrichGovtRulesWithLinks([
    rule,
    { ...rule, id: "pib-homepage-only", sourceUrl: "https://pib.gov.in/" },
  ], { client, cache: emptyLinkCache() });
  assert.equal(result.rules[0]?.sourceUrl, "https://pib.gov.in/PressReleasePage.aspx?PRID=123");
  assert.equal(result.rules[0]?.linkStatus, "ok");
  assert.equal(result.rules[0]?.httpStatus, 200);
  assert.equal(result.rules[1]?.sourceUrl, null);
  assert.equal(result.rules[1]?.linkStatus, "unchecked");
  assert.equal(result.report.ok, 1);
  assert.equal(result.report.homepageOnly, 1);
  assert.ok(result.report.attempts.some((attempt) => attempt.kind === "rule" && attempt.result === "homepageRejected"));
  assert.ok(requests.some((request) => request.url === "https://pib.gov.in/PressReleasePage.aspx?PRID=123" && request.method === "HEAD"));
});
