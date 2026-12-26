import {
  normalizeGovtRules,
  parseHtmlGovtRules,
  parseJson,
  type GovtRuleNormalizationDefaults,
} from "../utils.ts";
import type { GovtRule } from "../../../shared/types.ts";
import { defaultOfficialLinkClient } from "../links.ts";

const PIB_HOME_URL = "https://pib.gov.in/";
const PIB_RELEASE_URLS = [
  "https://pib.gov.in/AllRelease.aspx?reg=3&lang=1",
  "https://pib.gov.in/AllRelease.aspx?reg=1&lang=1",
  "https://pib.gov.in/AllRelease.aspx",
];

const OFFLINE_RULES = [
  {
    id: "offline-fallback-marker",
    title: "Offline fallback: live PIB releases are unavailable",
    description:
      "This is a mock status record emitted by the scraper when the PIB feed cannot be reached. It is not a government rule, notification, or policy update.",
    category: "scraper-fallback",
    department: "Press Information Bureau",
    publishedAt: null,
    effectiveDate: null,
    source: "PIB (offline fallback)",
    sourceUrl: PIB_HOME_URL,
  },
] as const;

function defaults(
  scrapedAt: string,
  sourceUrl: string,
  idPrefix = "pib",
): GovtRuleNormalizationDefaults {
  return {
    stateCode: "national",
    sourceUrl: PIB_HOME_URL,
    baseUrl: sourceUrl,
    idPrefix,
    scrapedAt,
  };
}

async function fetchRulesFrom(url: string, scrapedAt: string): Promise<GovtRule[]> {
  const page = await defaultOfficialLinkClient.fetchPage(url);
  if (!page || !page.body.trim()) return [];

  const normalizationDefaults = defaults(scrapedAt, page.finalUrl);
  const json = parseJson(page.body);
  if (json !== null) {
    const rules = normalizeGovtRules(json, normalizationDefaults);
    if (rules.length) return rules;
  }
  return parseHtmlGovtRules(page.body, normalizationDefaults);
}

/** Scrape PIB release listings; an offline marker is used if every endpoint fails. */
export async function scrapePib(): Promise<GovtRule[]> {
  const scrapedAt = new Date().toISOString();
  for (const sourceUrl of PIB_RELEASE_URLS) {
    try {
      const rules = await fetchRulesFrom(sourceUrl, scrapedAt);
      if (rules.length) return rules;
    } catch {
      // Continue through robots-allowed official listing URLs before using a safe marker.
    }
  }

  return normalizeGovtRules(OFFLINE_RULES, defaults(scrapedAt, PIB_HOME_URL, "fallback-pib"));
}

export const scrapePIB = scrapePib;
