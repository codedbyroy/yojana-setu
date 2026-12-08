import type { Scheme } from "../../../shared/types.ts";
import {
  defaultOfficialLinkClient,
  extractStateListingApplyUrl,
  extractStateListingSchemeUrl,
  extractStateListingUrls,
  inspectOfficialUrl,
  isListingOrSearchUrl,
  mySchemeDetailUrlFromRecord,
  resolveOfficialCandidate,
  type SchemeWithDiscovery,
} from "../links.ts";
import {
  normalizeSchemes,
  parseHtmlSchemes,
  parseJson,
} from "../utils.ts";
import { fallbackRecordsFor } from "./fallbacks.ts";
import type { JurisdictionCode, StateCatalogEntry } from "./catalog.ts";

export const MAX_STATE_LISTING_PAGES = 1;
export const MAX_STATE_DETAIL_PAGES = 20;
const MYSCHEME_SEARCH_ENDPOINT = "https://api.myscheme.gov.in/search/v6/schemes";

export interface StateSourcePage {
  finalUrl: string;
  body: string;
}

export interface StateDiscoveryClient {
  /** The default implementation honors robots.txt and the per-host request interval. */
  fetchPage(url: string): Promise<StateSourcePage | null>;
}

export interface StateScraperOptions {
  /** Injectable public-page client for the two state discovery sources. */
  client?: StateDiscoveryClient;
}

function scrapedDefaults(
  entry: StateCatalogEntry,
  sourceUrl: string,
  scrapedAt: string,
  fallback = false,
) {
  return {
    state: entry.name,
    stateCode: entry.code,
    level: "state" as const,
    sourceUrl,
    baseUrl: sourceUrl,
    idPrefix: fallback ? `fallback-state-${entry.code}` : `state-${entry.code}`,
    scrapedAt,
  };
}

/** Build the bounded MyScheme API request with an explicit jurisdiction filter. */
export function mySchemeStateSearchUrl(code: JurisdictionCode): string {
  const url = new URL(MYSCHEME_SEARCH_ENDPOINT);
  url.searchParams.set("lang", "en");
  url.searchParams.set("page", "1");
  url.searchParams.set("size", String(MAX_STATE_DETAIL_PAGES));
  url.searchParams.set("state", code);
  return url.toString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function collectRawRecords(value: unknown, depth = 0, seen = new Set<object>()): Record<string, unknown>[] {
  if (depth > 8 || value === null || typeof value !== "object" || seen.has(value)) return [];
  seen.add(value);
  if (Array.isArray(value)) return value.flatMap((item) => collectRawRecords(item, depth + 1, seen));
  const record = value as Record<string, unknown>;
  const hasName = ["name", "schemeName", "schemeTitle", "title", "programName", "programmeName"]
    .some((key) => typeof record[key] === "string" && (record[key] as string).trim());
  return [...(hasName ? [record] : []), ...Object.values(record).flatMap((item) => collectRawRecords(item, depth + 1, seen))];
}

function rawValue(record: Record<string, unknown> | undefined, keys: string[]): string | null {
  if (!record) return null;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (isRecord(value)) {
      for (const nestedKey of ["url", "href", "value", "slug"]) {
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

function isGenericListingTitle(value: string): boolean {
  const name = normalizedName(value);
  return /^(?:(?:view|read|learn|browse|search|show|see|click)(?: all)? )?(?:(?:all|latest|government|state|public|welfare|social welfare) )*(?:schemes?|yojanas?|benefits?|programs?|programmes?|catalog|directory|list|listing|search|scheme information)(?: (?:details?|directory|catalog|list|listing|search|page))?$/.test(name);
}

function rawRecordFor(scheme: Scheme, records: Record<string, unknown>[]): Record<string, unknown> | undefined {
  const target = normalizedName(scheme.name);
  return records.find((record) => {
    const name = rawValue(record, ["name", "schemeName", "schemeTitle", "title", "programName", "programmeName"]);
    return name ? normalizedName(name) === target : false;
  });
}

function rawJurisdictionMatches(record: Record<string, unknown> | undefined, entry: StateCatalogEntry): boolean {
  const rawState = rawValue(record, ["stateCode", "state_code", "state", "stateName", "state_name", "jurisdiction"]);
  if (!rawState) return true;
  const normalized = normalizedName(rawState);
  return normalized === normalizedName(entry.code) || normalized === normalizedName(entry.name);
}

function validDeepLink(value: string | null | undefined, baseUrl: string): string | null {
  if (!value) return null;
  const resolved = resolveOfficialCandidate(value, baseUrl);
  if (!resolved) return null;
  const inspected = inspectOfficialUrl(resolved);
  return inspected.url && !isListingOrSearchUrl(inspected.url) ? inspected.url : null;
}

function rejectedRoots(values: Array<string | null>, baseUrl: string): string[] {
  return [...new Set(values.flatMap((value) => {
    if (!value) return [];
    const resolved = resolveOfficialCandidate(value, baseUrl);
    return resolved && inspectOfficialUrl(resolved).reason === "homepage" ? [resolved] : [];
  }))];
}

function schemesFromPage(
  page: StateSourcePage,
  entry: StateCatalogEntry,
  scrapedAt: string,
): SchemeWithDiscovery[] {
  if (!page.body.trim()) return [];
  const json = parseJson(page.body);
  const defaults = scrapedDefaults(entry, page.finalUrl, scrapedAt);
  const schemes = json === null
    ? parseHtmlSchemes(page.body, defaults)
    : normalizeSchemes(json, defaults);
  const records = json === null ? [] : collectRawRecords(json);

  return schemes.flatMap((scheme) => {
    if (isGenericListingTitle(scheme.name)) return [];
    const raw = rawRecordFor(scheme, records);
    if (!rawJurisdictionMatches(raw, entry)) return [];

    const rawDetail = rawValue(raw, [
      "schemeUrl", "scheme_url", "detailUrl", "detail_url", "schemeDetailUrl", "permalink", "detailPage",
    ]);
    const rawApply = rawValue(raw, [
      "applyUrl", "apply_url", "applicationUrl", "application_url", "applyLink", "applicationLink",
      "enrolUrl", "enrolmentUrl", "enrollmentUrl", "registrationUrl",
    ]);
    const listingSchemeUrl = extractStateListingSchemeUrl(page.body, page.finalUrl, scheme.name, scheme.id);
    const listingApplyUrl = extractStateListingApplyUrl(page.body, page.finalUrl, scheme.name);
    const schemeUrl = listingSchemeUrl
      ?? mySchemeDetailUrlFromRecord(raw ?? {})
      ?? validDeepLink(rawDetail, page.finalUrl)
      ?? validDeepLink(scheme.officialUrl, page.finalUrl);
    const applyUrl = validDeepLink(rawApply, page.finalUrl) ?? listingApplyUrl;
    const rejectedCandidates = rejectedRoots([rawDetail, rawApply, scheme.officialUrl], page.finalUrl);

    return [{
      ...scheme,
      stateCode: entry.code,
      linkDiscovery: {
        schemeUrl,
        applyUrl,
        discoveryUrls: [page.finalUrl],
        rejectedCandidates,
      },
    }];
  });
}

function preferredDeepLink(first: string | null | undefined, second: string | null | undefined): string | null {
  if (first && inspectOfficialUrl(first).url && !isListingOrSearchUrl(first)) return first;
  if (second && inspectOfficialUrl(second).url && !isListingOrSearchUrl(second)) return second;
  return null;
}

function mergeSchemes(
  first: SchemeWithDiscovery,
  second: SchemeWithDiscovery,
): SchemeWithDiscovery {
  const firstDiscovery = first.linkDiscovery ?? {};
  const secondDiscovery = second.linkDiscovery ?? {};
  return {
    ...first,
    officialUrl: first.officialUrl ?? second.officialUrl,
    linkDiscovery: {
      schemeUrl: preferredDeepLink(firstDiscovery.schemeUrl, secondDiscovery.schemeUrl),
      applyUrl: preferredDeepLink(firstDiscovery.applyUrl, secondDiscovery.applyUrl),
      discoveryUrls: [...new Set([...(firstDiscovery.discoveryUrls ?? []), ...(secondDiscovery.discoveryUrls ?? [])])],
      rejectedCandidates: [...new Set([...(firstDiscovery.rejectedCandidates ?? []), ...(secondDiscovery.rejectedCandidates ?? [])])],
    },
  };
}

function mergeAndLimit(sources: SchemeWithDiscovery[], entry: StateCatalogEntry): SchemeWithDiscovery[] {
  const byName = new Map<string, SchemeWithDiscovery>();
  for (const scheme of sources) {
    const scoped: SchemeWithDiscovery = { ...scheme, stateCode: entry.code };
    const key = normalizedName(scoped.name);
    const existing = byName.get(key);
    byName.set(key, existing ? mergeSchemes(existing, scoped) : scoped);
    if (byName.size >= MAX_STATE_DETAIL_PAGES && !existing) break;
  }
  return [...byName.values()].slice(0, MAX_STATE_DETAIL_PAGES);
}

async function fetchPage(client: StateDiscoveryClient, url: string): Promise<StateSourcePage | null> {
  try {
    return await client.fetchPage(url);
  } catch {
    return null;
  }
}

function fallbackSchemes(entry: StateCatalogEntry, scrapedAt: string): SchemeWithDiscovery[] {
  const sourceUrl = entry.portals[0] ?? "https://www.india.gov.in/";
  const defaults = scrapedDefaults(entry, sourceUrl, scrapedAt, true);
  return normalizeSchemes(fallbackRecordsFor(entry), defaults).map((scheme) => ({
    ...scheme,
    stateCode: entry.code,
    // Fallback records can contain portal roots as descriptive source metadata;
    // they are deliberately not treated as links for verification or output.
    linkDiscovery: { schemeUrl: null, applyUrl: null, discoveryUrls: [], rejectedCandidates: [] },
  }));
}

/**
 * Scrape one jurisdiction from the state-filtered MyScheme API and its first
 * government portal. The portal root is discovery-only; at most one linked
 * listing is fetched, and only the first twenty merged schemes are returned.
 * The enrichment stage follows at most those twenty detail links.
 */
export async function scrapeStateCatalog(
  entry: StateCatalogEntry,
  options: StateScraperOptions = {},
): Promise<SchemeWithDiscovery[]> {
  const client = options.client ?? defaultOfficialLinkClient;
  const scrapedAt = new Date().toISOString();
  const discoveries: SchemeWithDiscovery[] = [];

  const [apiPage, portalHome] = await Promise.all([
    fetchPage(client, mySchemeStateSearchUrl(entry.code)),
    fetchPage(client, entry.portals[0] ?? "https://www.india.gov.in/"),
  ]);

  if (apiPage) discoveries.push(...schemesFromPage(apiPage, entry, scrapedAt));
  if (portalHome) {
    discoveries.push(...schemesFromPage(portalHome, entry, scrapedAt));
    const [listingUrl] = extractStateListingUrls(portalHome.body, portalHome.finalUrl, entry.listingHints)
      .filter((url) => new URL(url).href !== new URL(portalHome.finalUrl).href)
      .slice(0, MAX_STATE_LISTING_PAGES);
    if (listingUrl) {
      const listingPage = await fetchPage(client, listingUrl);
      if (listingPage) discoveries.push(...schemesFromPage(listingPage, entry, scrapedAt));
    }
  }

  const liveSchemes = mergeAndLimit(discoveries, entry);
  return liveSchemes.length ? liveSchemes : fallbackSchemes(entry, scrapedAt);
}
