import { ArrowUpRight, MoveUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { STATES } from '../data/catalog';
import { AppLink } from '../lib/router';
import type { StateInfo } from '../types';

interface StateRailProps {
  activeState?: StateInfo['id'];
  compact?: boolean;
}

export function StateRail({ activeState, compact = false }: StateRailProps) {
  return (
    <section className={`state-section${compact ? ' state-section--compact' : ''}`} id="states" aria-labelledby="state-section-title">
      <div className="container">
        <div className="state-section__heading">
          <div>
            <div className="section-kicker"><span className="kicker-dot" />FIVE STATE HUBS</div>
            <h2 id="state-section-title">Start close to <span>home.</span></h2>
          </div>
          <p>Choose a state to explore programmes and guidance with local context.</p>
        </div>
        <div className="state-grid">
          {STATES.map((state, index) => (
            <AppLink
              className={`state-card${activeState === state.id ? ' state-card--active' : ''}`}
              to={state.route}
              key={state.id}
              style={{ '--state-accent': state.accent, '--state-index': index } as CSSProperties}
              aria-current={activeState === state.id ? 'page' : undefined}
            >
              <span className="state-card__monogram">{state.abbreviation}</span>
              <span className="state-card__copy">
                <strong>{state.name}</strong>
                <small>{activeState === state.id ? 'You are here' : 'Explore state hub'}</small>
              </span>
              <span className="state-card__arrow" aria-hidden="true"><ArrowUpRight size={16} /></span>
            </AppLink>
          ))}
        </div>
        {!compact && (
          <div className="state-section__note">
            <MoveUpRight size={15} aria-hidden="true" />
            <span>More state hubs are on the way.</span>
          </div>
        )}
      </div>
    </section>
  );
}
