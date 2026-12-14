import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bookmark, Info, Search } from 'lucide-react';
import { STATES, TARGET_GROUPS } from '../data/catalog';
import { GROUP_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { filterRules, filterSchemes, getStateDisplay } from '../lib/api';
import { EXPLORE_TAB_EVENT, SHOW_SAVED_SCHEMES_EVENT, type ExploreTab } from '../lib/exploreNavigation';
import { readSavedSchemeIds, SAVED_SCHEMES_CHANGED_EVENT } from '../lib/savedSchemes';
import { useGovernmentFeed } from '../hooks/useGovernmentFeed';
import { useStateSchemeCounts } from '../hooks/useStateSchemeCounts';
import type { OpenEligibility, StateFilter, StateId, TargetGroupFilter } from '../types';
import { RuleCard } from './RuleCard';
import { SchemeCard } from './SchemeCard';
import { PageContainer } from './PageContainer';

interface ExploreSectionProps {
  initialState?: StateId;
  initialTab?: 'schemes' | 'rules';
  onCheckEligibility: OpenEligibility;
}

const NATIONAL_EXPLORE_HREF = `${(import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '')}/#explore`;

export function ExploreSection({ initialState, initialTab = 'schemes', onCheckEligibility }: ExploreSectionProps) {
  const [tab, setTab] = useState<ExploreTab>(initialTab);
  const [state, setState] = useState<StateFilter>(initialState ?? 'all');
  const [targetGroup, setTargetGroup] = useState<TargetGroupFilter>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>(readSavedSchemeIds);
  const [retryKey, setRetryKey] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const { stateCounts, stateCountsReady, stateCountsAvailable } = useStateSchemeCounts();

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => setTab(initialTab), [initialTab]);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    document.addEventListener('keydown', onShortcut);
    return () => document.removeEventListener('keydown', onShortcut);
  }, []);

  useEffect(() => {
    const onExploreTab = (event: Event) => {
      const nextTab = (event as CustomEvent<unknown>).detail;
      if (nextTab !== 'schemes' && nextTab !== 'rules') return;
      setSavedOnly(false);
      setTab(nextTab);
    };
    const onShowSaved = () => {
      setSavedSchemeIds(readSavedSchemeIds());
      setSavedOnly(true);
      setTab('schemes');
      setState('all');
      setTargetGroup('all');
      setSearch('');
    };
    const onSavedSchemesChanged = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      const ids = Array.isArray(detail)
        ? detail.filter((id): id is string => typeof id === 'string')
        : readSavedSchemeIds();
      setSavedSchemeIds(ids);
    };

    window.addEventListener(EXPLORE_TAB_EVENT, onExploreTab);
    window.addEventListener(SHOW_SAVED_SCHEMES_EVENT, onShowSaved);
    window.addEventListener(SAVED_SCHEMES_CHANGED_EVENT, onSavedSchemesChanged);
    window.addEventListener('storage', onSavedSchemesChanged);
    return () => {
      window.removeEventListener(EXPLORE_TAB_EVENT, onExploreTab);
      window.removeEventListener(SHOW_SAVED_SCHEMES_EVENT, onShowSaved);
      window.removeEventListener(SAVED_SCHEMES_CHANGED_EVENT, onSavedSchemesChanged);
      window.removeEventListener('storage', onSavedSchemesChanged);
    };
  }, []);

  const feed = useGovernmentFeed({ state, targetGroup: 'all', search: debouncedSearch }, retryKey);
  const activeFeed = tab === 'schemes' ? feed.schemes : feed.rules;
  const availableSchemes = filterSchemes(feed.schemes.items, state, 'all', debouncedSearch);
  const countableSchemes = savedOnly
    ? availableSchemes.filter((scheme) => savedSchemeIds.includes(scheme.id))
    : availableSchemes;
  const filteredSchemes = filterSchemes(feed.schemes.items, state, targetGroup, debouncedSearch);
  const visibleSchemes = savedOnly
    ? filteredSchemes.filter((scheme) => savedSchemeIds.includes(scheme.id))
    : filteredSchemes;
  const availableRules = filterRules(feed.rules.items, state, 'all', debouncedSearch);
  const visibleRules = filterRules(feed.rules.items, state, targetGroup, debouncedSearch);
  const categoryTotal = tab === 'schemes' ? countableSchemes.length : availableRules.length;
  const categoryCountsReady = !activeFeed.loading
    && !activeFeed.error
    && activeFeed.source === 'live'
    && debouncedSearch === search;
  const visibleCount = tab === 'schemes' ? visibleSchemes.length : visibleRules.length;
  const hasActiveFilters = state !== (initialState ?? 'all') || targetGroup !== 'all' || Boolean(search.trim()) || savedOnly;
  const jurisdiction = state === 'all' || state === 'national' ? null : state;
  const hasNoJurisdictionSchemes = tab === 'schemes'
    && jurisdiction !== null
    && stateCountsReady
    && stateCountsAvailable
    && stateCounts[jurisdiction] === 0
    && visibleSchemes.length === 0
    && !feed.schemes.loading;

  function clearFilters() {
    setSavedOnly(false);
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
              onClick={() => { setSavedOnly(false); setTab('schemes'); }}
            >
              <strong>Schemes</strong>
              <small>योजनाएँ{categoryCountsReady ? ` · ${visibleSchemes.length}` : ''}</small>
            </button>
            <button
              className={`feed-tab${tab === 'rules' ? ' feed-tab--active' : ''}`}
              type="button"
              role="tab"
              aria-selected={tab === 'rules'}
              onClick={() => { setSavedOnly(false); setTab('rules'); }}
            >
              <strong>Rules &amp; updates</strong>
              <small>नियम{categoryCountsReady ? ` · ${visibleRules.length}` : ''}</small>
            </button>
          </div>

          <form className="search-field" role="search" aria-label="Search schemes and updates · योजनाएँ और अपडेट खोजें" onSubmit={(event) => event.preventDefault()}>
            <Search className="search-field__icon" size={24} aria-hidden="true" />
            <label className="sr-only" htmlFor="scheme-search">Search schemes and updates · योजनाएँ और अपडेट खोजें</label>
            <input
              ref={searchInputRef}
              id="scheme-search"
              type="search"
              aria-keyshortcuts="Control+K Meta+K"
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name · नाम से खोजें"
            />
            {search && (
              <button
                className="search-clear"
                type="button"
                onClick={() => {
                  setSearch('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search · खोज मिटाएँ"
              >
                ×
              </button>
            )}
            <span className="search-field__shortcut" title="Press Command+K or Ctrl+K" aria-hidden="true"><kbd>⌘K</kbd></span>
          </form>

          <div className="audience-filter quick-filter-rail" role="group" aria-label="Quick filters by category">
            <span className="audience-filter__label">Categories<small>श्रेणियाँ</small></span>
            <button
              className={`audience-chip${targetGroup === 'all' ? ' audience-chip--active' : ''}`}
              type="button"
              aria-pressed={targetGroup === 'all'}
              onClick={() => setTargetGroup('all')}
            >
              {categoryCountsReady ? `Everyone (${categoryTotal})` : 'Everyone'}<small>सबके लिए</small>
            </button>
            {TARGET_GROUPS.map((group) => {
              const count = tab === 'schemes'
                ? countableSchemes.filter((scheme) => scheme.targetGroup === group.id).length
                : filterRules(feed.rules.items, state, group.id, debouncedSearch).length;
              return (
                <button
                  className={`audience-chip${targetGroup === group.id ? ' audience-chip--active' : ''}`}
                  type="button"
                  key={group.id}
                  aria-pressed={targetGroup === group.id}
                  disabled={categoryCountsReady && count === 0}
                  onClick={() => setTargetGroup(group.id)}
                >
                  {categoryCountsReady ? `${group.label} (${count})` : group.label}<small>{GROUP_LOCAL_NAME[group.id]}</small>
                </button>
              );
            })}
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

            {hasActiveFilters && (
              <button className="button button-ghost clear-all-filters" type="button" onClick={clearFilters}>
                Clear all
              </button>
            )}
          </div>
        </div>

        {savedOnly && (
          <div className="saved-schemes-banner" role="status">
            <Bookmark size={20} aria-hidden="true" />
            <span>Saved schemes<small>{savedSchemeIds.length} bookmarked on this device</small></span>
            <button type="button" onClick={() => setSavedOnly(false)}>Show all</button>
          </div>
        )}

        <p className="feed-results-bar" role="status" aria-live="polite" aria-atomic="true">
          {categoryCountsReady ? (
            <>
              <strong>{visibleCount}</strong> {tab === 'schemes' ? 'schemes' : 'updates'} found
              <small>{tab === 'schemes' ? 'योजनाएँ मिलीं' : 'जानकारी मिली'}</small>
            </>
          ) : (
            <span>
              {activeFeed.error
                ? 'Result count unavailable'
                : activeFeed.loading
                  ? 'Loading results…'
                  : 'Updating results…'}
              <small>{activeFeed.error ? 'परिणामों की संख्या उपलब्ध नहीं है' : 'परिणाम अपडेट हो रहे हैं…'}</small>
            </span>
          )}
        </p>

        {activeFeed.source === 'preview' && !activeFeed.loading && (
          <p className="preview-notice" role="note">
            <Info size={20} aria-hidden="true" />
            <span>Confirm eligibility, deadlines, and rules on the official website before applying.<small>आवेदन से पहले आधिकारिक वेबसाइट पर पात्रता, अंतिम तिथियाँ और नियम जाँचें।</small></span>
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
          ) : <EmptyResults onReset={clearFilters} savedOnly={savedOnly} />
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

function EmptyResults({ onReset, savedOnly = false }: { onReset: () => void; savedOnly?: boolean }) {
  return (
    <div className="empty-state" role="status">
      <h3>{savedOnly ? 'No bookmarks yet' : 'Nothing matched'}<small>{savedOnly ? 'अभी कोई योजना बुकमार्क नहीं है' : 'कुछ नहीं मिला'}</small></h3>
      <p>
        {savedOnly ? 'Bookmark a scheme to keep it close by.' : 'Try a shorter word, or choose “Everyone”.'}
        <small>{savedOnly ? 'किसी योजना को बाद के लिए सेव करें।' : 'छोटा शब्द लिखें या “सबके लिए” चुनें।'}</small>
      </p>
      <button className="button button-outline" type="button" onClick={onReset}>
        {savedOnly ? 'Browse schemes' : 'Show everything'}
        <small>{savedOnly ? 'योजनाएँ देखें' : 'सभी योजनाएँ दिखाएँ'}</small>
      </button>
    </div>
  );
}

function SchemeSkeletonGrid() {
  return (
    <div className="scheme-grid" role="status" aria-label="Loading schemes" aria-busy="true">
      {Array.from({ length: 6 }, (_, index) => (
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
