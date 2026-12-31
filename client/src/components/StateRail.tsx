import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { REGIONS, getStateInfo, statesInRegion } from '../data/catalog';
import { REGION_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { AppLink } from '../lib/router';
import type { StateInfo } from '../types';

interface StateRailProps {
  activeState?: StateInfo['id'];
  compact?: boolean;
}

export function StateRail({ activeState, compact = false }: StateRailProps) {
  const activeRegion = compact ? getStateInfo(activeState)?.region : undefined;
  const regions = activeRegion ? [activeRegion] : REGIONS;
  return (
    <section className="state-section" id="states" aria-labelledby="state-section-title">
      <div className="container">
        <h2 id="state-section-title" className="section-title">Choose your state</h2>
        <p className="section-sub">अपना राज्य चुनें — वहाँ की योजनाएँ देखें।</p>

        {regions.map((region) => (
          <div className="state-group" key={region}>
            <h3 className="state-group__title">
              {region}
              <small>{REGION_LOCAL_NAME[region]}</small>
              <span className="state-group__count">{statesInRegion(region).length}</span>
            </h3>
            <div className="state-grid">
              {statesInRegion(region).map((state) => (
                <AppLink
                  className={`state-card${activeState === state.id ? ' state-card--active' : ''}`}
                  to={state.route}
                  key={state.id}
                  style={{ '--state-accent': state.accent } as CSSProperties}
                  aria-current={activeState === state.id ? 'page' : undefined}
                >
                  <span className="state-card__monogram" aria-hidden="true">{state.abbreviation}</span>
                  <span className="state-card__copy">
                    <strong>{state.name}</strong>
                    <em>{STATE_LOCAL_NAME[state.id]}</em>
                    <small className="state-card__cta-label">{activeState === state.id ? 'You are here' : 'See schemes'}</small>
                  </span>
                  <span className="state-card__arrow" aria-hidden="true"><ArrowRight size={26} /></span>
                </AppLink>
              ))}
            </div>
          </div>
        ))}

        {compact ? (
          <p className="state-section__note">
            <AppLink to="/states">See all 28 states and 8 union territories<small>सभी राज्य और केंद्र शासित प्रदेश</small><ArrowRight size={18} aria-hidden="true" /></AppLink>
          </p>
        ) : (
          <p className="state-section__note">
            All 28 states and 8 union territories are covered. Central schemes are listed on every
            state page, because they apply everywhere in India.
          </p>
        )}
      </div>
    </section>
  );
}
