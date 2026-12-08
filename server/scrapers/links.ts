import { stripHtml } from "./utils.ts";
import type {
  ApplyMode,
  GovtRule,
  LinkStatus,
  PrefillField,
  Scheme,
} from "../../shared/types.ts";
export type { ApplyMode, LinkStatus, PrefillField } from "../../shared/types.ts";

export const CRAWLER_USER_AGENT = "YojanaSetuBot/1.0 (+https://github.com/codedbyroy/yojana-setu)";
export const CRAWLER_TIMEOUT_MS = 5_000;
export const MIN_HOST_INTERVAL_MS = 1_000;

// Explicitly allow the MSEDCL site: Maharashtra's state-owned electricity distribution PSU.
export const ALLOWED_HOSTS = new Set([
  "mahadiscom.in", // Official Maharashtra State Electricity Distribution Co. (MSEDCL) domain.
  "www.mahadiscom.in", // MSEDCL's official www host.
]);

export type SuccessfulLinkStatus = Extract<LinkStatus, "ok" | "redirected">;
export type LinkCheckOutcome = LinkStatus | "homepageRejected";

export interface ScrapedScheme extends Scheme {
  schemeUrl: string | null;
  applyUrl: string | null;
  applyMode: ApplyMode;
  applySteps: string[];
  helpline: string | null;
  linkCheckedAt: string | null;
  httpStatus: number | null;
  finalUrl: string | null;
  linkStatus: LinkStatus;
  schemeHttpStatus: number | null;
  schemeFinalUrl: string | null;
  schemeLinkStatus: LinkStatus;
  applyHttpStatus: number | null;
  applyFinalUrl: string | null;
  applyLinkStatus: LinkStatus;
  prefillSchema?: PrefillField[];
}

/** Rule source links are verified without adding scheme-only application fields. */
export interface ScrapedGovtRule extends GovtRule {
  verifiedAt: string | null;
  httpStatus: number | null;
  finalUrl: string | null;
  linkStatus: LinkStatus;
}

/** Internal source-level discoveries; this property is removed before JSON output. */
export interface SchemeLinkDiscovery {
  schemeUrl?: string | null;
  applyUrl?: string | null;
  discoveryUrls?: string[];
  rejectedCandidates?: string[];
}

export type SchemeWithDiscovery = Scheme & { linkDiscovery?: SchemeLinkDiscovery };

export interface CachedVerifiedLink {
  url: string;
  finalUrl: string;
  httpStatus: number;
  linkStatus: SuccessfulLinkStatus;
  verifiedAt: string;
}

export interface CachedSchemeLinks {
  scheme?: CachedVerifiedLink;
  apply?: CachedVerifiedLink;
  source?: CachedVerifiedLink;
  applyMode: ApplyMode;
  documents: string[];
  applySteps: string[];
  helpline: string | null;
  prefillSchema?: PrefillField[];
}

export interface LinkCache {
  schemaVersion: 1;
  entries: Record<string, CachedSchemeLinks>;
}

export interface LinkReportAttempt {
  id: string;
  kind: "discovery" | "scheme" | "apply" | "rule";
  url: string | null;
  result: string;
  reason?: string;
}

export interface LinkReport {
  checked: number;
  ok: number;
  redirected: number;
  dead: number;
  stale: number;
  homepageRejected: number;
  missing: number;
  homepageOnly: number;
  attempts: LinkReportAttempt[];
}

export interface UrlInspection {
  url: string | null;
  reason: "missing" | "invalid-url" | "unsupported-protocol" | "credentials" | "disallowed-host" | "homepage" | null;
}

export interface LinkCheckResult {
  status: LinkCheckOutcome;
  url: string | null;
  finalUrl: string | null;
  httpStatus: number | null;
  verifiedAt: string | null;
  checked: boolean;
  reason?: string;
}

export interface PublicPage {
  url: string;
  finalUrl: string;
  status: number;
  redirected: boolean;
  body: string;
}

export interface FetchResponseLike {
  status: number;
  url?: string;
  redirected?: boolean;
  text(): Promise<string>;
}

export type LinkFetcher = (url: string, init: RequestInit) => Promise<FetchResponseLike>;

export interface LinkCheckerOptions {
  fetcher?: LinkFetcher;
  now?: () => number;
  sleep?: (milliseconds: number) => Promise<void>;
  minimumHostIntervalMs?: number;
  timeoutMs?: number;
}

/** Backwards-compatible option type for the original client name. */
export type OfficialLinkClientOptions = LinkCheckerOptions;

export interface SchemePageDetails {
  schemeUrl: string | null;
  applyUrl: string | null;
  applyMode: ApplyMode;
  documents: string[];
  applySteps: string[];
  helpline: string | null;
  prefillSchema?: PrefillField[];
}

export interface EnrichLinksOptions {
  /** Preferred injectable link checker. */
  linkChecker?: LinkChecker;
  /** @deprecated Use `linkChecker`. */
  client?: LinkChecker;
  cache?: LinkCache;
  now?: () => Date;
}

export interface EnrichLinksResult {
  schemes: ScrapedScheme[];
  cache: LinkCache;
  report: LinkReport;
}

export interface EnrichRulesResult {
  rules: ScrapedGovtRule[];
  cache: LinkCache;
  report: LinkReport;
}

export function emptyLinkCache(): LinkCache {
  return { schemaVersion: 1, entries: {} };
}

export function emptyLinkReport(): LinkReport {
  return {
    checked: 0,
    ok: 0,
    redirected: 0,
    dead: 0,
    stale: 0,
    homepageRejected: 0,
    missing: 0,
    homepageOnly: 0,
    attempts: [],
  };
}

export function isOfficialHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return host.endsWith(".gov.in") || host.endsWith(".nic.in") || ALLOWED_HOSTS.has(host);
}

/** Resolve and validate an official URL; roots are allowed only for discovery fetches. */
export function inspectOfficialUrl(
  value: string | null | undefined,
  baseUrl?: string,
  allowHomepage = false,
): UrlInspection {
  if (typeof value !== "string" || !value.trim()) return { url: null, reason: "missing" };
  let url: URL;
  try {
    url = baseUrl ? new URL(value.trim(), baseUrl) : new URL(value.trim());
  } catch {
    return { url: null, reason: "invalid-url" };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return { url: null, reason: "unsupported-protocol" };
  if (url.username || url.password) return { url: null, reason: "credentials" };
  if (!isOfficialHost(url.hostname)) return { url: null, reason: "disallowed-host" };
  if (!allowHomepage && (url.pathname === "" || url.pathname === "/")) return { url: null, reason: "homepage" };
  url.hash = "";
  return { url: url.toString(), reason: null };
}

export function isListingOrSearchUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const segments = url.pathname.split("/").filter(Boolean).map((segment) => segment.toLowerCase());
    if (segments.includes("api")) return true;
    const leaf = segments.at(-1) ?? "";
    const hasRecordId = [...url.searchParams.keys()].some((key) => /^(?:id|schemeid|scheme_id|schemecode|code|slug|ruleid|notificationid|releaseid|prid)$/i.test(key));
    if (hasRecordId) return false;
    return /^(?:scheme|schemes|yojana|yojanas|benefit|benefits|search|catalog|directory|listing|list|index|all|results|scheme-list|yojana-list)$/i.test(leaf)
      || /(?:^|[-_])(?:list|search|catalog|directory|listing|results)$/i.test(leaf);
  } catch {
    return false;
  }
}

/** Resolve a page-provided relative URL but preserve rejected values for reporting. */
export function resolveOfficialCandidate(value: string | null | undefined, baseUrl: string): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const deep = inspectOfficialUrl(value, baseUrl);
  if (deep.url) return deep.url;
  const homepage = inspectOfficialUrl(value, baseUrl, true);
  return homepage.url ?? value.trim();
}

function attribute(attributes: string, name: string): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = attributes.match(new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  const value = match?.[1] ?? match?.[2] ?? match?.[3];
  return value === undefined ? null : stripHtml(value).trim();
}

interface Anchor {
  href: string;
  text: string;
  label: string;
}

function anchorsFromHtml(html: string, baseUrl: string): Anchor[] {
  const anchors: Anchor[] = [];
  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)) {
    const attrs = match[1] ?? "";
    const rawHref = attribute(attrs, "href");
    if (!rawHref) continue;
    let href: string;
    try {
      href = new URL(rawHref, baseUrl).toString();
    } catch {
      continue;
    }
    const text = stripHtml(match[2] ?? "").replace(/\s+/g, " ").trim();
    const label = [text, attribute(attrs, "aria-label"), attribute(attrs, "title"), attribute(attrs, "class")]
      .filter(Boolean)
      .join(" ");
    anchors.push({ href, text, label });
  }
  return anchors;
}

function normalizedText(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z\d]+/g, " ").trim();
}

function matchesSchemeIdentity(value: string, schemeName: string, schemeId: string): boolean {
  const normalized = normalizedText(value);
  const name = normalizedText(schemeName);
  const id = normalizedText(schemeId.replace(/^(?:fallback-)?(?:myscheme|state-[a-z]+)-?/, ""));
  return Boolean(
    (name && normalized.includes(name)) ||
    (id && normalized.replace(/\s+/g, "-").includes(id.replace(/\s+/g, "-"))),
  );
}

function deepUrl(value: string, baseUrl: string): string | null {
  return inspectOfficialUrl(value, baseUrl).url;
}

function isMySchemeDetailUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return ["www.myscheme.gov.in", "myscheme.gov.in"].includes(url.hostname.toLowerCase())
      && /\/schemes\/[^/]+\/?$/i.test(url.pathname)
      && !isListingOrSearchUrl(value);
  } catch {
    return false;
  }
}

/** Find a scheme's detail link in the MyScheme list, never its catalog homepage. */
export function extractMySchemeListingUrl(
  html: string,
  baseUrl: string,
  schemeName: string,
  schemeId: string,
): string | null {
  for (const anchor of anchorsFromHtml(html, baseUrl)) {
    const safeUrl = deepUrl(anchor.href, baseUrl);
    if (!safeUrl) continue;
    if (!isMySchemeDetailUrl(safeUrl)) continue;
    const pathname = new URL(safeUrl).pathname;
    const slug = pathname.split("/").filter(Boolean).at(-1) ?? "";
    if (matchesSchemeIdentity(anchor.text, schemeName, schemeId) || matchesSchemeIdentity(slug, schemeName, schemeId)) return safeUrl;
  }
  return null;
}

/** Use only an explicit MyScheme detail URL or slug; IDs are not assumed to be slugs. */
export function mySchemeDetailUrlFromRecord(record: Record<string, unknown>): string | null {
  for (const key of ["schemeUrl", "scheme_url", "detailUrl", "detail_url", "permalink", "url", "href"]) {
    const value = record[key];
    if (typeof value !== "string") continue;
    const detail = inspectOfficialUrl(value, "https://www.myscheme.gov.in/schemes").url;
    if (detail && isMySchemeDetailUrl(detail)) return detail;
  }
  for (const key of ["slug", "schemeSlug", "scheme_slug", "scheme-slug"]) {
    const value = record[key];
    if (typeof value === "string" && /^[a-z\d]+(?:-[a-z\d]+)*$/i.test(value.trim())) {
      const detail = `https://www.myscheme.gov.in/schemes/${encodeURIComponent(value.trim())}`;
      if (isMySchemeDetailUrl(detail)) return detail;
    }
  }
  return null;
}

/** Discover public state scheme/search catalogs from an official portal page. */
export function extractStateListingUrls(
  html: string,
  baseUrl: string,
  listingHints: readonly string[] = [],
): string[] {
  const candidates: string[] = [];
  for (const anchor of anchorsFromHtml(html, baseUrl)) {
    const url = deepUrl(anchor.href, baseUrl);
    if (!url) continue;
    const parsed = new URL(url);
    if (parsed.pathname === "/") continue;
    const label = normalizedText(anchor.label);
    const segments = parsed.pathname.split("/").filter(Boolean).map(normalizedText);
    const path = segments.join(" ");
    if (/\b(?:apply|login|log in|register|registration|track|status|dashboard|contact|help)\b/.test(`${label} ${path}`)) continue;
    if (/^(?:detail|details|view|apply|application)$/.test(segments.at(-1) ?? "")) continue;
    if (/^schemes?$/.test(segments[0] ?? "") && segments.length > 1 && !/^(?:list|search|catalog|all|index)$/.test(segments[1] ?? "")) continue;
    const haystack = `${label} ${path}`;
    const matchesHint = listingHints.some((hint) => {
      const normalizedHint = normalizedText(hint);
      return Boolean(normalizedHint && normalizedText(haystack).includes(normalizedHint));
    });
    if (!matchesHint && !/\b(?:schemes?|yojanas?|benefits?|welfare|programs?|programmes?|search|list|catalog|scholarships?|pensions?|subsidies)\b/.test(haystack)) continue;
    candidates.push(url);
  }
  return [...new Set(candidates)].slice(0, 6);
}

/** Match a state listing's scheme-specific detail link to the normalized record. */
export function extractStateListingSchemeUrl(
  html: string,
  baseUrl: string,
  schemeName: string,
  schemeId: string,
): string | null {
  const targetName = normalizedText(schemeName);
  const blocks: string[] = [];
  for (const match of html.matchAll(/<(article|li|section|div)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)) {
    const block = match[0] ?? "";
    if (targetName && normalizedText(stripHtml(block)).includes(targetName)) blocks.push(block);
  }
  const scored: Array<{ url: string; score: number }> = [];
  const consider = (anchor: Anchor, matchingBlockContext: boolean): void => {
    const safeUrl = deepUrl(anchor.href, baseUrl);
    if (!safeUrl || isListingOrSearchUrl(safeUrl)) return;
    const label = normalizedText(anchor.label);
    if (/\b(apply|register|enrol|enroll|submit application)\b/.test(label)) return;
    const path = new URL(safeUrl).pathname;
    const basename = path.split("/").filter(Boolean).at(-1) ?? "";
    const identityMatch = matchesSchemeIdentity(anchor.text, schemeName, schemeId)
      || matchesSchemeIdentity(basename, schemeName, schemeId);
    if (!identityMatch && !matchingBlockContext) return;
    let score = identityMatch ? 5 : 0;
    if (matchingBlockContext && /\b(details?|view scheme|read more)\b/.test(label)) score += 2;
    if (/\b(scheme|yojana|benefit|scholarship|application|details?)\b/i.test(path)) score += 1;
    if (matchesSchemeIdentity(basename, schemeName, schemeId)) score += 3;
    if (score > 0) scored.push({ url: safeUrl, score });
  };
  for (const block of blocks) {
    for (const anchor of anchorsFromHtml(block, baseUrl)) consider(anchor, true);
  }
  for (const anchor of anchorsFromHtml(html, baseUrl)) consider(anchor, false);
  scored.sort((left, right) => right.score - left.score);
  return scored[0]?.url ?? null;
}

/** Match an apply/enrol action in the same listing card as a scheme. */
export function extractStateListingApplyUrl(
  html: string,
  baseUrl: string,
  schemeName: string,
): string | null {
  const targetName = normalizedText(schemeName);
  for (const match of html.matchAll(/<(article|li|section|div)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)) {
    const block = match[0] ?? "";
    if (!targetName || !normalizedText(stripHtml(block)).includes(targetName)) continue;
    for (const anchor of anchorsFromHtml(block, baseUrl)) {
      if (!/\b(apply|enrol(?:ment)?|enroll(?:ment)?|register|start application|proceed to application)\b/i.test(anchor.label)) continue;
      const url = deepUrl(anchor.href, baseUrl);
      if (url && !isListingOrSearchUrl(url) && !isLoginOrCaptchaUrl(url)) return url;
    }
  }
  return null;
}

function headingSection(html: string, matcher: RegExp): string {
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi)];
  for (let index = 0; index < headings.length; index += 1) {
    const heading = headings[index];
    if (!heading || !matcher.test(stripHtml(heading[2] ?? ""))) continue;
    const start = (heading.index ?? 0) + heading[0].length;
    const end = headings[index + 1]?.index ?? html.length;
    return html.slice(start, end);
  }
  return "";
}

function listItems(html: string, limit: number): string[] {
  const values = [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li\s*>/gi)]
    .map((match) => stripHtml(match[1] ?? "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return [...new Set(values)].slice(0, limit);
}

function extractHelpline(html: string): string | null {
  const text = stripHtml(html).replace(/\s+/g, " ");
  const context = text.match(/(?:helpline|toll[- ]free|customer care|contact us|support)[^.!?]{0,180}/i)?.[0] ?? "";
  const email = context.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  if (email) return email;
  return context.match(/(?:\+?91[\s().-]*)?(?:0?[\d][\d\s().-]{7,14}\d)/)?.[0]?.replace(/\s+/g, " ").trim() ?? null;
}

function applyModeFromPage(html: string, applyUrl: string | null): ApplyMode {
  const text = stripHtml(html).toLowerCase();
  if (/common service cent(?:er|re)|\bcsc\b/.test(text)) return "csc";
  if (/offline application|submit (?:the )?application (?:at|to)|visit (?:the )?(?:district|block|department|government) office|by post/.test(text)) return "offline";
  if (applyUrl || /apply online|online application|enrol online|enroll online/.test(text)) return "online";
  return "unknown";
}

/** Extract fields present in the detail page; unproven prefill parameters are omitted. */
export function extractSchemePageDetails(html: string, pageUrl: string): SchemePageDetails {
  const canonicalTag = [...html.matchAll(/<link\b([^>]*)>/gi)]
    .find((match) => /\brel\s*=\s*["']?canonical/i.test(match[1] ?? ""));
  const canonicalHref = canonicalTag ? attribute(canonicalTag[1] ?? "", "href") : null;
  const canonical = canonicalHref ? inspectOfficialUrl(canonicalHref, pageUrl).url : null;
  const pageInspection = inspectOfficialUrl(pageUrl);
  const schemeUrl = canonical && /\/schemes\/[^/]+\/?$/i.test(new URL(canonical).pathname)
    ? canonical
    : pageInspection.url;

  const applyPattern = /\b(apply|enrol(?:ment)?|enroll(?:ment)?|register|start application|proceed to application)\b/i;
  let applyUrl: string | null = null;
  for (const anchor of anchorsFromHtml(html, pageUrl)) {
    if (applyPattern.test(anchor.label)) {
      applyUrl = anchor.href;
      break;
    }
  }
  if (!applyUrl) {
    for (const match of html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form\s*>/gi)) {
      if (!applyPattern.test(stripHtml(match[2] ?? ""))) continue;
      const action = attribute(match[1] ?? "", "action");
      if (action) {
        try { applyUrl = new URL(action, pageUrl).toString(); } catch { /* Ignore malformed form actions. */ }
      }
      if (applyUrl) break;
    }
  }
  return {
    schemeUrl,
    applyUrl,
    applyMode: applyModeFromPage(html, applyUrl),
    documents: listItems(headingSection(html, /documents?|what you need|required papers/i), 30),
    applySteps: listItems(headingSection(html, /how to apply|application process|steps to apply/i), 6),
    helpline: extractHelpline(html),
  };
}

interface RobotsRule {
  allow: boolean;
  path: string;
  specificity: number;
}

interface RobotsGroup {
  agents: string[];
  rules: RobotsRule[];
}

function robotsPatternMatches(pattern: string, value: string): boolean {
  if (!pattern) return false;
  const anchored = pattern.endsWith("$");
  const source = anchored ? pattern.slice(0, -1) : pattern;
  const escaped = source.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${escaped}${anchored ? "$" : ""}`).test(value);
}

export function robotsAllowsPath(robotsText: string, userAgent: string, pathname: string): boolean {
  const groups: RobotsGroup[] = [];
  let current: RobotsGroup | null = null;
  let hasDirective = false;
  for (const rawLine of robotsText.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    const separator = line.indexOf(":");
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    if (key === "user-agent") {
      if (!current || hasDirective) {
        current = { agents: [], rules: [] };
        groups.push(current);
        hasDirective = false;
      }
      current.agents.push(value.toLowerCase());
    } else if ((key === "allow" || key === "disallow") && current) {
      hasDirective = true;
      if (value) {
        current.rules.push({
          allow: key === "allow",
          path: value,
          specificity: value.replace(/\*/g, "").replace(/\$$/, "").length,
        });
      }
    }
  }

  const agent = userAgent.toLowerCase().split(/[\s/]/, 1)[0] ?? userAgent.toLowerCase();
  let bestAgentLength = -1;
  const applicable: RobotsRule[] = [];
  for (const group of groups) {
    const matching = group.agents.filter((candidate) => candidate === "*" || agent.includes(candidate));
    if (!matching.length) continue;
    const specificity = Math.max(...matching.map((candidate) => candidate === "*" ? 0 : candidate.length));
    if (specificity > bestAgentLength) {
      bestAgentLength = specificity;
      applicable.length = 0;
    }
    if (specificity === bestAgentLength) applicable.push(...group.rules);
  }
  const matches = applicable.filter((rule) => robotsPatternMatches(rule.path, pathname));
  if (!matches.length) return true;
  matches.sort((left, right) => right.specificity - left.specificity || Number(right.allow) - Number(left.allow));
  return matches[0]?.allow ?? true;
}

interface RobotsDocument {
  available: boolean;
  missing: boolean;
  body: string;
  networkFailure?: boolean;
}

function isLoginOrCaptchaUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const pathSegments = url.pathname.split("/").filter(Boolean);
    return pathSegments.some((segment) => /^(?:login|log-in|signin|sign-in|auth|authenticate|captcha|recaptcha|otp)$/i.test(segment))
      || [...url.searchParams.keys()].some((key) => /^(?:login|signin|auth|captcha|otp)$/i.test(key));
  } catch {
    return false;
  }
}

function isAuthenticationWall(body: string): boolean {
  if (!body.trim()) return false;
  return /<input\b[^>]*(?:type\s*=\s*["']?password|name\s*=\s*["']?(?:password|passwd|passcode))/i.test(body)
    || /(?:g-recaptcha|hcaptcha|cf-chl-captcha|captcha challenge|verify (?:that )?you are human|enter the captcha)/i.test(body)
    || (/(?:captcha|recaptcha|hcaptcha)/i.test(body) && /<(?:form|iframe|input|img|div)\b/i.test(body))
    || /(?:authentication required|unauthorized(?: access)?|access denied|session expired|login required|please (?:sign|log) in|you must (?:sign|log) in)/i.test(body)
    || /<h[1-6]\b[^>]*>\s*(?:login|sign in|log in|authentication required)\s*<\/h[1-6]>/i.test(body);
}

function acceptedStatus(status: number): boolean {
  return status === 200 || status === 206;
}

function isSuccessful(result: LinkCheckResult): result is LinkCheckResult & { status: SuccessfulLinkStatus } {
  return result.status === "ok" || result.status === "redirected";
}

function successfulCacheRecord(result: LinkCheckResult): CachedVerifiedLink | undefined {
  if (!isSuccessful(result) || !result.url || !result.finalUrl || result.httpStatus === null || !result.verifiedAt) return undefined;
  return {
    url: result.url,
    finalUrl: result.finalUrl,
    httpStatus: result.httpStatus,
    linkStatus: result.status,
    verifiedAt: result.verifiedAt,
  };
}

function isUsableCachedLink(record: CachedVerifiedLink): boolean {
  return Boolean(
    inspectOfficialUrl(record.url).url &&
    inspectOfficialUrl(record.finalUrl).url &&
    !isListingOrSearchUrl(record.url) &&
    !isListingOrSearchUrl(record.finalUrl) &&
    (record.linkStatus === "ok" || record.linkStatus === "redirected"),
  );
}

function finalLinkResult(response: FetchResponseLike, requestedUrl: string, verifiedAt: string, body = ""): LinkCheckResult {
  const final = inspectOfficialUrl(response.url?.trim() || requestedUrl);
  if (!final.url) {
    return {
      status: final.reason === "homepage" ? "homepageRejected" : "dead",
      url: requestedUrl,
      finalUrl: null,
      httpStatus: response.status,
      verifiedAt: null,
      checked: true,
      reason: final.reason ?? "invalid-final-url",
    };
  }
  if (isLoginOrCaptchaUrl(final.url)) {
    return {
      status: "unchecked",
      url: null,
      finalUrl: null,
      httpStatus: response.status,
      verifiedAt: null,
      checked: false,
      reason: "authentication-or-captcha-destination",
    };
  }
  if (isAuthenticationWall(body)) {
    return {
      status: "unchecked",
      url: null,
      finalUrl: null,
      httpStatus: response.status,
      verifiedAt: null,
      checked: false,
      reason: "authentication-or-captcha-wall",
    };
  }
  if (isListingOrSearchUrl(final.url)) {
    return {
      status: "unchecked",
      url: null,
      finalUrl: null,
      httpStatus: response.status,
      verifiedAt: null,
      checked: false,
      reason: "non-specific-listing-destination",
    };
  }
  const redirected = Boolean(response.redirected) || final.url !== requestedUrl || response.status === 301 || response.status === 302;
  return {
    status: redirected ? "redirected" : "ok",
    url: requestedUrl,
    finalUrl: final.url,
    httpStatus: response.status,
    verifiedAt,
    checked: true,
  };
}

export class LinkChecker {
  private readonly fetcher: LinkFetcher;
  private readonly now: () => number;
  private readonly sleep: (milliseconds: number) => Promise<void>;
  private readonly minimumHostIntervalMs: number;
  private readonly timeoutMs: number;
  private readonly lastRequestAt = new Map<string, number>();
  private readonly hostTails = new Map<string, Promise<void>>();
  private readonly robotsDocuments = new Map<string, Promise<RobotsDocument>>();

  constructor(options: LinkCheckerOptions = {}) {
    this.fetcher = options.fetcher ?? ((url, init) => fetch(url, init));
    this.now = options.now ?? Date.now;
    this.sleep = options.sleep ?? ((milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)));
    this.minimumHostIntervalMs = Math.max(MIN_HOST_INTERVAL_MS, options.minimumHostIntervalMs ?? MIN_HOST_INTERVAL_MS);
    this.timeoutMs = options.timeoutMs ?? CRAWLER_TIMEOUT_MS;
  }

  private async request(url: string, init: RequestInit): Promise<FetchResponseLike> {
    const host = new URL(url).hostname.toLowerCase();
    const previousTail = this.hostTails.get(host) ?? Promise.resolve();
    let release!: () => void;
    const currentTail = new Promise<void>((resolve) => { release = resolve; });
    this.hostTails.set(host, currentTail);
    await previousTail;
    try {
      const previous = this.lastRequestAt.get(host);
      if (previous !== undefined) {
        const wait = this.minimumHostIntervalMs - (this.now() - previous);
        if (wait > 0) await this.sleep(wait);
      }
      const headers = new Headers(init.headers);
      headers.set("User-Agent", CRAWLER_USER_AGENT);
      return await this.fetcher(url, {
        ...init,
        headers,
        redirect: "follow",
        signal: init.signal ?? AbortSignal.timeout(this.timeoutMs),
      });
    } finally {
      this.lastRequestAt.set(host, this.now());
      release();
      if (this.hostTails.get(host) === currentTail) this.hostTails.delete(host);
    }
  }

  private async loadRobots(origin: string): Promise<RobotsDocument> {
    try {
      const response = await this.request(`${origin}/robots.txt`, { method: "GET" });
      const final = inspectOfficialUrl(response.url?.trim() || `${origin}/robots.txt`, undefined, true);
      if (!final.url) return { available: false, missing: false, body: "" };
      if (response.status === 404) return { available: true, missing: true, body: "" };
      if (response.status < 200 || response.status >= 300) return { available: false, missing: false, body: "" };
      return { available: true, missing: false, body: await response.text() };
    } catch {
      return { available: false, missing: false, body: "", networkFailure: true };
    }
  }

  private async robotsAllows(url: string): Promise<{ allowed: boolean; reason?: string }> {
    const target = new URL(url);
    let document = this.robotsDocuments.get(target.origin);
    if (!document) {
      document = this.loadRobots(target.origin);
      this.robotsDocuments.set(target.origin, document);
    }
    const robots = await document;
    if (!robots.available) return { allowed: false, reason: robots.networkFailure ? "network-failure" : "robots-unavailable" };
    if (robots.missing) return { allowed: true };
    const path = `${target.pathname}${target.search}`;
    return robotsAllowsPath(robots.body, CRAWLER_USER_AGENT, path)
      ? { allowed: true }
      : { allowed: false, reason: "robots-disallowed" };
  }

  /** Fetch a public listing/detail page after checking robots.txt and host politeness. */
  async fetchPage(value: string): Promise<PublicPage | null> {
    const inspected = inspectOfficialUrl(value, undefined, true);
    if (!inspected.url || isLoginOrCaptchaUrl(inspected.url) || !(await this.robotsAllows(inspected.url)).allowed) return null;
    try {
      const response = await this.request(inspected.url, { method: "GET" });
      const final = inspectOfficialUrl(response.url?.trim() || inspected.url, undefined, true);
      if (!final.url || isLoginOrCaptchaUrl(final.url) || response.status < 200 || response.status >= 300) return null;
      const body = await response.text();
      if (isAuthenticationWall(body)) return null;
      return {
        url: inspected.url,
        finalUrl: final.url,
        status: response.status,
        redirected: Boolean(response.redirected) || final.url !== inspected.url,
        body,
      };
    } catch {
      return null;
    }
  }

  /** Verify with HEAD first, then inspect a range-requested GET response. */
  async verify(value: string | null | undefined, baseUrl?: string): Promise<LinkCheckResult> {
    const inspected = inspectOfficialUrl(value, baseUrl);
    if (!inspected.url) {
      return {
        status: inspected.reason === "homepage" ? "homepageRejected" : "unchecked",
        url: null,
        finalUrl: null,
        httpStatus: null,
        verifiedAt: null,
        checked: false,
        reason: inspected.reason ?? "invalid-url",
      };
    }
    if (isLoginOrCaptchaUrl(inspected.url)) {
      return {
        status: "unchecked",
        url: null,
        finalUrl: null,
        httpStatus: null,
        verifiedAt: null,
        checked: false,
        reason: "authentication-or-captcha-destination",
      };
    }
    const robots = await this.robotsAllows(inspected.url);
    if (!robots.allowed) {
      const networkFailure = robots.reason === "network-failure";
      return {
        status: networkFailure ? "dead" : "unchecked",
        url: networkFailure ? inspected.url : null,
        finalUrl: null,
        httpStatus: null,
        verifiedAt: null,
        checked: networkFailure,
        reason: robots.reason,
      };
    }

    let head: FetchResponseLike | null = null;
    try {
      head = await this.request(inspected.url, { method: "HEAD" });
      if (head.status === 404 || head.status === 410) {
        return {
          status: "dead",
          url: inspected.url,
          finalUrl: null,
          httpStatus: head.status,
          verifiedAt: null,
          checked: true,
          reason: `http-${head.status}`,
        };
      }
      if (head.status === 401 || head.status === 403) {
        return {
          status: "unchecked",
          url: null,
          finalUrl: null,
          httpStatus: head.status,
          verifiedAt: null,
          checked: false,
          reason: "authentication-or-access-denied",
        };
      }
      if (acceptedStatus(head.status)) {
        const headResult = finalLinkResult(
          head,
          inspected.url,
          new Date(this.now()).toISOString().slice(0, 10),
        );
        if (!isSuccessful(headResult)) return headResult;
      }
    } catch {
      // Continue with the bounded GET when HEAD is unsupported or fails.
    }

    try {
      const response = await this.request(inspected.url, {
        method: "GET",
        headers: { Range: "bytes=0-2048" },
      });
      const verifiedAt = new Date(this.now()).toISOString().slice(0, 10);
      if (acceptedStatus(response.status)) {
        let body = "";
        try {
          body = await response.text();
        } catch {
          // A body-read failure does not turn a successfully ranged response into a false wall.
        }
        return finalLinkResult(response, inspected.url, verifiedAt, body);
      }
      if (response.status === 404 || response.status === 410) {
        return {
          status: "dead",
          url: inspected.url,
          finalUrl: null,
          httpStatus: response.status,
          verifiedAt: null,
          checked: true,
          reason: `http-${response.status}`,
        };
      }
      if (response.status === 401 || response.status === 403) {
        return {
          status: "unchecked",
          url: null,
          finalUrl: null,
          httpStatus: response.status,
          verifiedAt: null,
          checked: false,
          reason: "authentication-or-access-denied",
        };
      }
      return {
        status: "unchecked",
        url: null,
        finalUrl: null,
        httpStatus: response.status,
        verifiedAt: null,
        checked: false,
        reason: `http-${response.status}`,
      };
    } catch {
      return {
        status: "dead",
        url: inspected.url,
        finalUrl: null,
        httpStatus: head?.status ?? null,
        verifiedAt: null,
        checked: true,
        reason: "network-failure",
      };
    }
  }
}

export { LinkChecker as OfficialLinkClient };

export const defaultOfficialLinkClient = new LinkChecker();

function addAttempt(report: LinkReport, attempt: LinkReportAttempt): void {
  report.attempts.push(attempt);
}

function recordCheck(report: LinkReport, id: string, kind: "scheme" | "apply" | "rule", result: LinkCheckResult): void {
  if (report.attempts.some((attempt) => attempt.id === id && attempt.kind === kind && attempt.url === result.url && attempt.result === result.status)) return;
  if (result.checked) {
    report.checked += 1;
    if (result.status === "ok") report.ok += 1;
    else if (result.status === "redirected") report.redirected += 1;
    else if (result.status === "dead") report.dead += 1;
  }
  if (result.status === "homepageRejected") report.homepageRejected += 1;
  addAttempt(report, {
    id,
    kind,
    url: result.url,
    result: result.status,
    ...(result.reason ? { reason: result.reason } : {}),
  });
}

interface ResolvedLink {
  url: string | null;
  status: LinkStatus;
  httpStatus: number | null;
  finalUrl: string | null;
  verifiedAt: string | null;
  cacheRecord?: CachedVerifiedLink;
  canFetchDetails: boolean;
}

function cachedResult(record: CachedVerifiedLink, status: LinkStatus = "stale", httpStatus = record.httpStatus): ResolvedLink {
  return {
    url: record.url,
    status,
    httpStatus,
    finalUrl: record.finalUrl,
    verifiedAt: record.verifiedAt,
    cacheRecord: record,
    canFetchDetails: false,
  };
}

function staleCachedResult(report: LinkReport, record: CachedVerifiedLink, httpStatus = record.httpStatus): ResolvedLink {
  report.stale += 1;
  return cachedResult(record, "stale", httpStatus);
}

async function resolveLink(
  id: string,
  kind: "scheme" | "apply" | "rule",
  candidate: string | null | undefined,
  cached: CachedVerifiedLink | undefined,
  client: LinkChecker,
  report: LinkReport,
): Promise<ResolvedLink> {
  const cachedRecord = cached && isUsableCachedLink(cached) ? cached : undefined;
  if (cached && !cachedRecord) {
    addAttempt(report, { id, kind, url: cached.url, result: "cacheRejected", reason: "cached-url-not-an-official-deep-link" });
  }
  const inspected = inspectOfficialUrl(candidate);
  const candidateText = typeof candidate === "string" ? candidate.trim() : null;
  const emptyOrRootCandidate = candidateText !== null
    && (candidateText === "" || /^\/(?:[?#].*)?$/.test(candidateText));
  const listingCandidate = Boolean(inspected.url && isListingOrSearchUrl(inspected.url));
  if (inspected.reason === "homepage" || emptyOrRootCandidate) {
    recordCheck(report, id, kind, {
      status: "homepageRejected", url: candidateText || null, finalUrl: null,
      httpStatus: null, verifiedAt: null, checked: false,
      reason: inspected.reason === "homepage" ? "homepage-path-rejected" : "empty-or-root-path-rejected",
    });
  } else if (candidateText && !inspected.url) {
    addAttempt(report, { id, kind, url: candidateText, result: "unchecked", reason: inspected.reason ?? "invalid-url" });
  } else if (listingCandidate && inspected.url) {
    addAttempt(report, { id, kind, url: inspected.url, result: "unchecked", reason: "non-specific-listing-page" });
  }

  if (inspected.url && !listingCandidate) {
    const checked = await client.verify(inspected.url);
    recordCheck(report, id, kind, checked);
    if (isSuccessful(checked)) {
      return {
        url: inspected.url,
        status: checked.status,
        httpStatus: checked.httpStatus,
        finalUrl: checked.finalUrl,
        verifiedAt: checked.verifiedAt,
        cacheRecord: successfulCacheRecord(checked),
        canFetchDetails: true,
      };
    }
    if (cachedRecord) {
      if (cachedRecord.url !== inspected.url) {
        const cacheCheck = await client.verify(cachedRecord.url);
        recordCheck(report, id, kind, { ...cacheCheck, reason: `cached-link-after-${checked.status}` });
        const refreshed = successfulCacheRecord(cacheCheck) ?? cachedRecord;
        return {
          ...staleCachedResult(report, refreshed, cacheCheck.httpStatus ?? cachedRecord.httpStatus),
          canFetchDetails: isSuccessful(cacheCheck),
        };
      }
      return staleCachedResult(report, cachedRecord, checked.httpStatus ?? cachedRecord.httpStatus);
    }
    return {
      url: null,
      status: checked.status === "dead" ? "dead" : "unchecked",
      httpStatus: checked.httpStatus,
      finalUrl: null,
      verifiedAt: null,
      canFetchDetails: false,
    };
  }

  if (cachedRecord) {
    const cacheCheck = await client.verify(cachedRecord.url);
    recordCheck(report, id, kind, cacheCheck);
    if (isSuccessful(cacheCheck)) {
      const refreshed = successfulCacheRecord(cacheCheck);
      return {
        url: cachedRecord.url,
        status: cacheCheck.status,
        httpStatus: cacheCheck.httpStatus,
        finalUrl: cacheCheck.finalUrl,
        verifiedAt: cacheCheck.verifiedAt,
        ...(refreshed ? { cacheRecord: refreshed } : {}),
        canFetchDetails: true,
      };
    }
    return staleCachedResult(report, cachedRecord, cacheCheck.httpStatus ?? cachedRecord.httpStatus);
  }
  return { url: null, status: "unchecked", httpStatus: null, finalUrl: null, verifiedAt: null, canFetchDetails: false };
}

function uniqueStrings(values: readonly string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function onlyHomepageCandidates(values: Array<string | null | undefined>): boolean {
  const candidates = values.filter((value): value is string => typeof value === "string");
  return candidates.length > 0 && candidates.every((value) => {
    const candidate = value.trim();
    return candidate === ""
      || /^\/(?:[?#].*)?$/.test(candidate)
      || inspectOfficialUrl(candidate).reason === "homepage";
  });
}

function overallStatus(scheme: LinkStatus, apply: LinkStatus): LinkStatus {
  if (scheme === "stale" || apply === "stale") return "stale";
  if (scheme === "dead" || apply === "dead") return "dead";
  if (scheme === "redirected" || apply === "redirected") return "redirected";
  if (scheme === "ok" || apply === "ok") return "ok";
  return "unchecked";
}

function newestDate(values: Array<string | null>): string | null {
  return values.filter((value): value is string => value !== null).sort().at(-1) ?? null;
}

function splitSteps(value: string): string[] {
  if (!value || /check the official portal or relevant government office/i.test(value)) return [];
  return value.split(/\r?\n|(?<=[.!?])\s+/).map((step) => step.trim()).filter(Boolean).slice(0, 6);
}

/** Verify discoveries, extract detail-page application data, and preserve cache on failures. */
export async function enrichSchemesWithLinks(
  candidates: readonly SchemeWithDiscovery[],
  options: EnrichLinksOptions = {},
): Promise<EnrichLinksResult> {
  const client = options.linkChecker ?? options.client ?? defaultOfficialLinkClient;
  const cache = options.cache ?? emptyLinkCache();
  const nextEntries: Record<string, CachedSchemeLinks> = { ...cache.entries };
  const report = emptyLinkReport();
  const schemes: ScrapedScheme[] = [];

  for (const candidate of candidates) {
    const discovery = candidate.linkDiscovery ?? {};
    for (const url of uniqueStrings(discovery.discoveryUrls ?? [])) {
      addAttempt(report, { id: candidate.id, kind: "discovery", url, result: "attempted" });
    }
    for (const raw of uniqueStrings(discovery.rejectedCandidates ?? [])) {
      const inspected = inspectOfficialUrl(raw);
      if (inspected.reason === "homepage") {
        recordCheck(report, candidate.id, "scheme", {
          status: "homepageRejected", url: raw, finalUrl: null, httpStatus: null,
          verifiedAt: null, checked: false, reason: "homepage-path-rejected",
        });
      } else if (!inspected.url) {
        addAttempt(report, { id: candidate.id, kind: "discovery", url: raw, result: "rejected", reason: inspected.reason ?? "invalid-url" });
      }
    }

    const old = cache.entries[candidate.id];
    const oldScheme = old?.scheme && isUsableCachedLink(old.scheme) ? old.scheme : undefined;
    const oldApply = old?.apply && isUsableCachedLink(old.apply) ? old.apply : undefined;
    const schemeResolved = await resolveLink(candidate.id, "scheme", discovery.schemeUrl ?? null, oldScheme, client, report);
    let pageDetails: SchemePageDetails | null = null;
    if (schemeResolved.url && schemeResolved.canFetchDetails) {
      const page = await client.fetchPage(schemeResolved.finalUrl ?? schemeResolved.url);
      if (page) {
        pageDetails = extractSchemePageDetails(page.body, page.finalUrl);
        if (pageDetails.schemeUrl && pageDetails.schemeUrl !== schemeResolved.url) {
          const canonical = await client.verify(pageDetails.schemeUrl);
          recordCheck(report, candidate.id, "scheme", canonical);
          if (isSuccessful(canonical)) {
            schemeResolved.url = pageDetails.schemeUrl;
            schemeResolved.status = canonical.status;
            schemeResolved.httpStatus = canonical.httpStatus;
            schemeResolved.finalUrl = canonical.finalUrl;
            schemeResolved.verifiedAt = canonical.verifiedAt;
            schemeResolved.cacheRecord = successfulCacheRecord(canonical);
          }
        }
      }
    }

    const applyCandidate = pageDetails?.applyUrl ?? discovery.applyUrl ?? null;
    const applyResolved = await resolveLink(candidate.id, "apply", applyCandidate, oldApply, client, report);
    const schemeUrl = schemeResolved.url;
    const applyUrl = applyResolved.url;
    const documents = uniqueStrings([...candidate.documents, ...(pageDetails?.documents ?? []), ...(old?.documents ?? [])]);
    const applySteps = (pageDetails?.applySteps.length ? pageDetails.applySteps : old?.applySteps?.length ? old.applySteps : splitSteps(candidate.howToApply)).slice(0, 6);
    const applyMode: ApplyMode = pageDetails?.applyMode && pageDetails.applyMode !== "unknown"
      ? pageDetails.applyMode
      : applyUrl
        ? "online"
        : old?.applyMode ?? "unknown";
    const helpline = pageDetails?.helpline ?? old?.helpline ?? null;
    const prefillSchema = pageDetails?.prefillSchema ?? old?.prefillSchema;

    if (!schemeUrl) {
      report.missing += 1;
      addAttempt(report, { id: candidate.id, kind: "discovery", url: null, result: "missing", reason: "no-scheme-detail-link" });
    }
    const rejectedHomepage = report.attempts.some((attempt) => attempt.id === candidate.id && attempt.result === "homepageRejected");
    const homepageOnlyDiscovery = onlyHomepageCandidates([
      discovery.schemeUrl,
      discovery.applyUrl,
      pageDetails?.applyUrl,
      ...(discovery.rejectedCandidates ?? []),
    ]);
    if (!schemeUrl && !applyUrl && rejectedHomepage && homepageOnlyDiscovery) report.homepageOnly += 1;

    const linkCheckedAt = newestDate([schemeResolved.verifiedAt, applyResolved.verifiedAt]);
    const primary = applyResolved.status !== "unchecked"
      ? applyResolved
      : schemeResolved.status !== "unchecked"
        ? schemeResolved
        : null;
    const output: ScrapedScheme = {
      ...candidate,
      officialUrl: applyUrl ?? schemeUrl,
      schemeUrl,
      applyUrl,
      applyMode,
      applySteps,
      documents,
      helpline,
      linkCheckedAt,
      httpStatus: primary?.httpStatus ?? null,
      finalUrl: primary?.finalUrl ?? null,
      linkStatus: overallStatus(schemeResolved.status, applyResolved.status),
      schemeHttpStatus: schemeResolved.httpStatus,
      schemeFinalUrl: schemeResolved.finalUrl,
      schemeLinkStatus: schemeResolved.status,
      applyHttpStatus: applyResolved.httpStatus,
      applyFinalUrl: applyResolved.finalUrl,
      applyLinkStatus: applyResolved.status,
      ...(prefillSchema ? { prefillSchema } : {}),
    };
    delete (output as SchemeWithDiscovery).linkDiscovery;
    schemes.push(output);

    const next: CachedSchemeLinks = {
      scheme: schemeResolved.cacheRecord ?? oldScheme,
      apply: applyResolved.cacheRecord ?? oldApply,
      source: old?.source && isUsableCachedLink(old.source) ? old.source : undefined,
      applyMode,
      documents,
      applySteps,
      helpline,
      ...(prefillSchema ? { prefillSchema } : {}),
    };
    if (next.scheme || next.apply || next.source) nextEntries[candidate.id] = next;
  }
  return { schemes, cache: { schemaVersion: 1, entries: nextEntries }, report };
}

/** Verify government-rule source pages and retain the last good source on failures. */
export async function enrichGovtRulesWithLinks(
  rules: readonly GovtRule[],
  options: EnrichLinksOptions = {},
): Promise<EnrichRulesResult> {
  const client = options.linkChecker ?? options.client ?? defaultOfficialLinkClient;
  const cache = options.cache ?? emptyLinkCache();
  const nextEntries: Record<string, CachedSchemeLinks> = { ...cache.entries };
  const report = emptyLinkReport();
  const output: ScrapedGovtRule[] = [];

  for (const rule of rules) {
    const cacheKey = `rule:${rule.id}`;
    addAttempt(report, { id: rule.id, kind: "discovery", url: rule.sourceUrl, result: "source-link-discovery" });
    const old = cache.entries[cacheKey];
    const oldSource = old?.source && isUsableCachedLink(old.source) ? old.source : undefined;
    const resolved = await resolveLink(rule.id, "rule", rule.sourceUrl, oldSource, client, report);
    if (!resolved.url) {
      report.missing += 1;
      addAttempt(report, { id: rule.id, kind: "discovery", url: null, result: "missing", reason: "no-rule-detail-link" });
    }
    if (!resolved.url && onlyHomepageCandidates([rule.sourceUrl])) report.homepageOnly += 1;
    output.push({
      ...rule,
      sourceUrl: resolved.url,
      verifiedAt: resolved.verifiedAt,
      httpStatus: resolved.httpStatus,
      finalUrl: resolved.finalUrl,
      linkStatus: resolved.status,
    });
    const next: CachedSchemeLinks = {
      scheme: old?.scheme,
      apply: old?.apply,
      source: resolved.cacheRecord ?? oldSource,
      applyMode: old?.applyMode ?? "unknown",
      documents: old?.documents ?? [],
      applySteps: old?.applySteps ?? [],
      helpline: old?.helpline ?? null,
      ...(old?.prefillSchema ? { prefillSchema: old.prefillSchema } : {}),
    };
    if (next.scheme || next.apply || next.source) nextEntries[cacheKey] = next;
  }
  return { rules: output, cache: { schemaVersion: 1, entries: nextEntries }, report };
}
