import { useEffect, useState } from 'react';
import { ArrowRight, Info, RotateCcw, Search } from 'lucide-react';
import { REGIONS, TARGET_GROUPS, statesInRegion } from '../data/catalog';
import { GROUP_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { filterRules, filterSchemes } from '../lib/api';
import { degradedNotice, partialNotice, type FeedKind } from '../lib/feedNotice';
import { useGovernmentFeed } from '../hooks/useGovernmentFeed';
import type { OpenEligibility, StateFilter, StateId, TargetGroupFilter } from '../types';
import { RuleCard } from './RuleCard';
import { SchemeCard } from './SchemeCard';

interface ExploreSectionProps {
  initialState?: StateId;
  onCheckEligibility: OpenEligibility;
}

type FeedTab = 'schemes' | 'rules';

export function ExploreSection({ initialState, onCheckEligibility }: ExploreSectionProps) {
  const [tab, setTab] = useState<FeedTab>('schemes');
  const [state, setState] = useState<StateFilter>(initialState ?? 'all');
  const [targetGroup, setTargetGroup] = useState<TargetGroupFilter>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  // Central schemes apply in every state, so state pages show them alongside local ones.
  const [includeNational, setIncludeNational] = useState(true);
  // Scheme id from a `#scheme-<id>` deep link (command palette jump).
  const [focusSchemeId, setFocusSchemeId] = useState<string>();

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 260);
    return () => window.clearTimeout(timeout);
  }, [search]);

  // A `#scheme-<id>` hash (from the command palette) filters the list to that one
  // scheme and scrolls it into view once it renders.
  useEffect(() => {
    const match = window.location.hash.match(/^#scheme-(.+)$/);
    if (!match) return;
    const id = decodeURIComponent(match[1]);
    setFocusSchemeId(id);
    setTab('schemes');
    setTargetGroup('all');
    const scroll = () => {
      const target = document.getElementById(`scheme-${id}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        target.classList.add('scheme-card--focus');
        window.setTimeout(() => target.classList.remove('scheme-card--focus'), 2400);
      } else {
        window.setTimeout(scroll, 120);
      }
    };
    const frame = window.setTimeout(scroll, 200);
    return () => window.clearTimeout(frame);
  }, []);

  // Clear the focus hash once consumed so a refresh does not re-jump.
  useEffect(() => {
    if (focusSchemeId && window.location.hash.startsWith(`#scheme-${focusSchemeId}`)) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, [focusSchemeId]);

  // Load the full catalogue once and scope it in the browser, so that the
  // "All-India schemes" toggle can add central schemes back without a refetch.
  const feed = useGovernmentFeed({ state: 'all', targetGroup, search: debouncedSearch });
  const activeFeed = tab === 'schemes' ? feed.schemes : feed.rules;
  const inScope = <T extends { stateCode: string }>(items: T[]): T[] => (
    state === 'all'
      ? items
      : items.filter((item) => item.stateCode === state || (includeNational && item.stateCode === 'national'))
  );
  const visibleSchemes = filterSchemes(inScope(feed.schemes.items), 'all', targetGroup, search)
    .filter((scheme) => !focusSchemeId || scheme.id === focusSchemeId);
  const visibleRules = filterRules(inScope(feed.rules.items), 'all', targetGroup, search);
  const visibleCount = tab === 'schemes' ? visibleSchemes.length : visibleRules.length;

  function clearFilters() {
    setState(initialState ?? 'all');
    setTargetGroup('all');
    setSearch('');
    setIncludeNational(true);
  }

  const showNationalToggle = state !== 'all' && state !== 'national';
  // Each feed fails on its own: a missing rules feed must not warn about schemes (and vice versa).
  const activeKind: FeedKind = tab === 'schemes' ? 'schemes' : 'rules';
  const otherKind: FeedKind = tab === 'schemes' ? 'rules' : 'schemes';
  const otherFeed = tab === 'schemes' ? feed.rules : feed.schemes;
  const activeDegraded = activeFeed.degraded;
  const otherDegraded = otherFeed.degraded;
  const nothingDegraded = !activeDegraded && !otherDegraded;
  const activeNotice = activeDegraded ? degradedNotice(activeKind, activeFeed.items.length) : null;
  const otherNotice = otherDegraded && !activeDegraded ? partialNotice(otherKind, activeKind) : null;

  return (
    <section className="explore-section" id="explore" aria-labelledby="explore-title">
      <div className="container">
        <h2 id="explore-title" className="section-title">All schemes and updates</h2>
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
              <span className="feed-tab__meta">
                <span className="feed-tab__label-text">योजनाएँ</span>
                <span className="count-badge">{visibleSchemes.length}</span>
              </span>
            </button>
            <button
              className={`feed-tab${tab === 'rules' ? ' feed-tab--active' : ''}`}
              type="button"
              role="tab"
              aria-selected={tab === 'rules'}
              onClick={() => setTab('rules')}
            >
              <strong>Rules &amp; updates</strong>
              <span className="feed-tab__meta">
                <span className="feed-tab__label-text">नियम</span>
                <span className="count-badge">{visibleRules.length}</span>
              </span>
            </button>
          </div>

          <label className="search-field">
            <Search size={24} aria-hidden="true" />
            <span className="sr-only">Search schemes and updates</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search: kisan, pension, किसान"
            />
            {search && <button className="search-clear" type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
          </label>

          <div className="audience-filter" role="group" aria-label="Filter by who the scheme is for">
            <span className="audience-filter__label">Who is it for?</span>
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
              <span className="state-select__label">State</span>
              <select value={state} onChange={(event) => setState(event.target.value as StateFilter)}>
                <option value="all">All states · सभी राज्य</option>
                <option value="national">All India schemes · पूरा भारत</option>
                {REGIONS.map((region) => (
                  <optgroup label={region} key={region}>
                    {statesInRegion(region).map((option) => (
                      <option value={option.id} key={option.id}>
                        {option.name} · {STATE_LOCAL_NAME[option.id]}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <span className="select-chevron" aria-hidden="true">⌄</span>
            </label>

            {showNationalToggle && (
              <label className="national-toggle">
                <input
                  type="checkbox"
                  checked={includeNational}
                  onChange={(event) => setIncludeNational(event.target.checked)}
                />
                <span>
                  Also show All-India schemes
                  <small>पूरे भारत की योजनाएँ भी दिखाएँ</small>
                </span>
              </label>
            )}

            {(state !== 'all' || targetGroup !== 'all' || search) && (
              <button className="reset-filters" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </div>

        <p className="feed-results-bar" aria-live="polite">
          <strong>{visibleCount}</strong> {tab === 'schemes' ? 'schemes' : 'updates'} found
          {activeFeed.loading ? ' · loading…' : ''}
        </p>

        {activeNotice && !activeFeed.loading && (
          <div className="degraded-notice" role="alert">
            <Info size={22} aria-hidden="true" />
            <div>
              <strong>{activeNotice.title}</strong>
              <p>{activeNotice.body}</p>
              <p className="degraded-notice__hindi">{activeNotice.hindi}</p>
              <button className="button button-outline" type="button" onClick={feed.reload}>
                <RotateCcw size={20} aria-hidden="true" /> Try again
              </button>
            </div>
          </div>
        )}

        {otherNotice && !activeFeed.loading && (
          <div className="degraded-notice degraded-notice--partial" role="status">
            <Info size={22} aria-hidden="true" />
            <div>
              <strong>{otherNotice.title}</strong>
              <p>{otherNotice.body}</p>
              <p className="degraded-notice__hindi">{otherNotice.hindi}</p>
              <button className="button button-outline" type="button" onClick={feed.reload}>
                <RotateCcw size={20} aria-hidden="true" /> Try again
              </button>
            </div>
          </div>
        )}

        {nothingDegraded && (
          <p className="preview-notice" role="note">
            <Info size={20} aria-hidden="true" />
            Always confirm the final details on the official government website before applying.
          </p>
        )}

        {tab === 'schemes' ? (
          activeFeed.loading ? (
            <div className="scheme-grid">
              {Array.from({ length: 4 }, (_, i) => (
                <div className="skeleton-card" key={i}>
                  <span className="skeleton skeleton-line skeleton-line--lg" style={{ width: '60%' }} />
                  <span className="skeleton skeleton-line" style={{ width: '40%' }} />
                  <span className="skeleton skeleton-line skeleton-line--sm" style={{ width: '90%' }} />
                  <span className="skeleton skeleton-line skeleton-line--sm" style={{ width: '75%' }} />
                  <span className="skeleton skeleton-line skeleton-line--sm" style={{ width: '65%' }} />
                </div>
              ))}
            </div>
          ) : visibleSchemes.length > 0 ? (
            <div className="scheme-grid">
              {visibleSchemes.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  onCheckEligibility={onCheckEligibility}
                  anchorId={`scheme-${scheme.id}`}
                />
              ))}
            </div>
          ) : <EmptyResults onReset={clearFilters} />
        ) : (
          activeFeed.loading ? (
            <div className="rule-grid">
              {Array.from({ length: 3 }, (_, i) => (
                <div className="skeleton-card" key={i}>
                  <span className="skeleton skeleton-line skeleton-line--lg" style={{ width: '70%' }} />
                  <span className="skeleton skeleton-line" style={{ width: '45%' }} />
                  <span className="skeleton skeleton-line skeleton-line--sm" style={{ width: '95%' }} />
                  <span className="skeleton skeleton-line skeleton-line--sm" style={{ width: '70%' }} />
                </div>
              ))}
            </div>
          ) : visibleRules.length > 0 ? (
            <div className="rule-grid">
              {visibleRules.map((rule) => <RuleCard key={rule.id} rule={rule} />)}
            </div>
          ) : <EmptyResults onReset={clearFilters} />
        )}

        <div className="feed-bottom-note">
          <p>Not sure which of these fit you?</p>
          <button
            className="button button-primary"
            type="button"
            onClick={() => onCheckEligibility({
              stateCode: state === 'all' ? undefined : state,
              targetGroup: targetGroup === 'all' ? undefined : targetGroup,
            })}
          >
            Check my eligibility
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

function EmptyResults({ onReset }: { onReset: () => void }) {
  return (
    <div className="empty-state">
      <h3>Nothing matched</h3>
      <p>Try a shorter word, or choose “Everyone”.</p>
      <button className="button button-outline" type="button" onClick={onReset}>Show everything</button>
    </div>
  );
}
