import {
  normalizeSchemes,
  parseHtmlSchemes,
  parseJson,
  type SchemeNormalizationDefaults,
} from "../utils.ts";
import type { Scheme } from "../../../shared/types.ts";
import {
  defaultOfficialLinkClient,
  extractMySchemeListingUrl,
  inspectOfficialUrl,
  isListingOrSearchUrl,
  mySchemeDetailUrlFromRecord,
  resolveOfficialCandidate,
  type SchemeWithDiscovery,
} from "../links.ts";

const MYSCHEME_API_URL = "https://api.myscheme.gov.in/search/v6/schemes?lang=en&page=1&size=100";
const MYSCHEME_LIST_URL = "https://www.myscheme.gov.in/schemes";
const MYSCHEME_HOME_URL = "https://www.myscheme.gov.in/";

export const OFFLINE_SCHEMES = [
  {
    id: "pm-kisan",
    name: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
    description:
      "A central income-support scheme for eligible farmer families. Check the official portal for current eligibility, exclusions, and benefit details.",
    category: "Agriculture",
    level: "national",
    state: null,
    ministry: "Ministry of Agriculture and Farmers Welfare",
    eligibility: "Eligibility is subject to the current central scheme guidelines.",
    benefits: "Income support for eligible farmer families; confirm current amounts on the official portal.",
    applicationUrl: "https://pmkisan.gov.in/",
    sourceUrl: "https://pmkisan.gov.in/",
    tags: ["farmers", "agriculture", "income support"],
  },
  {
    id: "ayushman-bharat-pm-jay",
    name: "Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (PM-JAY)",
    description:
      "A national health assurance programme for eligible beneficiaries. Coverage and access depend on the applicable scheme guidelines and beneficiary status.",
    category: "Health",
    level: "national",
    state: null,
    ministry: "Ministry of Health and Family Welfare",
    eligibility: "Check beneficiary eligibility through the official PM-JAY channels.",
    benefits: "Health coverage for eligible beneficiaries; verify the current package and limits on the official portal.",
    applicationUrl: "https://pmjay.gov.in/",
    sourceUrl: "https://pmjay.gov.in/",
    tags: ["health", "families", "insurance"],
  },
  {
    id: "pmay-urban",
    name: "Pradhan Mantri Awas Yojana - Urban (PMAY-U)",
    description:
      "A central housing programme for eligible urban households. The applicable component, eligibility, and application status should be confirmed with the official portal.",
    category: "Housing",
    level: "national",
    state: null,
    ministry: "Ministry of Housing and Urban Affairs",
    eligibility: "Eligibility varies by programme component and current guidelines.",
    benefits: "Housing-related assistance for eligible urban households; see official guidelines for current terms.",
    applicationUrl: "https://pmay-urban.gov.in/",
    sourceUrl: "https://pmay-urban.gov.in/",
    tags: ["housing", "urban", "families"],
  },
] as const;

function defaults(
  scrapedAt: string,
  sourceUrl: string,
  idPrefix = "myscheme",
): SchemeNormalizationDefaults {
  return {
    sourceUrl: MYSCHEME_HOME_URL,
    baseUrl: sourceUrl,
    stateCode: "national",
    level: "national",
    idPrefix,
    scrapedAt,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function collectSourceRecords(value: unknown, depth = 0, seen = new Set<object>()): Record<string, unknown>[] {
  if (depth > 8 || value === null || typeof value !== "object" || seen.has(value)) return [];
  seen.add(value);
  if (Array.isArray(value)) return value.flatMap((item) => collectSourceRecords(item, depth + 1, seen));
  const record = value as Record<string, unknown>;
  const hasName = ["name", "schemeName", "schemeTitle", "title", "programName", "programmeName"]
    .some((key) => typeof record[key] === "string" && (record[key] as string).trim());
  const own = hasName ? [record] : [];
  return [...own, ...Object.values(record).flatMap((item) => collectSourceRecords(item, depth + 1, seen))];
}

function recordString(record: Record<string, unknown> | null, keys: string[]): string | null {
  if (!record) return null;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (isRecord(value)) {
      for (const nestedKey of ["url", "href", "slug", "value"]) {
        const nestedValue = value[nestedKey];
        if (typeof nestedValue === "string" && nestedValue.trim()) return nestedValue.trim();
      }
    }
  }
  return null;
}

function normalizeName(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z\d]+/g, " ").trim();
}

function findSourceRecord(scheme: Scheme, records: Record<string, unknown>[]): Record<string, unknown> | null {
  const target = normalizeName(scheme.name);
  const byName = records.find((record) => {
    const name = recordString(record, ["name", "schemeName", "schemeTitle", "title", "programName", "programmeName"]);
    return name ? normalizeName(name) === target : false;
  });
  if (byName) return byName;
  return records.find((record) => recordString(record, ["id", "schemeId", "scheme_id"]) === scheme.id) ?? null;
}

function attachDiscovery(
  scheme: Scheme,
  sourceUrl: string,
  html: string,
  rawRecord: Record<string, unknown> | null,
): SchemeWithDiscovery {
  const schemeUrl = mySchemeDetailUrlFromRecord(rawRecord ?? {})
    ?? extractMySchemeListingUrl(html, sourceUrl, scheme.name, scheme.id)
    ?? (() => {
      const url = scheme.officialUrl;
      return url && /\/schemes\/[^/]+\/?(?:[?#]|$)/i.test(url) ? url : null;
    })();
  const rawApplyUrl = recordString(rawRecord, [
    "applyUrl", "apply_url", "applicationUrl", "application_url", "applyLink", "applicationLink", "enrolmentUrl", "enrollmentUrl",
  ]);
  const applyUrl = resolveOfficialCandidate(rawApplyUrl, sourceUrl);
  const rejectedCandidates = !schemeUrl && scheme.officialUrl ? [scheme.officialUrl] : [];

  return {
    ...scheme,
    linkDiscovery: {
      schemeUrl,
      applyUrl,
      discoveryUrls: [sourceUrl],
      rejectedCandidates,
    },
  };
}

async function fetchSchemesFrom(url: string, scrapedAt: string): Promise<SchemeWithDiscovery[]> {
  const page = await defaultOfficialLinkClient.fetchPage(url);
  if (!page || !page.body.trim()) return [];

  const normalizationDefaults = defaults(scrapedAt, page.finalUrl);
  const json = parseJson(page.body);
  if (json !== null) {
    const schemes = normalizeSchemes(json, normalizationDefaults);
    const records = collectSourceRecords(json);
    return schemes.map((scheme) => attachDiscovery(
      scheme,
      page.finalUrl,
      page.body,
      findSourceRecord(scheme, records),
    ));
  }
  return parseHtmlSchemes(page.body, normalizationDefaults).map((scheme) => attachDiscovery(scheme, page.finalUrl, page.body, null));
}

function preferredDeepLink(first: string | null | undefined, second: string | null | undefined): string | null {
  if (first && inspectOfficialUrl(first).url && !isListingOrSearchUrl(first)) return first;
  if (second && inspectOfficialUrl(second).url && !isListingOrSearchUrl(second)) return second;
  return first ?? second ?? null;
}

function enrichApiSchemesFromListing(
  apiSchemes: SchemeWithDiscovery[],
  listingSchemes: SchemeWithDiscovery[],
): SchemeWithDiscovery[] {
  return apiSchemes.map((scheme) => {
    const targetName = normalizeName(scheme.name);
    const listingMatch = listingSchemes.find((candidate) => normalizeName(candidate.name) === targetName);
    if (!listingMatch) return scheme;
    const apiDiscovery = scheme.linkDiscovery ?? {};
    const listingDiscovery = listingMatch.linkDiscovery ?? {};
    return {
      ...scheme,
      linkDiscovery: {
        schemeUrl: preferredDeepLink(apiDiscovery.schemeUrl, listingDiscovery.schemeUrl),
        applyUrl: preferredDeepLink(apiDiscovery.applyUrl, listingDiscovery.applyUrl),
        discoveryUrls: [...new Set([...(apiDiscovery.discoveryUrls ?? []), ...(listingDiscovery.discoveryUrls ?? [])])],
        rejectedCandidates: [...new Set([...(apiDiscovery.rejectedCandidates ?? []), ...(listingDiscovery.rejectedCandidates ?? [])])],
      },
    };
  });
}

/** Scrape MyScheme's public catalog, falling back to clearly marked examples. */
export async function scrapeMyScheme(): Promise<SchemeWithDiscovery[]> {
  const scrapedAt = new Date().toISOString();
  let apiSchemes: SchemeWithDiscovery[] = [];
  try {
    apiSchemes = await fetchSchemesFrom(MYSCHEME_API_URL, scrapedAt);
  } catch {
    // If the public API is unavailable, try the public scheme listing below.
  }
  if (apiSchemes.length) {
    const needsListing = apiSchemes.some((scheme) => {
      const link = scheme.linkDiscovery?.schemeUrl;
      return !inspectOfficialUrl(link).url || Boolean(link && isListingOrSearchUrl(link));
    });
    if (!needsListing) return apiSchemes;
    try {
      const listingSchemes = await fetchSchemesFrom(MYSCHEME_LIST_URL, scrapedAt);
      return enrichApiSchemesFromListing(apiSchemes, listingSchemes);
    } catch {
      return apiSchemes;
    }
  }
  try {
    const listingSchemes = await fetchSchemesFrom(MYSCHEME_LIST_URL, scrapedAt);
    if (listingSchemes.length) return listingSchemes;
  } catch {
    // Keep the offline examples below when the listing is unavailable or disallowed.
  }

  const fallbackDefaults = defaults(scrapedAt, MYSCHEME_HOME_URL, "fallback-myscheme");
  const schemes = normalizeSchemes(OFFLINE_SCHEMES, fallbackDefaults);
  const records = OFFLINE_SCHEMES as unknown as Record<string, unknown>[];
  return schemes.map((scheme) => attachDiscovery(
    scheme,
    MYSCHEME_HOME_URL,
    "",
    findSourceRecord(scheme, records),
  ));
}

export const scrapeMyscheme = scrapeMyScheme;
