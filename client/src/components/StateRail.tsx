import { useState } from 'react';
import { Search } from 'lucide-react';
import { STATE_GROUPS } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import { AppLink } from '../lib/router';
import type { StateInfo } from '../types';

interface StateRailProps {
  activeState?: StateInfo['id'];
  compact?: boolean;
}

export function StateRail({ activeState, compact = false }: StateRailProps) {
  const [search, setSearch] = useState('');
  const needle = search.trim().toLocaleLowerCase();
  const matchesSearch = (state: StateInfo) => !needle
    || `${state.name} ${state.abbreviation} ${state.id} ${STATE_LOCAL_NAME[state.id]}`.toLocaleLowerCase().includes(needle);
  const groups = [
    { id: 'states', label: 'States', localLabel: 'राज्य', items: STATE_GROUPS.states.filter(matchesSearch) },
    { id: 'uts', label: 'Union Territories', localLabel: 'केंद्र शासित प्रदेश', items: STATE_GROUPS.uts.filter(matchesSearch) },
  ];
  const matchCount = groups.reduce((total, group) => total + group.items.length, 0);

  return (
    <section className="state-section state-rail" id="states" aria-labelledby="state-section-title">
      <div className="container">
        <div className="state-rail__intro">
          <h2 id="state-section-title" className="section-title">Choose a state or union territory</h2>
          {!compact && <p className="section-sub">अपना राज्य या केंद्र शासित प्रदेश चुनें।</p>}
        </div>

        <label className="state-rail__search">
          <Search size={22} aria-hidden="true" />
          <span className="sr-only">Search jurisdictions · राज्य खोजें</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name · नाम से खोजें"
          />
          {search && (
            <button className="state-rail__clear" type="button" onClick={() => setSearch('')} aria-label="Clear search · खोज मिटाएँ">
              ×
            </button>
          )}
        </label>

        {matchCount > 0 ? (
          <div className="state-rail__groups">
            {groups.filter((group) => group.items.length > 0).map((group) => (
              <section className="state-rail__group" key={group.id} aria-labelledby={`state-rail-${group.id}`}>
                <h3 className="state-rail__group-title" id={`state-rail-${group.id}`}>
                  {group.label}<span>{group.localLabel}</span>
                </h3>
                <div className="state-rail__chips">
                  {group.items.map((state) => (
                    <AppLink
                      className={`state-rail__chip${activeState === state.id ? ' state-rail__chip--active' : ''}`}
                      to={state.route}
                      key={state.id}
                      aria-current={activeState === state.id ? 'page' : undefined}
                    >
                      <span className="state-rail__chip-name">{state.name}</span>
                      <span className="state-rail__chip-local">{STATE_LOCAL_NAME[state.id]}</span>
                    </AppLink>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <p className="state-rail__empty" role="status">
            No matching jurisdictions.<small>कोई मेल खाता राज्य नहीं मिला।</small>
          </p>
        )}
      </div>
    </section>
  );
}
