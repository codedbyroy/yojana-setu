import { Compass } from 'lucide-react';
import { ExploreSection } from '../components/ExploreSection';
import type { OpenEligibility } from '../types';

export function SchemesPage({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return (
    <>
      <section className="page-hero" aria-labelledby="schemes-title">
        <div className="container">
          <h1 id="schemes-title">Scheme explorer</h1>
          <p className="page-hero__sub">
            Browse every scheme by state, who it is for, or a keyword. Search works in English and हिन्दी.
          </p>
          <p className="page-hero__hint">
            <Compass size={18} aria-hidden="true" />
            Filter, then open a scheme to see eligibility and the official application page.
          </p>
        </div>
      </section>
      <ExploreSection onCheckEligibility={onCheckEligibility} />
    </>
  );
}
