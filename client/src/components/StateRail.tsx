import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { STATES } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import { AppLink } from '../lib/router';
import type { StateInfo } from '../types';

interface StateRailProps {
  activeState?: StateInfo['id'];
  compact?: boolean;
}

export function StateRail({ activeState, compact = false }: StateRailProps) {
  return (
    <section className="state-section" id="states" aria-labelledby="state-section-title">
      <div className="container">
        <h2 id="state-section-title" className="section-title">Choose your state</h2>
        <p className="section-sub">अपना राज्य चुनें — वहाँ की योजनाएँ देखें।</p>

        <div className="state-grid">
          {STATES.map((state) => (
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
                <small>{activeState === state.id ? 'You are here' : 'See schemes'}</small>
                <em className="state-card__action-local">{activeState === state.id ? 'आप यहाँ हैं' : 'योजनाएँ देखें'}</em>
              </span>
              <span className="state-card__arrow" aria-hidden="true"><ArrowRight size={26} /></span>
            </AppLink>
          ))}
        </div>

        {!compact && (
          <p className="state-section__note">
            More states are being added. Until then, national schemes apply everywhere.
            <small>और राज्य जुड़ रहे हैं। अभी राष्ट्रीय योजनाएँ सभी के लिए हैं।</small>
          </p>
        )}
      </div>
    </section>
  );
}
