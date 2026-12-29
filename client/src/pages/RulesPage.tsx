import { useEffect, useMemo, useState } from 'react';
import { FileText, Info, RotateCcw, Search, ScrollText } from 'lucide-react';
import { REGIONS, statesInRegion } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import { filterRules } from '../lib/api';
import { degradedNotice, type FeedKind } from '../lib/feedNotice';
import { useGovernmentFeed } from '../hooks/useGovernmentFeed';
import { RuleCard } from '../components/RuleCard';
import type { StateFilter, TargetGroupFilter } from '../types';

/** Categories are stored lowercase; show them capitalised in the UI. */
function capitalizeCategory(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function RulesPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [state, setState] = useState<StateFilter>('all');
  const [targetGroup, setTargetGroup] = useState<TargetGroupFilter>('all');
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 260);
    return () => window.clearTimeout(timeout);
  }, [search]);

  const feed = useGovernmentFeed({ state: 'all', targetGroup, search: debouncedSearch });
  const rules = useMemo(
    () => filterRules(feed.rules.items, state, targetGroup, debouncedSearch)
      .filter((rule) => category === 'all' || rule.category === category),
    [feed.rules.items, state, targetGroup, debouncedSearch, category],
  );

  const notice: { title: string; body: string; hindi: string } | null = feed.rules.degraded
    ? degradedNotice('rules', feed.rules.items.length)
    : null;

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const rule of feed.rules.items) {
      counts.set(rule.category, (counts.get(rule.category) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [feed.rules.items]);

  return (
    <>
      <section className="page-hero" aria-labelledby="rules-title">
        <div className="container">
          <h1 id="rules-title">Government updates hub</h1>
          <p className="page-hero__sub">
            Official rules, notifications and updates — one per state or UT, with the source notice linked.
          </p>
          <label className="search-field search-field--page">
            <Search size={24} aria-hidden="true" />
            <span className="sr-only">Search government updates</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search: pension, scholarship, पेंशन"
            />
            {search && <button className="search-clear" type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
          </label>
        </div>
      </section>

      <section className="rules-section" aria-labelledby="rules-section-title">
        <div className="container">
          <h2 id="rules-section-title" className="section-title">Rules &amp; notifications</h2>
          <p className="section-sub">नियम और सरकारी सूचनाएँ।</p>

          <div className="feed-toolbar">
            <div className="category-filter" role="group" aria-label="Filter by category">
              <span className="category-filter__label"><ScrollText size={18} aria-hidden="true" /> Category</span>
              <button
                className={`audience-chip${category === 'all' ? ' audience-chip--active' : ''}`}
                type="button"
                aria-pressed={category === 'all'}
                onClick={() => setCategory('all')}
              >
                All<small>सभी</small>
              </button>
              {categories.map(([name, count]) => (
                <button
                  className={`audience-chip${category === name ? ' audience-chip--active' : ''}`}
                  type="button"
                  key={name}
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {capitalizeCategory(name)}<small>{count}</small>
                </button>
              ))}
            </div>

            <div className="filter-row">
              <label className="state-select">
                <span className="state-select__label">State</span>
                <select value={state} onChange={(event) => setState(event.target.value as StateFilter)}>
                  <option value="all">All states · सभी राज्य</option>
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
              {(state !== 'all' || targetGroup !== 'all' || category !== 'all' || search) && (
                <button
                  className="reset-filters"
                  type="button"
                  onClick={() => { setState('all'); setTargetGroup('all'); setCategory('all'); setSearch(''); }}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <p className="feed-results-bar" aria-live="polite">
            <strong>{rules.length}</strong> updates found
            {feed.rules.loading ? ' · loading…' : ''}
          </p>

          {notice && !feed.rules.loading && (
            <div className="degraded-notice" role="alert">
              <Info size={22} aria-hidden="true" />
              <div>
                <strong>{notice.title}</strong>
                <p>{notice.body}</p>
                <p className="degraded-notice__hindi">{notice.hindi}</p>
                <button className="button button-outline" type="button" onClick={feed.reload}>
                  <RotateCcw size={20} aria-hidden="true" /> Try again
                </button>
              </div>
            </div>
          )}

          {feed.rules.loading ? (
            <div className="rules-grid">
              {Array.from({ length: 3 }, (_, i) => (
                <div className="skeleton-card" key={i}>
                  <span className="skeleton skeleton-line skeleton-line--lg" style={{ width: '70%' }} />
                  <span className="skeleton skeleton-line" style={{ width: '45%' }} />
                  <span className="skeleton skeleton-line skeleton-line--sm" style={{ width: '95%' }} />
                  <span className="skeleton skeleton-line skeleton-line--sm" style={{ width: '70%' }} />
                </div>
              ))}
            </div>
          ) : rules.length > 0 ? (
            <div className="rules-grid">
              {rules.map((rule) => (
                <RuleCard key={rule.id} rule={rule} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <FileText size={30} aria-hidden="true" />
              <h3>No updates match these filters</h3>
              <p>Try a different keyword, category or state.</p>
              <button
                className="button button-outline"
                type="button"
                onClick={() => { setState('all'); setTargetGroup('all'); setCategory('all'); setSearch(''); }}
              >
                <RotateCcw size={18} aria-hidden="true" /> Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
