import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowRight, Bookmark, FileText, LoaderCircle, MapPin, Search } from 'lucide-react';
import { AppHeader } from './components/AppHeader';
import { EligibilityWizard } from './components/EligibilityWizard';
import { PageContainer } from './components/PageContainer';
import { ToastStack } from './components/ToastStack';
import { NationalHub } from './pages/NationalHub';
import { AppLink, usePathname } from './lib/router';
import { requestExploreTab, requestSavedSchemes } from './lib/exploreNavigation';
import { isStateId, STATE_GROUPS } from './data/catalog';
import type { EligibilityLaunch, OpenEligibility } from './types';

const StateLanding = lazy(() => import('./components/StateLanding'));

export default function App() {
  const pathname = usePathname();
  const routePath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const match = routePath.match(/^\/state\/([a-z0-9-]+)$/);
  const stateId = match?.[1];
  const [wizardOpen, setWizardOpen] = useState(false);
  const [eligibilityInitial, setEligibilityInitial] = useState<EligibilityLaunch>();

  const openEligibility = useCallback((prefill?: EligibilityLaunch) => {
    setEligibilityInitial(prefill);
    setWizardOpen(true);
  }, []);
  const closeEligibility = useCallback(() => setWizardOpen(false), []);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    let targetId = hash;
    try {
      targetId = decodeURIComponent(hash);
    } catch {
      /* Keep the literal hash if the URL contains malformed escaping. */
    }
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'auto' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [routePath]);

  return (
    <div className="app-shell" id="top">
      <a className="skip-link" href="#main-content">Skip to main content<small>मुख्य सामग्री पर जाएँ</small></a>
      <AppHeader onCheckEligibility={openEligibility} currentPath={routePath} eligibilityOpen={wizardOpen} />
      <main id="main-content" className="scroll-mt-24" tabIndex={-1}>
        {routePath === '/' ? (
          <NationalHub onCheckEligibility={openEligibility} />
        ) : stateId && isStateId(stateId) ? (
          <Suspense fallback={<RouteLoading />}>
            <StateLanding stateId={stateId} onCheckEligibility={openEligibility} />
          </Suspense>
        ) : (
          <NotFound />
        )}
      </main>
      <ToastStack />
      <SiteFooter />
      <MobileBottomNav />
      <EligibilityWizard open={wizardOpen} initial={eligibilityInitial} onClose={closeEligibility} />
    </div>
  );
}

function MobileBottomNav() {
  const regionCount = STATE_GROUPS.states.length + STATE_GROUPS.uts.length;

  return (
    <nav className="mobile-bottom-nav" aria-label="Quick navigation">
      <a href="#explore" className="mobile-bottom-nav__link" onClick={() => requestExploreTab('schemes')}>
        <Search size={19} aria-hidden="true" />
        <span>Discover</span>
      </a>
      <a href="#states" className="mobile-bottom-nav__link">
        <MapPin size={19} aria-hidden="true" />
        <span>States ({regionCount})</span>
      </a>
      <a href="#explore" className="mobile-bottom-nav__link" onClick={() => requestExploreTab('rules')}>
        <FileText size={19} aria-hidden="true" />
        <span>Rules</span>
      </a>
      <a href="#explore" className="mobile-bottom-nav__link" onClick={requestSavedSchemes}>
        <Bookmark size={19} aria-hidden="true" />
        <span>Saved</span>
      </a>
    </nav>
  );
}

function RouteLoading() {
  return (
    <div className="route-loading" role="status">
      <LoaderCircle size={34} className="spin" aria-hidden="true" />
      <span>Opening your state…<small>राज्य की जानकारी खोली जा रही है…</small></span>
    </div>
  );
}

function NotFound() {
  return (
    <section className="not-found">
      <h1>This page is not here</h1>
      <p>यह पेज मौजूद नहीं है।</p>
      <AppLink className="button button-primary button-xl" to="/">
        <span className="button__label">Go to the home page<small>मुखपृष्ठ पर जाएँ</small></span>
        <ArrowRight size={22} aria-hidden="true" />
      </AppLink>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <PageContainer className="site-footer__inner">
        <div>
          <strong className="site-footer__brand">YojanaSetu</strong>
          <p className="site-footer__hindi">आपके हक़ की योजनाएँ, आसान भाषा में।</p>
        </div>
        <p className="site-footer__disclaimer">
          This is an independent guide, not a government website. Always confirm the final details on the
          official scheme website before you apply.
          <small>यह सरकारी वेबसाइट नहीं, एक स्वतंत्र मार्गदर्शिका है। आवेदन से पहले सरकारी वेबसाइट पर पूरी जानकारी जाँचें।</small>
        </p>
        <a
          className="button button-outline"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span className="button__label">Back to top<small>ऊपर जाएँ</small></span>
        </a>
      </PageContainer>
    </footer>
  );
}
