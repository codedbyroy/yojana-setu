import {
  normalizeSchemes,
  parseHtmlSchemes,
  parseJson,
} from "../utils.ts";
import type { Scheme } from "../../../shared/types.ts";
import {
  defaultOfficialLinkClient,
  extractStateListingSchemeUrl,
  extractStateListingUrls,
  inspectOfficialUrl,
  isListingOrSearchUrl,
  resolveOfficialCandidate,
  type SchemeWithDiscovery,
} from "../links.ts";

export interface StateScraperConfig {
  id: string;
  stateName: string;
  stateCode: Scheme["stateCode"];
  sourceUrls: readonly string[];
  fallbackRecords: readonly Record<string, unknown>[];
}

function defaults(
  config: StateScraperConfig,
  sourceUrl: string,
  scrapedAt: string,
  fallback: boolean,
) {
  return {
    stateCode: config.stateCode,
    state: config.stateName,
    level: "state" as const,
    sourceUrl: config.sourceUrls[0] ?? sourceUrl,
    baseUrl: sourceUrl,
    idPrefix: fallback ? `fallback-state-${config.id}` : `state-${config.id}`,
    scrapedAt,
  };
}

function preferDeepLink(first: string | null | undefined, second: string | null | undefined): string | null {
  if (first && inspectOfficialUrl(first).url) return first;
  if (second && inspectOfficialUrl(second).url) return second;
  return first ?? second ?? null;
}

function mergeDiscoveredScheme(first: SchemeWithDiscovery, second: SchemeWithDiscovery): SchemeWithDiscovery {
  const firstDiscovery = first.linkDiscovery ?? {};
  const secondDiscovery = second.linkDiscovery ?? {};
  const firstOfficial = first.officialUrl && inspectOfficialUrl(first.officialUrl).url ? first.officialUrl : null;
  const secondOfficial = second.officialUrl && inspectOfficialUrl(second.officialUrl).url ? second.officialUrl : null;
  return {
    ...first,
    officialUrl: firstOfficial ?? secondOfficial,
    linkDiscovery: {
      schemeUrl: preferDeepLink(firstDiscovery.schemeUrl, secondDiscovery.schemeUrl),
      applyUrl: preferDeepLink(firstDiscovery.applyUrl, secondDiscovery.applyUrl),
      discoveryUrls: [...new Set([...(firstDiscovery.discoveryUrls ?? []), ...(secondDiscovery.discoveryUrls ?? [])])],
      rejectedCandidates: [...new Set([...(firstDiscovery.rejectedCandidates ?? []), ...(secondDiscovery.rejectedCandidates ?? [])])],
    },
  };
}

function ensureStateScope(schemes: SchemeWithDiscovery[], config: StateScraperConfig): SchemeWithDiscovery[] {
  const unique = new Map<string, SchemeWithDiscovery>();
  for (const scheme of schemes) {
    const normalized: SchemeWithDiscovery = { ...scheme, stateCode: config.stateCode };
    const previous = unique.get(normalized.id);
    unique.set(normalized.id, previous ? mergeDiscoveredScheme(previous, normalized) : normalized);
  }
  return [...unique.values()];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function collectRawRecords(value: unknown, depth = 0, seen = new Set<object>()): Record<string, unknown>[] {
  if (depth > 8 || value === null || typeof value !== "object" || seen.has(value)) return [];
  seen.add(value);
  if (Array.isArray(value)) return value.flatMap((item) => collectRawRecords(item, depth + 1, seen));
  const record = value as Record<string, unknown>;
  const hasName = ["name", "schemeName", "schemeTitle", "title"]
    .some((key) => typeof record[key] === "string" && (record[key] as string).trim());
  return [...(hasName ? [record] : []), ...Object.values(record).flatMap((item) => collectRawRecords(item, depth + 1, seen))];
}

function rawValue(record: Record<string, unknown> | undefined, keys: string[]): string | null {
  if (!record) return null;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (isRecord(value)) {
      for (const nestedKey of ["url", "href", "value"]) {
        const nestedValue = value[nestedKey];
        if (typeof nestedValue === "string" && nestedValue.trim()) return nestedValue.trim();
      }
    }
  }
  return null;
}

function normalizedName(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z\d]+/g, " ").trim();
}

function rawRecordFor(scheme: Scheme, records: Record<string, unknown>[]): Record<string, unknown> | undefined {
  const target = normalizedName(scheme.name);
  return records.find((record) => {
    const name = rawValue(record, ["name", "schemeName", "schemeTitle", "title"]);
    return name ? normalizedName(name) === target : false;
  });
}

function withDiscovery(
  scheme: Scheme,
  sourceUrl: string,
  html: string,
  raw: Record<string, unknown> | undefined,
): SchemeWithDiscovery {
  const rawDetailUrl = rawValue(raw, ["schemeUrl", "scheme_url", "detailUrl", "detail_url", "schemeDetailUrl", "permalink"]);
  const detailFromRecord = resolveOfficialCandidate(rawDetailUrl, sourceUrl);
  const schemeUrl = extractStateListingSchemeUrl(html, sourceUrl, scheme.name, scheme.id)
    ?? detailFromRecord
    ?? (scheme.officialUrl && inspectOfficialUrl(scheme.officialUrl).url ? scheme.officialUrl : null);
  const rawApplyUrl = rawValue(raw, ["applyUrl", "apply_url", "applicationUrl", "application_url", "applyLink", "applicationLink"]);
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

function schemesFromPage(
  page: { finalUrl: string; body: string },
  config: StateScraperConfig,
  scrapedAt: string,
): SchemeWithDiscovery[] {
  if (!page.body.trim()) return [];
  const sourceDefaults = defaults(config, page.finalUrl, scrapedAt, false);
  const json = parseJson(page.body);
  const schemes = json === null
    ? parseHtmlSchemes(page.body, sourceDefaults)
    : normalizeSchemes(json, sourceDefaults);
  const records = json === null ? [] : collectRawRecords(json);
  return schemes.map((scheme) => withDiscovery(
    scheme,
    page.finalUrl,
    page.body,
    rawRecordFor(scheme, records),
  ));
}

/** Fetch state scheme listings and match their rows to scheme-specific detail URLs. */
export async function scrapeStateCatalog(config: StateScraperConfig): Promise<SchemeWithDiscovery[]> {
  const scrapedAt = new Date().toISOString();
  for (const sourceUrl of config.sourceUrls) {
    try {
      const page = await defaultOfficialLinkClient.fetchPage(sourceUrl);
      if (!page || !page.body.trim()) continue;
      const discovered = schemesFromPage(page, config, scrapedAt);
      const needsListing = !discovered.length || discovered.some((scheme) => {
        const link = scheme.linkDiscovery?.schemeUrl;
        return !inspectOfficialUrl(link).url || Boolean(link && isListingOrSearchUrl(link));
      });
      if (needsListing) {
        const listingUrls = extractStateListingUrls(page.body, page.finalUrl)
          .filter((url) => new URL(url).href !== new URL(page.finalUrl).href);
        const listingPages = await Promise.all(listingUrls.map((url) => defaultOfficialLinkClient.fetchPage(url)));
        for (const listingPage of listingPages) {
          if (listingPage) discovered.push(...schemesFromPage(listingPage, config, scrapedAt));
        }
      }
      if (discovered.length) return ensureStateScope(discovered, config);
    } catch {
      // Portals that are disallowed by robots.txt or unavailable are skipped.
    }
  }

  const fallbackDefaults = defaults(
    config,
    config.sourceUrls[0] ?? "https://www.india.gov.in/",
    scrapedAt,
    true,
  );
  const schemes = normalizeSchemes(config.fallbackRecords, fallbackDefaults);
  return ensureStateScope(schemes.map((scheme) => {
    const raw = config.fallbackRecords.find((record) => normalizedName(String(record.name ?? "")) === normalizedName(scheme.name));
    return withDiscovery(scheme, fallbackDefaults.baseUrl, "", raw);
  }), config);
}
