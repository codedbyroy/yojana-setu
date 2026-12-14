import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import type { CSSProperties } from 'react';
import { ExploreSection } from './ExploreSection';
import { StateRail } from './StateRail';
import { PageContainer } from './PageContainer';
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
      <section className="state-hero page-section" aria-labelledby="state-hero-title" style={{ '--state-accent': state.accent } as CSSProperties}>
        <PageContainer>
          <AppLink className="state-breadcrumb" to="/">
            <ArrowLeft size={20} aria-hidden="true" />
            <span>All states<small>सभी राज्य</small></span>
          </AppLink>

          <span className="state-hero__monogram" aria-hidden="true">{state.abbreviation}</span>
          <h1 id="state-hero-title">{state.name}</h1>
          <p className="state-hero__local">{STATE_LOCAL_NAME[state.id]}</p>
          <p className="state-hero__sub">Schemes for people living in {state.name}. Tap below to check which ones fit you.</p>
          <p className="state-hero__sub-local">यहाँ की योजनाएँ देखें और जानें कि कौन सी आपके लिए हो सकती हैं।</p>

          <button className="button button-primary button-xl" type="button" onClick={() => onCheckEligibility({ stateCode: state.id })}>
            <Search size={24} aria-hidden="true" />
            Check my eligibility
            <small>मेरी पात्रता जाँचें</small>
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </PageContainer>
      </section>

      <StateRail activeState={state.id} compact />
      <ExploreSection initialState={state.id} onCheckEligibility={onCheckEligibility} />
    </>
  );
}

export default StateLanding;
