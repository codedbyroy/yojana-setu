import { useEffect, useState, type KeyboardEvent } from 'react';
import { Check, Search } from 'lucide-react';
import { STATE_GROUPS } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import { useStateSchemeCounts } from '../hooks/useStateSchemeCounts';
import { AppLink } from '../lib/router';
import { PageContainer } from './PageContainer';
import type { StateInfo } from '../types';

interface StateRailProps {
  activeState?: StateInfo['id'];
  compact?: boolean;
}

type RegionGroup = 'states' | 'uts';
type JurisdictionView = 'national' | 'regions';

export function StateRail({ activeState, compact = false }: StateRailProps) {
  const [search, setSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState<RegionGroup>(() => (
    activeState && STATE_GROUPS.uts.some((state) => state.id === activeState) ? 'uts' : 'states'
  ));
  const [jurisdictionView, setJurisdictionView] = useState<JurisdictionView>(() => (
    activeState || (typeof window !== 'undefined' && window.location.hash === '#states') ? 'regions' : 'national'
  ));
  const { stateCounts, stateCountsReady, stateCountsAvailable } = useStateSchemeCounts();
  const needle = search.trim().toLocaleLowerCase();
  const matchesSearch = (state: StateInfo) => !needle
    || `${state.name} ${state.abbreviation} ${state.id} ${STATE_LOCAL_NAME[state.id]}`.toLocaleLowerCase().includes(needle);
  const group = activeGroup === 'states'
    ? { id: 'states', label: 'States', localLabel: 'राज्य', items: STATE_GROUPS.states.filter(matchesSearch) }
    : { id: 'uts', label: 'Union Territories', localLabel: 'केंद्र शासित प्रदेश', items: STATE_GROUPS.uts.filter(matchesSearch) };
  const regionCount = STATE_GROUPS.states.length + STATE_GROUPS.uts.length;

  useEffect(() => {
    if (!activeState) return;
    setJurisdictionView('regions');
    setActiveGroup(STATE_GROUPS.uts.some((state) => state.id === activeState) ? 'uts' : 'states');
  }, [activeState]);

  useEffect(() => {
    const updateJurisdictionView = () => {
      setJurisdictionView(activeState || window.location.hash === '#states' ? 'regions' : 'national');
    };
    window.addEventListener('hashchange', updateJurisdictionView);
    return () => window.removeEventListener('hashchange', updateJurisdictionView);
  }, [activeState]);

  function onGroupTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentGroup: RegionGroup) {
    let nextGroup = currentGroup;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      nextGroup = currentGroup === 'states' ? 'uts' : 'states';
    } else if (event.key === 'Home') {
      nextGroup = 'states';
    } else if (event.key === 'End') {
      nextGroup = 'uts';
    } else {
      return;
    }
    event.preventDefault();
    setActiveGroup(nextGroup);
    document.getElementById(`state-rail-tab-${nextGroup}`)?.focus();
  }

  return (
    <section className="state-section state-rail page-section scroll-mt-24" id="states" aria-labelledby="state-section-title">
      <PageContainer>
        <div className="state-rail__switch-row">
          <div className="state-rail__intro">
            <h2 id="state-section-title" className="section-title section-heading">Explore by jurisdiction</h2>
            {!compact && <p className="section-sub">Choose a state or union territory · अपना राज्य या केंद्र शासित प्रदेश चुनें।</p>}
          </div>
          <nav className="jurisdiction-segment" aria-label="Browse by jurisdiction">
            <AppLink
              className={`jurisdiction-segment__option${jurisdictionView === 'national' ? ' is-active' : ''}`}
              to="/"
              aria-current={jurisdictionView === 'national' ? 'page' : undefined}
              onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                setJurisdictionView('national');
                const url = new URL(window.location.href);
                url.hash = '';
                window.history.replaceState(window.history.state, '', url.toString());
              }}
            >
              National
            </AppLink>
            <a
              className={`jurisdiction-segment__option${jurisdictionView === 'regions' ? ' is-active' : ''}`}
              href="#states"
              aria-current={jurisdictionView === 'regions' ? 'page' : undefined}
              onClick={(event) => {
                if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                  setJurisdictionView('regions');
                }
              }}
            >
              States &amp; UTs ({regionCount})
            </a>
          </nav>
        </div>

        <div className="state-rail__search" role="search">
          <Search size={22} aria-hidden="true" />
          <label className="sr-only" htmlFor="state-rail-search">Search jurisdictions · राज्य खोजें</label>
          <input
            id="state-rail-search"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={group.items.length > 0}
            aria-controls={group.items.length > 0 ? 'state-rail-options' : undefined}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' && group.items.length > 0) {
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

        <div className="state-rail__group-tabs" role="tablist" aria-label="Choose States or Union Territories">
          <button
            id="state-rail-tab-states"
            className={`state-rail__group-tab${activeGroup === 'states' ? ' is-active' : ''}`}
            type="button"
            role="tab"
            aria-selected={activeGroup === 'states'}
            aria-controls="state-rail-results"
            tabIndex={activeGroup === 'states' ? 0 : -1}
            onClick={() => setActiveGroup('states')}
            onKeyDown={(event) => onGroupTabKeyDown(event, 'states')}
          >
            States ({STATE_GROUPS.states.length})
          </button>
          <button
            id="state-rail-tab-uts"
            className={`state-rail__group-tab${activeGroup === 'uts' ? ' is-active' : ''}`}
            type="button"
            role="tab"
            aria-selected={activeGroup === 'uts'}
            aria-controls="state-rail-results"
            tabIndex={activeGroup === 'uts' ? 0 : -1}
            onClick={() => setActiveGroup('uts')}
            onKeyDown={(event) => onGroupTabKeyDown(event, 'uts')}
          >
            Union Territories ({STATE_GROUPS.uts.length})
          </button>
        </div>

        <div
          className="state-rail__tabpanel"
          id="state-rail-results"
          role="tabpanel"
          aria-labelledby={`state-rail-tab-${activeGroup}`}
        >
          {group.items.length > 0 ? (
            <div
              className="state-rail__groups"
              id="state-rail-options"
              role="listbox"
              aria-label={group.label}
              aria-busy={!stateCountsReady}
            >
              <section className="state-rail__group" role="group" aria-labelledby={`state-rail-${group.id}`}>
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
                      {stateCountsReady && stateCountsAvailable ? (
                        <span className="state-rail__chip-count" title={`${stateCounts[state.id]} schemes listed`}>
                          <strong>{stateCounts[state.id]}</strong><span>schemes</span>
                        </span>
                      ) : (
                        <span className="state-rail__chip-count">
                          <span aria-hidden="true">{stateCountsReady ? '—' : '…'}</span>
                          <span className="sr-only">
                            {stateCountsReady ? 'Scheme count unavailable' : 'Loading scheme count'}
                          </span>
                        </span>
                      )}
                      {activeState === state.id && (
                        <span className="state-rail__chip-check">
                          <Check size={14} aria-hidden="true" />
                          <span className="sr-only">Selected</span>
                        </span>
                      )}
                    </AppLink>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <p className="state-rail__empty" role="status">
              No matching {group.label.toLocaleLowerCase()}.<small>कोई मेल खाता राज्य नहीं मिला।</small>
            </p>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
