import { CheckCircle2, Search } from 'lucide-react';
import { ExploreSection } from '../components/ExploreSection';
import { HowItWorks } from '../components/HowItWorks';
import { StateRail } from '../components/StateRail';
import type { OpenEligibility } from '../types';

export function NationalHub({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return (
    <>
      <section className="hero hero--quick" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <h1 id="hero-title">Find schemes for you.</h1>
          <p className="hero__hindi">आपके लिए सरकारी योजनाएँ — आसान भाषा में।</p>

          <p className="hero__sub">
            Choose your state, who it is for, age and yearly income. See possible matches and the official next step.
          </p>

          <div className="hero__actions">
            <button className="button button-primary button-xl" type="button" onClick={() => onCheckEligibility()}>
              <Search size={23} aria-hidden="true" />
              Find my schemes
              <small>मेरी योजनाएँ खोजें · About 10 seconds</small>
            </button>
          </div>

          <ul className="hero__facts">
            <li><CheckCircle2 size={19} aria-hidden="true" /> Free · No account · English / हिन्दी</li>
          </ul>
        </div>
      </section>

      <StateRail />
      <HowItWorks />
      <ExploreSection onCheckEligibility={onCheckEligibility} />

      <section className="closing-section">
        <div className="container closing-card">
          <div className="closing-card__copy">
            <h2>Not sure where to start?</h2>
            <p className="closing-card__hindi">समझ नहीं आ रहा कहाँ से शुरू करें?</p>
            <p>Four quick answers show possible matches, why they may fit and where to take the official next step.</p>
          </div>
          <button className="button button-light button-xl" type="button" onClick={() => onCheckEligibility()}>
            <Search size={23} aria-hidden="true" />
            Find my schemes
            <small>मेरी योजनाएँ खोजें</small>
          </button>
        </div>
      </section>
    </>
  );
}
