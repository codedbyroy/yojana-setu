import { useEffect, useState } from 'react';
import { normalizeStateCode, STATES } from '../data/catalog';
import { normalizeScheme } from '../lib/api';
import type { Scheme, StateId } from '../types';

export type StateSchemeCounts = Record<StateId, number>;

interface StateSchemeCountResult {
  counts: StateSchemeCounts;
  available: boolean;
}

let stateCountsRequest: Promise<StateSchemeCountResult> | null = null;

export function useStateSchemeCounts() {
  const [stateCounts, setStateCounts] = useState<StateSchemeCounts>(emptyStateCounts);
  const [stateCountsReady, setStateCountsReady] = useState(false);
  const [stateCountsAvailable, setStateCountsAvailable] = useState(false);

  useEffect(() => {
    let active = true;
    void loadStateCounts().then((result) => {
      if (!active) return;
      setStateCounts(result.counts);
      setStateCountsAvailable(result.available);
      setStateCountsReady(true);
    });
    return () => { active = false; };
  }, []);

  return { stateCounts, stateCountsReady, stateCountsAvailable };
}

function loadStateCounts(): Promise<StateSchemeCountResult> {
  stateCountsRequest ??= fetchStateCounts();
  return stateCountsRequest;
}

async function fetchStateCounts(): Promise<StateSchemeCountResult> {
  try {
    const response = await fetch('/api/states', { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`State counts unavailable (${response.status})`);
    const counts = parseStateCounts(await response.json());
    if (!counts) throw new Error('The state-count response was not recognized');
    return { counts, available: true };
  } catch {
    stateCountsRequest = null;
    return fetchCatalogStateCounts();
  }
}

async function fetchCatalogStateCounts(): Promise<StateSchemeCountResult> {
  try {
    const base = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');
    const response = await fetch(`${base}/data/schemes.json`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Static scheme catalog unavailable (${response.status})`);
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) throw new Error('The static scheme catalog is not a list');
    return { counts: countStateSchemes(payload.map((scheme, index) => normalizeScheme(scheme, index))), available: true };
  } catch {
    return { counts: emptyStateCounts(), available: false };
  }
}

function emptyStateCounts(): StateSchemeCounts {
  return Object.fromEntries(STATES.map(({ id }) => [id, 0])) as StateSchemeCounts;
}

function countStateSchemes(schemes: Scheme[]): StateSchemeCounts {
  const counts = emptyStateCounts();
  for (const scheme of schemes) {
    if (scheme.stateCode !== 'national') counts[scheme.stateCode] += 1;
  }
  return counts;
}

function parseStateCounts(payload: unknown): StateSchemeCounts | null {
  const rows = getStateCountRows(payload);
  if (!rows) return null;
  const counts = Object.fromEntries(STATES.map(({ id }) => [id, 0])) as StateSchemeCounts;
  const recognizedStateIds = new Set<StateId>();
  for (const row of rows) {
    if (!isRecord(row)) continue;
    const rawCode = firstValue(row, ['stateCode', 'state_code', 'stateId', 'state_id', 'stateName', 'state_name', 'code', 'id', 'slug', 'state']);
    if (typeof rawCode !== 'string' && typeof rawCode !== 'number') continue;
    const stateCode = normalizeStateCode(String(rawCode));
    if (!stateCode || stateCode === 'national') continue;
    const rawCount = firstValue(row, ['schemeCount', 'scheme_count', 'schemesCount', 'schemes_count', 'totalSchemes', 'total_schemes', 'count', 'total']);
    const count = toCount(rawCount) ?? (Array.isArray(row.schemes) ? row.schemes.length : toCount(row.schemes));
    if (count === null) continue;
    counts[stateCode] = count;
    recognizedStateIds.add(stateCode);
  }
  return recognizedStateIds.size === STATES.length ? counts : null;
}

function getStateCountRows(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return null;
  for (const key of ['states', 'items', 'results', 'data', 'counts']) {
    const value = payload[key];
    if (Array.isArray(value)) return value;
    if (isRecord(value)) {
      const nested = getStateCountRows(value);
      if (nested) return nested;
      const stateRows = Object.entries(value)
        .filter(([state]) => {
          const code = normalizeStateCode(state);
          return code !== undefined && code !== 'national';
        })
        .map(([stateCode, count]) => isRecord(count)
          ? { stateCode, ...count }
          : { stateCode, schemeCount: count });
      if (stateRows.length > 0) return stateRows;
    }
  }
  return null;
}

function firstValue(record: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key];
  }
  return undefined;
}

function toCount(value: unknown): number | null {
  const count = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN;
  return Number.isFinite(count) && count >= 0 ? Math.floor(count) : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
