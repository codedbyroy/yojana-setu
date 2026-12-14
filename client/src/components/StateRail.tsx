import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { STATE_GROUPS } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import { AppLink } from '../lib/router';
import { PageContainer } from './PageContainer';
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
  const regionCount = STATE_GROUPS.states.length + STATE_GROUPS.uts.length;

  return (
    <section className="state-section state-rail page-section scroll-mt-24" id="states" aria-labelledby="state-section-title">
      <PageContainer>
        <div className="state-rail__intro">
          <h2 id="state-section-title" className="section-title section-heading">States &amp; UTs ({regionCount})</h2>
          {!compact && <p className="section-sub">Choose a state or union territory · अपना राज्य या केंद्र शासित प्रदेश चुनें।</p>}
        </div>

        <div className="state-rail__search" role="search">
          <Search size={22} aria-hidden="true" />
          <label className="sr-only" htmlFor="state-rail-search">Search jurisdictions · राज्य खोजें</label>
          <input
            id="state-rail-search"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={matchCount > 0}
            aria-controls={matchCount > 0 ? 'state-rail-options' : undefined}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' && matchCount > 0) {
                event.preventDefault();
                document.querySelector<HTMLElement>('#state-rail-options [role="option"]')?.focus();
              }
            }}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name · नाम से खोजें"
          />
          {search && (
            <button className="state-rail__clear" type="button" onClick={() => setSearch('')} aria-label="Clear search · खोज मिटाएँ">
              ×
            </button>
          )}
        </div>

        {matchCount > 0 ? (
          <div className="state-rail__groups" id="state-rail-options" role="listbox" aria-label="States and Union Territories">
            {groups.filter((group) => group.items.length > 0).map((group) => (
              <section className="state-rail__group" key={group.id} role="group" aria-labelledby={`state-rail-${group.id}`}>
                <h3 className="state-rail__group-title" id={`state-rail-${group.id}`}>
                  {group.label}<span>{group.localLabel}</span>
                </h3>
                <div className="state-rail__chips">
                  {group.items.map((state) => (
                    <AppLink
                      className={`state-rail__chip${activeState === state.id ? ' state-rail__chip--active' : ''}`}
                      to={state.route}
                      key={state.id}
                      role="option"
                      aria-selected={activeState === state.id}
                      aria-current={activeState === state.id ? 'page' : undefined}
                    >
                      <span className="state-rail__chip-name">{state.name}</span>
                      <span className="state-rail__chip-local">{STATE_LOCAL_NAME[state.id]}</span>
                      {activeState === state.id && <Check className="state-rail__chip-check" size={18} aria-hidden="true" />}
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
      </PageContainer>
    </section>
  );
}
