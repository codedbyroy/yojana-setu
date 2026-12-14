import { normalizeStateCode, stateLabel } from '../data/catalog';
import type {
  EligibilityInput,
  EligibilityResult,
  Gender,
  GovtRule,
  ProfileField,
  Scheme,
  SchemeApplicationStatus,
  SchemeLinkStatus,
  StateFilter,
  TargetGroup,
  TargetGroupFilter,
} from '../types';

const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');

const TARGET_GROUP_LABELS: Record<TargetGroup, string> = {
  farmers: 'farmer families',
  families: 'families',
  students: 'students',
  women: 'women',
  seniors: 'senior citizens',
};

const staticCache: Partial<Record<'schemes' | 'rules', Promise<unknown[]>>> = {};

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
    if (scheme.gender !== null && input.gender !== undefined && scheme.gender !== input.gender) {
      reasons.push(`Only for ${scheme.gender} applicants`);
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
  try {
    const response = await fetch(`${endpoint}${suffix}`, {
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

/** Match answers against the bundled snapshot only. Personal answers never leave this device. */
export async function checkEligibilityLocally(
  input: EligibilityInput,
  signal?: AbortSignal,
): Promise<EligibilityResult> {
  if (signal?.aborted) throw new DOMException('The request was aborted', 'AbortError');
  const snapshot = await loadStatic('schemes');
  if (signal?.aborted) throw new DOMException('The request was aborted', 'AbortError');
  return evaluateEligibilityLocally(snapshot.map(normalizeScheme), input);
}

export function normalizeScheme(value: unknown, index = 0): Scheme {
  const record = unwrapRecord(value);
  const stateCode = normalizeStateCode(canonicalOrFallbackString(record, 'stateCode', ['state_code', 'state'])) ?? 'national';
  const targetGroup = normalizeTargetGroup(canonicalOrFallbackString(record, 'targetGroup', ['target_group', 'audience'])) ?? 'families';
  const officialUrlValue = record.officialUrl;
  const officialUrl = officialUrlValue === null
    ? null
    : safeHttpsUrl(typeof officialUrlValue === 'string' ? officialUrlValue : recordString(record, ['official_url', 'url', 'link']));
  const nullableStringValue = (candidate: unknown) =>
    typeof candidate === 'string' && candidate.trim() ? candidate.trim() : null;
  const parseArrayField = (candidate: unknown): unknown[] => {
    if (Array.isArray(candidate)) return candidate;
    if (typeof candidate !== 'string') return [];
    try {
      const parsed: unknown = JSON.parse(candidate);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  const rawSchemeUrl = record.schemeUrl !== undefined ? record.schemeUrl : record.scheme_url;
  const schemeUrl = rawSchemeUrl === null
    ? null
    : safeHttpsUrl(nullableStringValue(rawSchemeUrl) ?? officialUrl ?? '');
  const rawApplyUrl = record.applyUrl !== undefined ? record.applyUrl : record.apply_url;
  const applyUrl = rawApplyUrl === null
    ? null
    : safeHttpsUrl(nullableStringValue(rawApplyUrl) ?? '');
  const rawApplyMode = nullableStringValue(record.applyMode ?? record.apply_mode);
  const applyMode = rawApplyMode === 'online' || rawApplyMode === 'csc' || rawApplyMode === 'offline' || rawApplyMode === 'unknown'
    ? rawApplyMode
    : 'unknown';
  const applicationsOpen = record.applicationsOpen ?? record.applications_open;
  const applicationStatus = typeof applicationsOpen === 'boolean'
    ? applicationsOpen ? 'open' : 'closed'
    : normalizeApplicationStatus(record.applicationStatus ?? record.application_status);
  const rawLinkStatus = nullableStringValue(record.linkStatus ?? record.link_status);
  const normalizedLinkStatus = normalizeLinkStatus(rawLinkStatus);
  const linkStatus: Exclude<SchemeLinkStatus, 'current'> = rawLinkStatus === 'ok' || rawLinkStatus === 'redirected' || rawLinkStatus === 'unchecked'
    ? rawLinkStatus
    : rawLinkStatus === 'stale' || rawLinkStatus === 'dead'
      ? rawLinkStatus
      : normalizedLinkStatus === 'current'
        ? 'ok'
        : 'unchecked';
  const rawApplySteps = parseArrayField(record.applySteps ?? record.apply_steps);
  const applySteps = rawApplySteps
    .filter((step): step is string => typeof step === 'string' && Boolean(step.trim()))
    .map((step) => step.trim())
    .slice(0, 6);
  const rawPrefillSchema = parseArrayField(record.prefillSchema ?? record.prefill_schema);
  const prefillSchema = normalizePrefillSchema(rawPrefillSchema.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const param = nullableStringValue(entry.param) ?? nullableStringValue(entry.parameter);
    return param ? [{ field: entry.field, parameter: param }] : [];
  }))?.map((entry) => ({ field: entry.field, param: entry.parameter, parameter: entry.parameter })) ?? [];
  const genderValue = record.gender;
  const howToApply = canonicalOrFallbackString(record, 'howToApply', ['how_to_apply', 'applicationProcess', 'application_process']) || 'See official portal';

  return {
    id: canonicalOrFallbackString(record, 'id', ['schemeId', 'scheme_id', 'slug']) || `scheme-${index + 1}`,
    name: canonicalOrFallbackString(record, 'name', ['title', 'schemeName', 'scheme_name']) || 'Government scheme',
    description: canonicalOrFallbackString(record, 'description', ['summary', 'details', 'shortDescription']) || 'Review the official scheme guidance for details and eligibility requirements.',
    stateCode,
    targetGroup,
    benefit: canonicalOrFallbackString(record, 'benefit', ['benefitType', 'benefit_type', 'amount', 'assistance']) || 'See official scheme guidance',
    eligibility: stringArray(record.eligibility ?? record.eligibilityCriteria ?? record.eligibility_criteria),
    documents: stringArray(record.documents ?? record.requiredDocuments ?? record.required_documents),
    howToApply,
    applyUrl,
    schemeUrl,
    applyMode,
    applicationStatus,
    linkStatus,
    departmentPath: nullableString(record.departmentPath ?? record.department_path),
    helpline: normalizeHelpline(record.helpline ?? record.helplineNumber ?? record.helpline_number),
    applySteps: applySteps.length > 0 ? applySteps : [howToApply],
    prefillSchema,
    linkCheckedAt: nullableString(record.linkCheckedAt ?? record.link_checked_at),
    officialUrl: applyUrl ?? schemeUrl,
    minAge: nullableNumber(record, 'minAge', ['min_age']),
    maxAge: nullableNumber(record, 'maxAge', ['max_age']),
    minAnnualIncomeInr: nullableNumber(record, 'minAnnualIncomeInr', ['min_annual_income_inr', 'minIncomeInr', 'min_income_inr']),
    maxAnnualIncomeInr: nullableNumber(record, 'maxAnnualIncomeInr', ['max_annual_income_inr']),
    applicationDeadline: recordString(record, [
      'applicationDeadline', 'application_deadline', 'applyBy', 'apply_by', 'deadline', 'deadlineDate', 'deadline_date',
    ]) || null,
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
    deadline: recordString(record, [
      'deadline', 'applicationDeadline', 'application_deadline', 'applyBy', 'apply_by', 'dueDate', 'due_date',
    ]) || null,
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
  const needle = normalizeText(search);
  return items.filter((item) => {
    const stateMatches = state === 'all' || item.stateCode === state;
    const groupMatches = targetGroup === 'all' || item.targetGroup === targetGroup;
    const searchMatches = !needle || normalizeText([
      item.name,
      item.description,
      item.benefit,
      item.stateCode,
      item.targetGroup,
      ...item.eligibility,
      ...item.documents,
      item.howToApply,
    ].filter(Boolean).join(' ')).includes(needle);
    return stateMatches && groupMatches && searchMatches;
  });
}

export function filterRules(
  items: GovtRule[],
  state: StateFilter,
  targetGroup: TargetGroupFilter,
  search: string,
): GovtRule[] {
  const needle = normalizeText(search);
  return items.filter((item) => {
    const stateMatches = state === 'all' || item.stateCode === state;
    const groupMatches = targetGroup === 'all' || isRuleGroupMatch(item, targetGroup);
    const searchMatches = !needle || normalizeText([
      item.title,
      item.summary,
      item.details,
      item.category,
      item.stateCode,
    ].join(' ')).includes(needle);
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

function safeHttpsUrl(value: string): string | null {
  if (!value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function nullableString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function normalizeHelpline(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const number = value.trim().replace(/[^+\d]/g, '');
  return /^\+?\d{3,15}$/.test(number) ? number : null;
}

function normalizeLinkStatus(value: unknown): SchemeLinkStatus | undefined {
  return value === 'current' || value === 'stale' || value === 'dead' ? value : undefined;
}

function normalizeApplicationStatus(value: unknown): SchemeApplicationStatus {
  if (typeof value !== 'string') return 'unknown';
  const normalized = value.trim().toLocaleLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  if (['open', 'applications open', 'application open', 'accepting applications'].includes(normalized)) return 'open';
  if (['closed', 'applications closed', 'application closed', 'not accepting applications'].includes(normalized)) return 'closed';
  return 'unknown';
}

function normalizePrefillSchema(value: unknown): Scheme['prefillSchema'] {
  if (!Array.isArray(value)) return undefined;
  const fields: ProfileField[] = ['stateCode', 'age', 'annualIncomeInr', 'occupation', 'gender'];
  const schema: NonNullable<Scheme['prefillSchema']> = [];
  for (const item of value) {
    if (!isRecord(item) || typeof item.parameter !== 'string') continue;
    const parameter = item.parameter.trim();
    if (!/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(parameter)) continue;
    if (!fields.includes(item.field as ProfileField)) continue;
    if (schema.some((entry) => entry.parameter === parameter)) continue;
    schema.push({ parameter, field: item.field as ProfileField });
  }
  return schema;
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

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
