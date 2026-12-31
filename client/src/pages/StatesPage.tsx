import { useMemo, useState } from 'react';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import type { CSSProperties } from 'react';
import { REGIONS, statesInRegion } from '../data/catalog';
import { REGION_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { AppLink } from '../lib/router';

export function StatesPage() {
  const [query, setQuery] = useState('');

  const groups = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return REGIONS.map((region) => ({
      region,
      states: statesInRegion(region).filter((state) => {
        if (!normalized) return true;
        return (
          state.name.toLowerCase().includes(normalized)
          || state.id.includes(normalized)
          || STATE_LOCAL_NAME[state.id].toLowerCase().includes(normalized)
        );
      }),
    })).filter((group) => group.states.length > 0);
  }, [query]);

  const total = groups.reduce((count, group) => count + group.states.length, 0);

  return (
    <>
      <section className="page-hero" aria-labelledby="states-title">
        <div className="container">
          <h1 id="states-title">States &amp; UTs directory</h1>
          <p className="page-hero__sub">
            All 28 states and 8 union territories. Pick one to see its schemes and official next steps.
          </p>
          <label className="search-field search-field--page">
            <Search size={24} aria-hidden="true" />
            <span className="sr-only">Search states</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search: Karnataka, delhi, कर्नाटक"
            />
            {query && <button className="search-clear" type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
          </label>
        </div>
      </section>

      <section className="states-directory" aria-labelledby="states-directory-title">
        <div className="container">
          <h2 id="states-directory-title" className="section-title">
            {total} {total === 1 ? 'jurisdiction' : 'jurisdictions'}
          </h2>
          {groups.map((group) => (
            <div className="state-group" key={group.region}>
              <h3 className="state-group__title">
                <MapPin size={18} aria-hidden="true" />
                {group.region}
                <small>{REGION_LOCAL_NAME[group.region]}</small>
                <span className="state-group__count">{group.states.length}</span>
              </h3>
              <div className="state-grid">
                {group.states.map((state) => (
                  <AppLink
                    className="state-card"
                    to={state.route}
                    key={state.id}
                    style={{ '--state-accent': state.accent } as CSSProperties}
                  >
                    <span className="state-card__monogram" aria-hidden="true">{state.abbreviation}</span>
                    <span className="state-card__copy">
                      <strong>{state.name}</strong>
                      <em>{STATE_LOCAL_NAME[state.id]}</em>
                      <small className="state-card__cta-label">See schemes</small>
                    </span>
                    <span className="state-card__arrow" aria-hidden="true"><ArrowRight size={26} /></span>
                  </AppLink>
                ))}
              </div>
            </div>
          ))}
          {total === 0 && (
            <div className="empty-state">
              <MapPin size={30} aria-hidden="true" />
              <h3>No state matches “{query}”</h3>
              <p>Try a shorter search, or a different spelling.</p>
              <button className="button button-outline" type="button" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
