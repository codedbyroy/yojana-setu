import { useEffect, useState } from 'react';
import { ArrowRight, Info, Search } from 'lucide-react';
import { STATES, TARGET_GROUPS } from '../data/catalog';
import { GROUP_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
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

          <label className="search-field">
            <Search size={24} aria-hidden="true" />
            <span className="sr-only">Search schemes and updates</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, e.g. kisan, pension"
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
                Clear filters
              </button>
            )}
          </div>
        </div>

        <p className="feed-results-bar" aria-live="polite">
          <strong>{visibleCount}</strong> {tab === 'schemes' ? 'schemes' : 'updates'} found
          {activeFeed.loading ? ' · loading…' : ''}
        </p>

        {activeFeed.source === 'preview' && !activeFeed.loading && (
          <p className="preview-notice" role="note">
            <Info size={20} aria-hidden="true" />
            Always confirm the final details on the official government website before applying.
          </p>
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
