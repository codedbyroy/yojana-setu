import { useState } from 'react';
import { ArrowRight, CheckCircle2, ListChecks } from 'lucide-react';
import { ExploreSection } from '../components/ExploreSection';
import { HowItWorks } from '../components/HowItWorks';
import { StateRail } from '../components/StateRail';
import { PageContainer } from '../components/PageContainer';
import type { OpenEligibility } from '../types';

export function NationalHub({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  const [exploreTab, setExploreTab] = useState<'schemes' | 'rules'>('schemes');

  return (
    <>
      <section className="hero page-section" aria-labelledby="hero-title">
        <PageContainer className="hero__inner">
          <h1 id="hero-title" className="display-heading">
            Find the help
            <br />
            you deserve.
          </h1>
          <p className="hero__hindi">आपके हक़ की सरकारी योजनाएँ — आसान भाषा में।</p>

          <div className="hero__actions">
            <a className="button button-primary" href="#explore" onClick={() => setExploreTab('schemes')}>
              Browse schemes<small>योजनाएँ देखें</small>
              <ArrowRight size={20} aria-hidden="true" />
            </a>
            <a className="button button-ghost" href="#explore" onClick={() => setExploreTab('rules')}>
              View rules hub<small>नियम और अपडेट देखें</small>
            </a>
          </div>

          <ul className="hero__facts">
            <li><CheckCircle2 size={22} aria-hidden="true" /><span>No account needed<small>खाता ज़रूरी नहीं</small></span></li>
            <li><CheckCircle2 size={22} aria-hidden="true" /><span>Takes one minute<small>एक मिनट में</small></span></li>
            <li><CheckCircle2 size={22} aria-hidden="true" /><span>Works on a phone<small>फोन पर चलता है</small></span></li>
          </ul>
        </PageContainer>
      </section>

      <HowItWorks />
      <StateRail />
      <ExploreSection initialTab={exploreTab} onCheckEligibility={onCheckEligibility} />

      <section className="closing-section page-section">
        <PageContainer className="closing-card">
          <div className="closing-card__copy">
            <h2 className="section-heading">Not sure where to start?</h2>
            <p className="closing-card__hindi">समझ नहीं आ रहा कहाँ से शुरू करें?</p>
            <p>
              Answer three simple questions. We show the schemes that may fit you and the reasons
              the others do not.
            </p>
          </div>
          <button className="button button-light button-xl" type="button" onClick={() => onCheckEligibility()}>
            <ListChecks size={24} aria-hidden="true" />
            Start the check
            <small>जाँच शुरू करें</small>
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </PageContainer>
      </section>
    </>
  );
}
