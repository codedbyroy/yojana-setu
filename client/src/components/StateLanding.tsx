import { ArrowLeft, ArrowUpRight, MapPin, Sparkles } from 'lucide-react';
import type { CSSProperties } from 'react';
import { ExploreSection } from './ExploreSection';
import { StateRail } from './StateRail';
import { AppLink, scrollToSection } from '../lib/router';
import { getStateInfo } from '../data/catalog';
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
      <section className={`state-hero state-hero--${state.id}`} aria-labelledby="state-hero-title" style={{ '--state-accent': state.accent } as CSSProperties}>
        <div className="container">
          <nav className="state-breadcrumb" aria-label="Breadcrumb">
            <AppLink to="/"><ArrowLeft size={14} aria-hidden="true" />National hub</AppLink>
            <span aria-hidden="true">/</span>
            <span aria-current="page">State hub</span>
          </nav>
          <div className="state-hero__layout">
            <div className="state-hero__copy">
              <div className="hero-eyebrow"><span className="hero-eyebrow__dot" />{state.region.toUpperCase()} · STATE HUB</div>
              <h1 id="state-hero-title">A clearer way<br />to <em>move forward.</em></h1>
              <p>{state.description}</p>
              <div className="hero-actions">
                <button className="button button-primary" type="button" onClick={() => onCheckEligibility({ stateCode: state.id })}>
                  <Sparkles size={16} />Check for my schemes<ArrowUpRight size={16} />
                </button>
                <a className="hero-text-link" href="#explore" onClick={(event) => { event.preventDefault(); scrollToSection('explore'); }}>Browse {state.abbreviation} schemes <ArrowUpRight size={15} /></a>
              </div>
            </div>
            <div className="state-feature-card">
              <div className="state-feature-card__top">
                <span className="state-feature-card__label"><MapPin size={13} /> YOUR STATE HUB</span>
                <span className="state-feature-card__mark">{state.abbreviation}</span>
              </div>
              <div className="state-feature-card__content">
                <span className="state-feature-card__mini">A GOOD PLACE TO BEGIN</span>
                <h2>{state.name}</h2>
                <p>Explore schemes, understand the next steps and check what could be relevant to you.</p>
              </div>
              <div className="state-feature-card__bottom"><span className="state-feature-card__dot" />Connected to the National Hub <ArrowUpRight size={15} /></div>
              <span className="state-feature-card__ornament" aria-hidden="true">✳</span>
            </div>
          </div>
        </div>
      </section>
      <StateRail activeState={state.id} compact />
      <ExploreSection initialState={state.id} onCheckEligibility={onCheckEligibility} />
    </>
  );
}
