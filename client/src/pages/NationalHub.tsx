import { CheckCircle2, Compass, ClipboardList, MapPin, ScrollText, Search, ArrowRight } from 'lucide-react';
import { HowItWorks } from '../components/HowItWorks';
import { AppLink } from '../lib/router';
import type { OpenEligibility } from '../types';

const QUICK_LINKS = [
  { to: '/schemes', label: 'Scheme explorer', local: 'योजनाएँ देखें', Icon: Compass },
  { to: '/states', label: 'States & UTs', local: 'राज्य और UT', Icon: MapPin },
  { to: '/rules', label: 'Government updates', local: 'सरकारी अपडेट', Icon: ScrollText },
  { to: '/saved', label: 'Saved schemes', local: 'सहेड़े गई योजनाएँ', Icon: ClipboardList },
];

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

      <HowItWorks />

      <section className="quick-links-section" aria-labelledby="quick-links-title">
        <div className="container">
          <h2 id="quick-links-title" className="section-title">Explore by page</h2>
          <p className="section-sub">पेज के अनुसार खोजें — सीधे लक्ष्य पर।</p>
          <div className="page-nav">
            {QUICK_LINKS.map((link) => (
              <AppLink className="nav-card" to={link.to} key={link.to}>
                <span className="nav-card__icon"><link.Icon size={24} aria-hidden="true" /></span>
                <span>
                  <strong>{link.label}</strong>
                  <small>{link.local}</small>
                </span>
                <span className="nav-card__arrow" aria-hidden="true"><ArrowRight size={22} /></span>
              </AppLink>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
