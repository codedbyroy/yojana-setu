import { normalizeStateCode, stateLabel } from '../data/catalog';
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
  const response = await fetch(`${endpoint}${suffix}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  const payload: unknown = await response.json();
  return findRecords(payload, listKeys).map(normalize);
}

export async function postEligibility(
  input: EligibilityInput,
  signal?: AbortSignal,
): Promise<EligibilityResult> {
  let response: Response;
  try {
    response = await fetch('/api/eligibility', {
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
    throw new Error('The eligibility service is temporarily unavailable. Please try again later.');
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = recordString(payload, ['message', 'error']);
    throw new Error(message || 'The eligibility service could not complete this request.');
  }
  if (isRecord(payload) && payload.success === false) {
    throw new Error(recordString(payload, ['message', 'error']) || 'The eligibility service could not complete this request.');
  }
  if (
    !isRecord(payload)
    || !Array.isArray(payload.eligible)
    || !Array.isArray(payload.ineligible)
  ) {
    throw new Error('The eligibility service returned an unreadable response. Please try again later.');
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
    description: canonicalOrFallbackString(record, 'description', ['summary', 'details', 'shortDescription']) || 'Review the official scheme guidance for details and eligibility requirements.',
    stateCode,
    targetGroup,
    benefit: canonicalOrFallbackString(record, 'benefit', ['benefitType', 'benefit_type', 'amount', 'assistance']) || 'See official scheme guidance',
    eligibility: stringArray(record.eligibility ?? record.eligibilityCriteria ?? record.eligibility_criteria),
    documents: stringArray(record.documents ?? record.requiredDocuments ?? record.required_documents),
    howToApply: canonicalOrFallbackString(record, 'howToApply', ['how_to_apply', 'applicationProcess', 'application_process']) || 'See official portal',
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
