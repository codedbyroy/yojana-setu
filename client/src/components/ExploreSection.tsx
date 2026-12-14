import { useEffect, useState } from 'react';
import { ArrowRight, Info, Search } from 'lucide-react';
import { normalizeStateCode, SAMPLE_SCHEMES, STATES, TARGET_GROUPS } from '../data/catalog';
import { GROUP_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { filterRules, filterSchemes, getStateDisplay, normalizeScheme } from '../lib/api';
import { useGovernmentFeed } from '../hooks/useGovernmentFeed';
import type { OpenEligibility, Scheme, StateFilter, StateId, TargetGroupFilter } from '../types';
import { RuleCard } from './RuleCard';
import { SchemeCard } from './SchemeCard';
import { PageContainer } from './PageContainer';

interface ExploreSectionProps {
  initialState?: StateId;
  initialTab?: 'schemes' | 'rules';
  onCheckEligibility: OpenEligibility;
}

type FeedTab = 'schemes' | 'rules';

const NATIONAL_EXPLORE_HREF = `${(import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '')}/#explore`;

export function ExploreSection({ initialState, initialTab = 'schemes', onCheckEligibility }: ExploreSectionProps) {
  const [tab, setTab] = useState<FeedTab>(initialTab);
  const [state, setState] = useState<StateFilter>(initialState ?? 'all');
  const [targetGroup, setTargetGroup] = useState<TargetGroupFilter>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [stateCounts, setStateCounts] = useState<Record<StateId, number>>(getCatalogStateCounts);
  const [stateCountsReady, setStateCountsReady] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 260);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => setTab(initialTab), [initialTab]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void fetchStateCounts(controller.signal).then((counts) => {
      if (active) {
        setStateCounts(counts);
        setStateCountsReady(true);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const feed = useGovernmentFeed({ state, targetGroup, search: debouncedSearch }, retryKey);
  const activeFeed = tab === 'schemes' ? feed.schemes : feed.rules;
  const visibleSchemes = filterSchemes(feed.schemes.items, state, targetGroup, search);
  const visibleRules = filterRules(feed.rules.items, state, targetGroup, search);
  const visibleCount = tab === 'schemes' ? visibleSchemes.length : visibleRules.length;
  const jurisdiction = state === 'all' || state === 'national' ? null : state;
  const hasNoJurisdictionSchemes = tab === 'schemes'
    && jurisdiction !== null
    && stateCountsReady
    && stateCounts[jurisdiction] === 0
    && visibleSchemes.length === 0
    && !feed.schemes.loading;

  function clearFilters() {
    setState(initialState ?? 'all');
    setTargetGroup('all');
    setSearch('');
  }

  return (
    <section className="explore-section page-section scroll-mt-24" id="explore" aria-labelledby="explore-title">
      <PageContainer>
        <h2 id="explore-title" className="section-title section-heading">All schemes and updates</h2>
        <p className="section-sub">सभी योजनाएँ और सरकारी जानकारी।</p>

        <div className="feed-toolbar">
          <div className="feed-tabs" role="tablist" aria-label="Schemes or government updates">
            <button
              className={`feed-tab${tab === 'schemes' ? ' feed-tab--active' : ''}`}
              type="button"
              role="tab"
              aria-selected={tab === 'schemes'}
              onClick={() => setTab('schemes')}
            >
              <strong>Schemes</strong>
              <small>योजनाएँ · {visibleSchemes.length}</small>
            </button>
            <button
              className={`feed-tab${tab === 'rules' ? ' feed-tab--active' : ''}`}
              type="button"
              role="tab"
              aria-selected={tab === 'rules'}
              onClick={() => setTab('rules')}
            >
              <strong>Rules &amp; updates</strong>
              <small>नियम · {visibleRules.length}</small>
            </button>
          </div>

          <form className="search-field" role="search" aria-label="Search schemes and updates · योजनाएँ और अपडेट खोजें" onSubmit={(event) => event.preventDefault()}>
            <Search className="search-field__icon" size={24} aria-hidden="true" />
            <label className="sr-only" htmlFor="scheme-search">Search schemes and updates · योजनाएँ और अपडेट खोजें</label>
            <input
              id="scheme-search"
              type="search"
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name · नाम से खोजें"
            />
            {search && <button className="search-clear" type="button" onClick={() => setSearch('')} aria-label="Clear search · खोज मिटाएँ">×</button>}
          </form>

          <div className="audience-filter" role="group" aria-label="Filter by who the scheme is for">
            <span className="audience-filter__label">Who is it for?<small>यह किसके लिए है?</small></span>
            <button
              className={`audience-chip${targetGroup === 'all' ? ' audience-chip--active' : ''}`}
              type="button"
              aria-pressed={targetGroup === 'all'}
              onClick={() => setTargetGroup('all')}
            >
              Everyone<small>सबके लिए</small>
            </button>
            {TARGET_GROUPS.map((group) => (
              <button
                className={`audience-chip${targetGroup === group.id ? ' audience-chip--active' : ''}`}
                type="button"
                key={group.id}
                aria-pressed={targetGroup === group.id}
                onClick={() => setTargetGroup(group.id)}
              >
                {group.label}<small>{GROUP_LOCAL_NAME[group.id]}</small>
              </button>
            ))}
          </div>

          <div className="filter-row">
            <label className="state-select">
              <span className="state-select__label">State<small>राज्य</small></span>
              <select value={state} onChange={(event) => setState(event.target.value as StateFilter)}>
                <option value="all">All states · सभी राज्य</option>
                <option value="national">All India schemes · पूरा भारत</option>
                {STATES.map((option) => (
                  <option value={option.id} key={option.id}>
                    {option.name} · {STATE_LOCAL_NAME[option.id]}
                  </option>
                ))}
              </select>
              <span className="select-chevron" aria-hidden="true">⌄</span>
            </label>

            {(state !== 'all' || targetGroup !== 'all' || search) && (
              <button className="reset-filters" type="button" onClick={clearFilters}>
                <span>Clear filters<small>फ़िल्टर हटाएँ</small></span>
              </button>
            )}
          </div>
        </div>

        <p className="feed-results-bar" role="status" aria-live="polite">
          <strong>{visibleCount}</strong> {tab === 'schemes' ? 'schemes' : 'updates'} found
          <small>{tab === 'schemes' ? 'योजनाएँ मिलीं' : 'जानकारी मिली'}</small>
          {activeFeed.loading ? <small>Loading · लोड हो रहा है</small> : null}
        </p>

        {activeFeed.source === 'preview' && !activeFeed.loading && (
          <p className="preview-notice" role="note">
            <Info size={20} aria-hidden="true" />
            <span>Always confirm the final details on the official government website before applying.<small>आवेदन से पहले सरकारी वेबसाइट पर पूरी जानकारी जाँचें।</small></span>
          </p>
        )}

        {tab === 'schemes' ? (
          feed.schemes.loading ? (
            <SchemeSkeletonGrid />
          ) : feed.schemes.error ? (
            <FeedErrorPanel message={feed.schemes.error} onRetry={() => setRetryKey((current) => current + 1)} />
          ) : hasNoJurisdictionSchemes && jurisdiction ? (
            <NoJurisdictionSchemes stateId={jurisdiction} />
          ) : visibleSchemes.length > 0 ? (
            <div className="scheme-grid">
              {visibleSchemes.map((scheme) => <SchemeCard key={scheme.id} scheme={scheme} onCheckEligibility={onCheckEligibility} />)}
            </div>
          ) : <EmptyResults onReset={clearFilters} />
        ) : feed.rules.loading ? (
          <p className="feed-loading" role="status">Loading government updates…<small>सरकारी अपडेट लोड हो रहे हैं…</small></p>
        ) : feed.rules.error ? (
          <FeedErrorPanel message={feed.rules.error} onRetry={() => setRetryKey((current) => current + 1)} />
        ) : visibleRules.length > 0 ? (
          <div className="rule-grid">
            {visibleRules.map((rule) => <RuleCard key={rule.id} rule={rule} />)}
          </div>
        ) : <EmptyResults onReset={clearFilters} />}

        <div className="feed-bottom-note">
          <p>Not sure which of these fit you?<small>कौन सी योजना सही है, समझ नहीं आ रहा?</small></p>
          <button
            className="button button-primary"
            type="button"
            onClick={() => onCheckEligibility({
              stateCode: state === 'all' ? undefined : state,
              targetGroup: targetGroup === 'all' ? undefined : targetGroup,
            })}
          >
            <span>Check my eligibility<small>मेरी पात्रता जाँचें</small></span>
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </div>
      </PageContainer>
    </section>
  );
}

function EmptyResults({ onReset }: { onReset: () => void }) {
  return (
    <div className="empty-state" role="status">
      <h3>Nothing matched<small>कुछ नहीं मिला</small></h3>
      <p>Try a shorter word, or choose “Everyone”.<small>छोटा शब्द लिखें या “सबके लिए” चुनें।</small></p>
      <button className="button button-outline" type="button" onClick={onReset}>Show everything<small>सभी योजनाएँ दिखाएँ</small></button>
    </div>
  );
}

function SchemeSkeletonGrid() {
  return (
    <div className="scheme-grid" role="status" aria-label="Loading schemes">
      {Array.from({ length: 3 }, (_, index) => (
        <div className="scheme-skeleton animate-pulse" key={index} aria-hidden="true">
          <span className="scheme-skeleton__line scheme-skeleton__line--short" />
          <span className="scheme-skeleton__line" />
          <span className="scheme-skeleton__line scheme-skeleton__line--medium" />
          <span className="scheme-skeleton__block" />
          <span className="scheme-skeleton__line" />
          <span className="scheme-skeleton__button" />
        </div>
      ))}
    </div>
  );
}

function FeedErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="feed-error" role="status" aria-live="polite">
      <h3>We couldn’t load this list<small>सूची लोड नहीं हो सकी</small></h3>
      <p>{message}</p>
      <button className="button button-outline" type="button" onClick={onRetry}>
        <span>Retry<small>फिर से कोशिश करें</small></span>
      </button>
    </div>
  );
}

function NoJurisdictionSchemes({ stateId }: { stateId: StateId }) {
  return (
    <div className="empty-state" role="status">
      <h3>No schemes for {getStateDisplay(stateId)} yet<small>{STATE_LOCAL_NAME[stateId]}</small></h3>
      <p>National schemes may still be available to you.<small>राष्ट्रीय योजनाएँ आपके लिए उपलब्ध हो सकती हैं।</small></p>
      <a className="button button-primary" href={NATIONAL_EXPLORE_HREF}>
        <span className="button__label">Browse national schemes<small>राष्ट्रीय योजनाएँ देखें</small></span>
        <ArrowRight size={22} aria-hidden="true" />
      </a>
    </div>
  );
}

function getCatalogStateCounts(): Record<StateId, number> {
  return countStateSchemes(SAMPLE_SCHEMES);
}

async function fetchStateCounts(signal: AbortSignal): Promise<Record<StateId, number>> {
  try {
    const response = await fetch('/api/states', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!response.ok) throw new Error(`State counts unavailable (${response.status})`);
    const payload: unknown = await response.json();
    const counts = parseStateCounts(payload);
    if (!counts) throw new Error('The state-count response was not recognized');
    return counts;
  } catch {
    return fetchCatalogStateCounts(signal);
  }
}

async function fetchCatalogStateCounts(signal: AbortSignal): Promise<Record<StateId, number>> {
  try {
    const base = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');
    const response = await fetch(`${base}/data/schemes.json`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!response.ok) throw new Error(`Static scheme catalog unavailable (${response.status})`);
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) throw new Error('The static scheme catalog is not a list');
    return countStateSchemes(payload.map((scheme, index) => normalizeScheme(scheme, index)));
  } catch {
    return getCatalogStateCounts();
  }
}

function countStateSchemes(schemes: Scheme[]): Record<StateId, number> {
  const counts = Object.fromEntries(STATES.map(({ id }) => [id, 0])) as Record<StateId, number>;
  for (const scheme of schemes) {
    if (scheme.stateCode !== 'national') counts[scheme.stateCode] += 1;
  }
  return counts;
}

function parseStateCounts(payload: unknown): Record<StateId, number> | null {
  const rows = getStateCountRows(payload);
  if (!rows) return null;
  const counts = Object.fromEntries(STATES.map(({ id }) => [id, 0])) as Record<StateId, number>;
  let recognized = 0;
  for (const row of rows) {
    if (!isRecord(row)) continue;
    const rawCode = firstValue(row, ['stateCode', 'state_code', 'stateId', 'state_id', 'stateName', 'state_name', 'code', 'id', 'slug', 'state']);
    if (typeof rawCode !== 'string' && typeof rawCode !== 'number') continue;
    const stateCode = normalizeStateCode(String(rawCode));
    if (!stateCode || stateCode === 'national') continue;
    const rawCount = firstValue(row, ['schemeCount', 'scheme_count', 'schemesCount', 'schemes_count', 'totalSchemes', 'total_schemes', 'count', 'total']);
    const count = toCount(rawCount)
      ?? (Array.isArray(row.schemes) ? row.schemes.length : toCount(row.schemes));
    if (count === null) continue;
    counts[stateCode] = count;
    recognized += 1;
  }
  return recognized > 0 || rows.length === 0 ? counts : null;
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
