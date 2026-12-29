import { normalizeStateCode, stateLabel } from '../data/catalog';
import { missingEligibilityChecks } from '../../../shared/eligibilityConditions';
import { matchesQuery, normalizeText } from './schemeText';
import type {
  EligibilityInput,
  EligibilityResult,
  Gender,
  GovtRule,
  Scheme,
  StateFilter,
  TargetGroup,
  TargetGroupFilter,
} from '../types';

const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');

/**
 * Optional API base URL (e.g. `VITE_API_BASE=https://x.workers.dev` or `/api`).
 * When left unset the app is treated as a static deployment (GitHub Pages) with no
 * backing API, so it loads everything from the bundled static data and never fires
 * doomed `/api/*` requests that would 404 in the console.
 */
const API_BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '');

/** True only when an API base URL is configured at build time. */
export const HAS_API = API_BASE.length > 0;

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

const TARGET_GROUP_LABELS: Record<TargetGroup, string> = {
  farmers: 'farmer families',
  families: 'families',
  students: 'students',
  women: 'women',
  seniors: 'senior citizens',
};

const staticCache: Partial<Record<'schemes' | 'rules', Promise<unknown[]>>> = {};

/**
 * Plain-language failure the wizard can show. Technical detail (status codes, URL names) is
 * logged for developers and never rendered to a farmer on a phone.
 */
export const CHECK_UNAVAILABLE_MESSAGE =
  'We could not load the scheme list. Check your internet connection and try again.';

/** Runs the local snapshot check, turning any data-loading failure into the friendly error. */
async function checkAgainstSnapshot(input: EligibilityInput): Promise<EligibilityResult> {
  let snapshot: unknown[];
  try {
    snapshot = await loadStatic('schemes');
  } catch (error) {
    console.warn('Scheme list unavailable, cannot run the eligibility check locally.', error);
    throw new Error(CHECK_UNAVAILABLE_MESSAGE);
  }
  return evaluateEligibilityLocally(snapshot.map(normalizeScheme), input);
}

/** Warm the bundled catalogue while the user reads the landing page. */
export function warmEligibilitySnapshot(): void {
  void loadStatic('schemes').catch(() => undefined);
}

/** Fast local first paint; the live API response can refine the same result afterwards. */
export function checkEligibilityLocally(input: EligibilityInput): Promise<EligibilityResult> {
  return checkAgainstSnapshot(input);
}

function loadStatic(name: 'schemes' | 'rules'): Promise<unknown[]> {
  if (!staticCache[name]) {
    staticCache[name] = fetch(`${BASE}/data/${name}.json`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Static dataset unavailable (${response.status})`);
        return response.json() as Promise<unknown>;
      })
      .then((payload) => (Array.isArray(payload) ? payload : []))
      .catch((error: unknown) => {
        delete staticCache[name];
        throw error;
      });
  }
  return staticCache[name] as Promise<unknown[]>;
}

function formatIndianNumber(value: number): string {
  const digits = String(Math.trunc(Math.abs(value)));
  if (digits.length <= 3) return digits;
  const lastThree = digits.slice(-3);
  let rest = digits.slice(0, -3);
  const groups: string[] = [];
  while (rest.length > 2) {
    groups.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  groups.unshift(rest);
  return `${groups.join(',')},${lastThree}`;
}

/** Client-side mirror of the Worker's evaluateEligibility, used when the API is unreachable. */
function evaluateEligibilityLocally(schemes: Scheme[], input: EligibilityInput): EligibilityResult {
  const eligible: Scheme[] = [];
  const ineligible: EligibilityResult['ineligible'] = [];

  for (const scheme of schemes) {
    const reasons: string[] = [];
    if (scheme.stateCode !== 'national' && scheme.stateCode !== input.stateCode) {
      reasons.push(`Only available in ${stateLabel(scheme.stateCode)}`);
    }
    if (input.targetGroup !== undefined && scheme.targetGroup !== input.targetGroup) {
      reasons.push(`For ${TARGET_GROUP_LABELS[scheme.targetGroup]} only`);
    }
    if (input.age !== undefined && scheme.minAge !== null && input.age < scheme.minAge) {
      reasons.push(`Age must be ${scheme.minAge} years or above`);
    }
    if (input.age !== undefined && scheme.maxAge !== null && input.age > scheme.maxAge) {
      reasons.push(`Age must be ${scheme.maxAge} years or below`);
    }
    if (
      input.annualIncomeInr !== undefined
      && scheme.maxAnnualIncomeInr !== null
      && input.annualIncomeInr > scheme.maxAnnualIncomeInr
    ) {
      reasons.push(`Annual family income must be up to ₹${formatIndianNumber(scheme.maxAnnualIncomeInr)}`);
    }
    if (scheme.requiresFarmer && input.occupation !== undefined && input.occupation !== 'farmer') {
      reasons.push('Only for farmer families');
    }
    if (scheme.requiresGraduate && input.occupation === 'student') {
      reasons.push('For graduates or diploma holders who have completed their course');
    }
    if (scheme.gender !== null && input.gender !== undefined && scheme.gender !== input.gender) {
      reasons.push(`Only for ${scheme.gender} applicants`);
    }
    for (const check of missingEligibilityChecks(scheme, input.conditions, input.age)) {
      reasons.push(`Must confirm: ${check.replaceAll('-', ' ')}`);
    }

    if (reasons.length === 0) eligible.push(scheme);
    else ineligible.push({ scheme, reasons });
  }

  return { eligible, ineligible };
}

export interface FeedQuery {
  state: StateFilter;
  targetGroup: TargetGroupFilter;
  search: string;
}

export async function fetchCollection<T>(
  endpoint: '/api/schemes' | '/api/rules',
  listKeys: string[],
  normalize: (value: unknown, index: number) => T,
  query: FeedQuery,
  signal: AbortSignal,
): Promise<T[]> {
  const params = new URLSearchParams();
  if (query.state !== 'all') params.set('state', query.state);
  if (endpoint === '/api/schemes' && query.targetGroup !== 'all') {
    params.set('group', query.targetGroup);
  }
  if (query.search.trim()) params.set('q', query.search.trim());
  const suffix = params.size ? `?${params.toString()}` : '';
  let records: unknown[] | null = null;

  if (HAS_API) {
    try {
      const response = await fetch(apiUrl(endpoint) + suffix, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      });
      if (response.ok) {
        const payload: unknown = await response.json();
        records = findRecords(payload, listKeys);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
    }
  }

  if (records === null) {
    // Static deployment (e.g. GitHub Pages) has no API: read the bundled snapshot
    // and apply the same filters in the browser.
    const snapshot = await loadStatic(endpoint === '/api/schemes' ? 'schemes' : 'rules');
    const items = snapshot.map(normalize);
    if (endpoint === '/api/schemes') {
      return filterSchemes(
        items as unknown as Scheme[],
        query.state,
        query.targetGroup,
        query.search,
      ) as unknown as T[];
    }
    return filterRules(
      items as unknown as GovtRule[],
      query.state,
      query.targetGroup,
      query.search,
    ) as unknown as T[];
  }

  return records.map(normalize);
}

export async function postEligibility(
  input: EligibilityInput,
  signal?: AbortSignal,
): Promise<EligibilityResult> {
  if (!HAS_API) {
    // No backing API (static hosting): evaluate the bundled snapshot locally and
    // skip the doomed POST /api/eligibility request entirely.
    return checkAgainstSnapshot(input);
  }

  let response: Response;
  try {
    response = await fetch(apiUrl('/api/eligibility'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    return checkAgainstSnapshot(input);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !isEligibilityPayload(payload)) {
    // No API available (static hosting) — evaluate the bundled snapshot locally.
    return checkAgainstSnapshot(input);
  }

  return {
    eligible: payload.eligible.map(normalizeScheme),
    ineligible: payload.ineligible.map((entry, index) => {
      const record = unwrapRecord(entry);
      const reasons = Array.isArray(record.reasons)
        ? record.reasons.filter((reason): reason is string => typeof reason === 'string')
        : [];
      return {
        scheme: normalizeScheme(record.scheme, index),
        reasons,
      };
    }),
  };
}

export function normalizeScheme(value: unknown, index = 0): Scheme {
  const record = unwrapRecord(value);
  const stateCode = normalizeStateCode(canonicalOrFallbackString(record, 'stateCode', ['state_code', 'state'])) ?? 'national';
  const targetGroup = normalizeTargetGroup(canonicalOrFallbackString(record, 'targetGroup', ['target_group', 'audience'])) ?? 'families';
  const officialUrlValue = record.officialUrl;
  const genderValue = record.gender;

  return {
    id: canonicalOrFallbackString(record, 'id', ['schemeId', 'scheme_id', 'slug']) || `scheme-${index + 1}`,
    name: canonicalOrFallbackString(record, 'name', ['title', 'schemeName', 'scheme_name']) || 'Government scheme',
    nameHi: recordString(record, ['nameHi', 'name_hi', 'nameHindi']) || null,
    description: canonicalOrFallbackString(record, 'description', ['summary', 'details', 'shortDescription']) || 'Review the official scheme guidance for details and eligibility requirements.',
    descriptionHi: recordString(record, ['descriptionHi', 'description_hi']) || null,
    stateCode,
    targetGroup,
    benefit: canonicalOrFallbackString(record, 'benefit', ['benefitType', 'benefit_type', 'amount', 'assistance']) || 'See official scheme guidance',
    benefitHi: recordString(record, ['benefitHi', 'benefit_hi']) || null,
    eligibility: stringArray(record.eligibility ?? record.eligibilityCriteria ?? record.eligibility_criteria),
    eligibilityHi: stringArray(record.eligibilityHi ?? record.eligibility_hi),
    documents: stringArray(record.documents ?? record.requiredDocuments ?? record.required_documents),
    documentsHi: stringArray(record.documentsHi ?? record.documents_hi),
    howToApply: canonicalOrFallbackString(record, 'howToApply', ['how_to_apply', 'applicationProcess', 'application_process']) || 'See official portal',
    howToApplyHi: recordString(record, ['howToApplyHi', 'how_to_apply_hi']) || null,
    applyStepsHi: stringArray(record.applyStepsHi ?? record.apply_steps_hi),
    requiresGraduate: typeof record.requiresGraduate === 'boolean'
      ? record.requiresGraduate
      : record.requires_graduate === true || record.requires_graduate === 1,
    officialUrl: typeof officialUrlValue === 'string'
      ? officialUrlValue
      : officialUrlValue === null
        ? null
        : recordString(record, ['official_url', 'url', 'link']) || null,
    minAge: nullableNumber(record, 'minAge', ['min_age']),
    maxAge: nullableNumber(record, 'maxAge', ['max_age']),
    maxAnnualIncomeInr: nullableNumber(record, 'maxAnnualIncomeInr', ['max_annual_income_inr']),
    requiresFarmer: typeof record.requiresFarmer === 'boolean'
      ? record.requiresFarmer
      : record.requires_farmer === true || record.requires_farmer === 1,
    gender: normalizeGender(genderValue ?? record.gender_code),
    createdAt: canonicalOrFallbackString(record, 'createdAt', ['created_at']) || '2026-01-01T00:00:00.000Z',
    updatedAt: canonicalOrFallbackString(record, 'updatedAt', ['updated_at']) || '2026-01-01T00:00:00.000Z',
  };
}

export function normalizeRule(value: unknown, index = 0): GovtRule {
  const record = unwrapRecord(value);
  const stateCode = normalizeStateCode(canonicalOrFallbackString(record, 'stateCode', ['state_code', 'state'])) ?? 'national';
  const effectiveDateValue = record.effectiveDate;
  const sourceUrlValue = record.sourceUrl;

  return {
    id: canonicalOrFallbackString(record, 'id', ['ruleId', 'rule_id', 'slug']) || `rule-${index + 1}`,
    title: canonicalOrFallbackString(record, 'title', ['name', 'ruleName', 'rule_name']) || 'Government update',
    summary: canonicalOrFallbackString(record, 'summary', ['description', 'content']) || 'Review the issuing department’s notice for the complete guidance.',
    details: canonicalOrFallbackString(record, 'details', ['description', 'content']) || 'Review the issuing department’s notice for the complete guidance.',
    stateCode,
    category: canonicalOrFallbackString(record, 'category', ['topic', 'type']) || 'Government update',
    effectiveDate: typeof effectiveDateValue === 'string'
      ? effectiveDateValue
      : effectiveDateValue === null
        ? null
        : recordString(record, ['effective_date', 'date']) || null,
    sourceUrl: typeof sourceUrlValue === 'string'
      ? sourceUrlValue
      : sourceUrlValue === null
        ? null
        : recordString(record, ['source_url', 'url', 'link']) || null,
    createdAt: canonicalOrFallbackString(record, 'createdAt', ['created_at']) || '2026-01-01T00:00:00.000Z',
    updatedAt: canonicalOrFallbackString(record, 'updatedAt', ['updated_at']) || '2026-01-01T00:00:00.000Z',
  };
}

export function filterSchemes(
  items: Scheme[],
  state: StateFilter,
  targetGroup: TargetGroupFilter,
  search: string,
): Scheme[] {
  return items.filter((item) => {
    const stateMatches = state === 'all' || item.stateCode === state;
    const groupMatches = targetGroup === 'all' || item.targetGroup === targetGroup;
    const searchMatches = matchesQuery(normalizeText([
      item.nameHi,
      item.name,
      item.description,
      item.benefit,
      item.stateCode,
      item.targetGroup,
      ...item.eligibility,
      ...item.documents,
      item.howToApply,
    ].filter(Boolean).join(' ')), search);
    return stateMatches && groupMatches && searchMatches;
  });
}

export function filterRules(
  items: GovtRule[],
  state: StateFilter,
  targetGroup: TargetGroupFilter,
  search: string,
): GovtRule[] {
  return items.filter((item) => {
    const stateMatches = state === 'all' || item.stateCode === state;
    const groupMatches = targetGroup === 'all' || isRuleGroupMatch(item, targetGroup);
    const searchMatches = matchesQuery(normalizeText([
      item.title,
      item.summary,
      item.details,
      item.category,
      item.stateCode,
    ].join(' ')), search);
    return stateMatches && groupMatches && searchMatches;
  });
}

export function getStateDisplay(value: string): string {
  return stateLabel(value);
}

function isRuleGroupMatch(rule: GovtRule, selected: TargetGroup): boolean {
  const haystack = normalizeText(`${rule.title} ${rule.summary} ${rule.details} ${rule.category}`);
  const groupKeywords: Record<TargetGroup, string[]> = {
    farmers: ['farmer', 'farmers', 'agriculture', 'crop', 'kisan'],
    families: ['family', 'families', 'household', 'benefit', 'social'],
    students: ['student', 'students', 'scholarship', 'education', 'school'],
    women: ['woman', 'women', 'girl', 'female', 'ladli', 'bahin'],
    seniors: ['senior', 'pension', 'elderly', 'retired', 'older'],
  };
  return groupKeywords[selected].some((keyword) => haystack.includes(normalizeText(keyword)));
}

function findRecords(payload: unknown, listKeys: string[]): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return [];

  for (const key of listKeys) {
    const value = payload[key];
    if (Array.isArray(value)) return value;
    if (isRecord(value)) {
      const nested = findRecords(value, listKeys);
      if (nested.length || Object.keys(value).length === 0) return nested;
    }
  }
  for (const key of ['items', 'results', 'data']) {
    const value = payload[key];
    if (Array.isArray(value)) return value;
    if (isRecord(value)) {
      const nested = findRecords(value, listKeys);
      if (nested.length) return nested;
    }
  }
  return [];
}

function unwrapRecord(value: unknown): Record<string, unknown> {
  if (isRecord(value)) {
    if (isRecord(value.scheme)) return { ...value.scheme, ...value };
    if (isRecord(value.rule)) return { ...value.rule, ...value };
    return value;
  }
  return {};
}

function canonicalOrFallbackString(record: Record<string, unknown>, key: string, fallbackKeys: string[]): string {
  const canonical = record[key];
  if (typeof canonical === 'string' && canonical.trim()) return canonical.trim();
  return recordString(record, fallbackKeys);
}

function recordString(record: unknown, keys: string[]): string {
  if (!isRecord(record)) return '';
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number') return String(value);
  }
  return '';
}

function stringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  if (typeof value === 'string' && value.trim()) return value.split(/[;,|]/).map((item) => item.trim()).filter(Boolean);
  return [];
}

function nullableNumber(record: Record<string, unknown>, key: string, fallbackKeys: string[]): number | null {
  const canonical = record[key];
  if (canonical === null) return null;
  if (typeof canonical === 'number' && Number.isFinite(canonical)) return canonical;
  for (const fallbackKey of fallbackKeys) {
    const fallback = record[fallbackKey];
    if (fallback === null) return null;
    if (typeof fallback === 'number' && Number.isFinite(fallback)) return fallback;
  }
  return null;
}

function normalizeTargetGroup(value: string): TargetGroup | undefined {
  const validGroups: TargetGroup[] = ['farmers', 'families', 'students', 'women', 'seniors'];
  return validGroups.find((group) => group === value);
}

function normalizeGender(value: unknown): Gender | null {
  return value === 'male' || value === 'female' || value === 'other' ? value : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEligibilityPayload(
  value: unknown,
): value is { eligible: unknown[]; ineligible: unknown[] } {
  return isRecord(value)
    && Array.isArray(value.eligible)
    && Array.isArray(value.ineligible)
    && value.success !== false;
}
