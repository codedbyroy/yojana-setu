import { ArrowDown, ArrowUpRight, BadgeCheck, BookOpen, CircleCheck, Landmark, Leaf, Sparkles, UsersRound } from 'lucide-react';
import { ExploreSection } from '../components/ExploreSection';
import { scrollToSection } from '../lib/router';
import { HowItWorks } from '../components/HowItWorks';
import { StateRail } from '../components/StateRail';
import type { OpenEligibility } from '../types';

export function NationalHub({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return (
    <>
      <section className="hero-section" aria-labelledby="hero-title">
        <div className="hero-grain" aria-hidden="true" />
        <div className="container hero-section__layout">
          <div className="hero-copy">
            <div className="hero-eyebrow"><span className="hero-eyebrow__dot" />GOVERNMENT SUPPORT, MADE CLEARER</div>
            <h1 id="hero-title">Find the support<br />you <em>deserve.</em></h1>
            <p className="hero-copy__body">India’s schemes and public updates, brought into one calmer place. Find a starting point that fits your life and your state.</p>
            <div className="hero-actions">
              <button className="button button-primary hero-primary" type="button" onClick={() => onCheckEligibility()}>
                <Sparkles size={16} aria-hidden="true" />Check my eligibility<ArrowUpRight size={16} aria-hidden="true" />
              </button>
              <a className="hero-text-link" href="#explore" onClick={(event) => { event.preventDefault(); scrollToSection('explore'); }}>Explore schemes <ArrowDown size={15} aria-hidden="true" /></a>
            </div>
            <div className="hero-trust-row">
              <div className="trust-avatars" aria-hidden="true"><span>F</span><span>S</span><span>W</span><span>+</span></div>
              <div><strong>Made for real life.</strong><span>Useful support, without the guesswork.</span></div>
            </div>
          </div>

          <div className="hero-visual" aria-label="A snapshot of the YojanaSetu benefit discovery experience">
            <div className="hero-visual__ring hero-visual__ring--one" />
            <div className="hero-visual__ring hero-visual__ring--two" />
            <div className="hero-visual__star hero-visual__star--one">✳</div>
            <div className="hero-visual__star hero-visual__star--two">✳</div>
            <div className="snapshot-card">
              <div className="snapshot-card__header">
                <span className="snapshot-brand"><span>Y</span> YOJANASETU</span>
                <span className="snapshot-secure"><BadgeCheck size={13} /> CLEAR & PRIVATE</span>
              </div>
              <div className="snapshot-card__body">
                <span className="snapshot-label">A BETTER WAY TO BEGIN</span>
                <h2>One clear path<br />to <span>what’s next.</span></h2>
                <p>Explore the schemes and updates that could make a difference.</p>
                <div className="snapshot-route">
                  <span className="snapshot-route__icon"><CircleCheck size={19} /></span>
                  <span><small>YOUR FIRST STEP</small><strong>Check what may fit</strong></span>
                  <ArrowUpRight size={16} className="snapshot-route__arrow" />
                </div>
              </div>
              <div className="snapshot-card__footer"><span>01 <i /> 03</span><span>Simple. Helpful. Yours.</span></div>
            </div>
            <div className="float-note float-note--top">
              <span className="float-note__icon float-note__icon--green"><Landmark size={16} /></span>
              <span><small>IN ONE PLACE</small><strong>State + central schemes</strong></span>
            </div>
            <div className="float-note float-note--bottom">
              <span className="float-note__icon float-note__icon--gold"><Leaf size={16} /></span>
              <span><small>MADE FOR YOUR NEEDS</small><strong>Find a relevant next step</strong></span>
            </div>
            <div className="hero-visual__caption"><span />Built to help you move forward</div>
          </div>
        </div>
        <div className="hero-bottom container">
          <span className="hero-bottom__line" />
          <span>Local insight, national reach</span>
          <span className="hero-bottom__divider" />
          <span>Five state hubs to explore</span>
          <span className="hero-bottom__spacer" />
          <span className="hero-bottom__icon"><BookOpen size={15} /></span>
          <span>Knowledge for your next step</span>
        </div>
      </section>

      <HowItWorks />
      <StateRail />
      <ExploreSection onCheckEligibility={onCheckEligibility} />

      <section className="closing-section">
        <div className="container closing-card">
          <div className="closing-card__decor" aria-hidden="true"><span /><span /><span /></div>
          <div className="closing-card__icon"><UsersRound size={20} /></div>
          <div className="closing-card__copy">
            <div className="section-kicker section-kicker--light"><span className="kicker-dot" />YOUR NEXT STEP STARTS HERE</div>
            <h2>Good support should be<br />easier to <em>find.</em></h2>
            <p>Start with a few simple details. No account, no long forms—just a clearer place to begin.</p>
          </div>
          <button className="button button-light" type="button" onClick={() => onCheckEligibility()}>
            Check my eligibility <ArrowUpRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
}
