import { ArrowRight, CheckCircle2, IndianRupee, ListChecks, Search } from 'lucide-react';
import { ExploreSection } from '../components/ExploreSection';
import { HowItWorks } from '../components/HowItWorks';
import { StateRail } from '../components/StateRail';
import type { OpenEligibility } from '../types';

export function NationalHub({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <p className="hero__kicker">
            <IndianRupee size={20} aria-hidden="true" />
            Government schemes, explained simply
          </p>

          <h1 id="hero-title">
            Find the help
            <br />
            you deserve.
          </h1>
          <p className="hero__hindi">आपके हक़ की सरकारी योजनाएँ — आसान भाषा में।</p>

          <p className="hero__sub">
            Answer four quick questions — state, who it is for, age and income — and see which schemes may fit you. No account, nothing to pay.
          </p>

          <div className="hero__actions">
            <button className="button button-primary button-xl" type="button" onClick={() => onCheckEligibility()}>
              <Search size={24} aria-hidden="true" />
              Check my eligibility
              <small>मेरी पात्रता जाँचें</small>
            </button>
            <a className="button button-outline button-xl" href="#states">
              Choose my state
              <small>अपना राज्य चुनें</small>
            </a>
          </div>

          <ul className="hero__facts">
            <li><CheckCircle2 size={22} aria-hidden="true" /> No account needed</li>
            <li><CheckCircle2 size={22} aria-hidden="true" /> Takes about a minute</li>
            <li><CheckCircle2 size={22} aria-hidden="true" /> Works on a phone</li>
            <li><CheckCircle2 size={22} aria-hidden="true" /> 28 states &amp; 8 UTs</li>
          </ul>
        </div>
      </section>

      <HowItWorks />
      <StateRail />
      <ExploreSection onCheckEligibility={onCheckEligibility} />

      <section className="closing-section">
        <div className="container closing-card">
          <div className="closing-card__copy">
            <h2>Not sure where to start?</h2>
            <p className="closing-card__hindi">समझ नहीं आ रहा कहाँ से शुरू करें?</p>
            <p>
              Answer four quick questions — state, who it is for, age and income. Work and gender are optional.
              We show the schemes that may fit you and the reasons the others do not.
            </p>
          </div>
          <button className="button button-light button-xl" type="button" onClick={() => onCheckEligibility()}>
            <ListChecks size={24} aria-hidden="true" />
            Start the check
            <small>जाँच शुरू करें</small>
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </div>
      </section>
    </>
  );
}
