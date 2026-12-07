import { useEffect, useState } from 'react';
import { ArrowRight, Info, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { STATES, TARGET_GROUPS } from '../data/catalog';
import { filterRules, filterSchemes } from '../lib/api';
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

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 260);
    return () => window.clearTimeout(timeout);
  }, [search]);

  const feed = useGovernmentFeed({ state, targetGroup, search: debouncedSearch });
  const activeFeed = tab === 'schemes' ? feed.schemes : feed.rules;
  const visibleSchemes = filterSchemes(feed.schemes.items, state, targetGroup, search);
  const visibleRules = filterRules(feed.rules.items, state, targetGroup, search);
  const visibleCount = tab === 'schemes' ? visibleSchemes.length : visibleRules.length;

  function clearFilters() {
    setState(initialState ?? 'all');
    setTargetGroup('all');
    setSearch('');
  }

  return (
    <section className="explore-section" id="explore" aria-labelledby="explore-title">
      <div className="container">
        <div className="explore-heading">
          <div>
            <div className="section-kicker"><span className="kicker-dot" />YOUR NEXT STEP STARTS HERE</div>
            <h2 id="explore-title">Find what matters <span>to you.</span></h2>
            <p>Explore support and public updates, made easier to understand.</p>
          </div>
          <div className="explore-heading__note">
            <span className="explore-heading__note-icon"><SlidersHorizontal size={16} aria-hidden="true" /></span>
            <span>Search across<br /><strong>schemes & guidance</strong></span>
          </div>
        </div>

        <div className="feed-toolbar">
          <div className="feed-toolbar__top">
            <div className="feed-tabs" role="tablist" aria-label="Explore schemes and rules">
              <button
                className={`feed-tab${tab === 'schemes' ? ' feed-tab--active' : ''}`}
                type="button"
                role="tab"
                aria-selected={tab === 'schemes'}
                onClick={() => setTab('schemes')}
              >
                Schemes <span className="feed-tab__count">01</span>
              </button>
              <button
                className={`feed-tab${tab === 'rules' ? ' feed-tab--active' : ''}`}
                type="button"
                role="tab"
                aria-selected={tab === 'rules'}
                onClick={() => setTab('rules')}
              >
                Govt. rules <span className="feed-tab__count">02</span>
              </button>
            </div>
            <div className={`feed-source${activeFeed.loading ? ' feed-source--loading' : ''}`} aria-live="polite">
              <span className="feed-source__dot" />
              {activeFeed.loading ? 'Checking live data' : activeFeed.source === 'live' ? 'Live feed' : 'Preview data'}
            </div>
          </div>

          <div className="filter-row">
            <label className="search-field">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">Search schemes and rules</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search schemes, benefits or updates"
              />
              {search && <button className="search-clear" type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
            </label>
            <label className="state-select">
              <MapPin size={16} aria-hidden="true" />
              <span className="sr-only">Filter by state</span>
              <select value={state} onChange={(event) => setState(event.target.value as StateFilter)}>
                <option value="all">All states</option>
                <option value="national">National schemes</option>
                {STATES.map((option) => <option value={option.id} key={option.id}>{option.name}</option>)}
              </select>
              <span className="select-chevron" aria-hidden="true">⌄</span>
            </label>
          </div>

          <div className="audience-filter" role="group" aria-label="Filter by target group">
            <span className="audience-filter__label">For</span>
            <button className={`audience-chip${targetGroup === 'all' ? ' audience-chip--active' : ''}`} type="button" aria-pressed={targetGroup === 'all'} onClick={() => setTargetGroup('all')}>Everyone</button>
            {TARGET_GROUPS.map((group) => (
              <button
                className={`audience-chip${targetGroup === group.id ? ' audience-chip--active' : ''}`}
                type="button"
                key={group.id}
                aria-pressed={targetGroup === group.id}
                onClick={() => setTargetGroup(group.id)}
              >
                {group.label}
              </button>
            ))}
          </div>
        </div>

        <div className="feed-results-bar">
          <span><strong>{visibleCount}</strong> {tab === 'schemes' ? (visibleCount === 1 ? 'scheme' : 'schemes') : (visibleCount === 1 ? 'update' : 'updates')} to explore</span>
          {(state !== 'all' || targetGroup !== 'all' || search) && (
            <button className="reset-filters" type="button" onClick={clearFilters}>Clear filters <ArrowRight size={13} /></button>
          )}
        </div>

        {activeFeed.source === 'preview' && !activeFeed.loading && (
          <div className="preview-notice" role="note">
            <Info size={15} aria-hidden="true" />
            <span>Showing illustrative preview entries. Confirm current eligibility and rules with the official department before applying.</span>
          </div>
        )}

        {tab === 'schemes' ? (
          visibleSchemes.length > 0 ? (
            <div className="scheme-grid">
              {visibleSchemes.map((scheme) => <SchemeCard key={scheme.id} scheme={scheme} onCheckEligibility={onCheckEligibility} />)}
            </div>
          ) : <EmptyResults onReset={clearFilters} />
        ) : (
          visibleRules.length > 0 ? (
            <div className="rule-grid">
              {visibleRules.map((rule) => <RuleCard key={rule.id} rule={rule} />)}
            </div>
          ) : <EmptyResults onReset={clearFilters} />
        )}

        <div className="feed-bottom-note">
          <span className="feed-bottom-note__icon"><Info size={15} aria-hidden="true" /></span>
          <span>YojanaSetu helps you discover a starting point. Always verify final eligibility on the official scheme portal.</span>
          {tab === 'schemes' && <button type="button" onClick={() => onCheckEligibility({ stateCode: state === 'all' ? undefined : state, targetGroup: targetGroup === 'all' ? undefined : targetGroup })}>Check eligibility <ArrowRight size={14} /></button>}
        </div>
      </div>
    </section>
  );
}

function EmptyResults({ onReset }: { onReset: () => void }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon"><Search size={21} aria-hidden="true" /></div>
      <h3>No matches just yet</h3>
      <p>Try another keyword or clear a filter to see more options.</p>
      <button className="button button-outline" type="button" onClick={onReset}>Reset filters <ArrowRight size={15} /></button>
    </div>
  );
}
