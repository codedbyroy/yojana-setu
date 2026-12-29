import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import type { CSSProperties } from 'react';
import { ExploreSection } from './ExploreSection';
import { StateRail } from './StateRail';
import { AppLink } from '../lib/router';
import { getStateInfo } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import type { OpenEligibility, StateId } from '../types';

interface StateLandingProps {
  stateId: StateId;
  onCheckEligibility: OpenEligibility;
}

export function StateLanding({ stateId, onCheckEligibility }: StateLandingProps) {
  const state = getStateInfo(stateId);
  if (!state) return null;

  return (
    <>
      <section className="state-hero" aria-labelledby="state-hero-title" style={{ '--state-accent': state.accent } as CSSProperties}>
        <div className="container">
          <AppLink className="state-breadcrumb" to="/states">
            <ArrowLeft size={20} aria-hidden="true" />
            All states
          </AppLink>

          <span className="state-hero__monogram" aria-hidden="true">{state.abbreviation}</span>
          <h1 id="state-hero-title">{state.name}</h1>
          <p className="state-hero__local">{STATE_LOCAL_NAME[state.id]}</p>
          <p className="state-hero__sub">See schemes for {state.name}. Four quick answers show possible matches and official next steps.</p>

          <button className="button button-primary button-xl state-hero__cta" type="button" onClick={() => onCheckEligibility({ stateCode: state.id })}>
            <Search size={24} aria-hidden="true" />
            <span className="state-hero__cta-label">Check my eligibility</span>
            <small>मेरी पात्रता जाँचें</small>
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </div>
      </section>

      <StateRail activeState={state.id} compact />
      <ExploreSection initialState={state.id} onCheckEligibility={onCheckEligibility} />
    </>
  );
}
