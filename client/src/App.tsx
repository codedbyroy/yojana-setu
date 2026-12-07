import { lazy, Suspense, useCallback, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import { AppHeader } from './components/AppHeader';
import { EligibilityWizard } from './components/EligibilityWizard';
import { NationalHub } from './pages/NationalHub';
import { AppLink, usePathname } from './lib/router';
import type { EligibilityLaunch, OpenEligibility } from './types';

interface StatePageProps {
  onCheckEligibility: OpenEligibility;
}

const StateUp = lazy(() => import('./pages/StateUp'));
const StateBihar = lazy(() => import('./pages/StateBihar'));
const StateMaharashtra = lazy(() => import('./pages/StateMaharashtra'));
const StateRajasthan = lazy(() => import('./pages/StateRajasthan'));
const StateMp = lazy(() => import('./pages/StateMp'));

const stateRoutes: Record<string, LazyExoticComponent<ComponentType<StatePageProps>>> = {
  '/state/up': StateUp,
  '/state/bihar': StateBihar,
  '/state/maharashtra': StateMaharashtra,
  '/state/rajasthan': StateRajasthan,
  '/state/mp': StateMp,
};

export default function App() {
  const pathname = usePathname();
  const routePath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const [wizardOpen, setWizardOpen] = useState(false);
  const [eligibilityInitial, setEligibilityInitial] = useState<EligibilityLaunch>();

  const openEligibility = useCallback((prefill?: EligibilityLaunch) => {
    setEligibilityInitial(prefill);
    setWizardOpen(true);
  }, []);
  const closeEligibility = useCallback(() => setWizardOpen(false), []);

  const StatePage = stateRoutes[routePath];
  return (
    <div className="app-shell">
      <AppHeader onCheckEligibility={openEligibility} currentPath={routePath} eligibilityOpen={wizardOpen} />
      <main>
        {routePath === '/' ? (
          <NationalHub onCheckEligibility={openEligibility} />
        ) : StatePage ? (
          <Suspense fallback={<RouteLoading />}>
            <StatePage onCheckEligibility={openEligibility} />
          </Suspense>
        ) : (
          <NotFound />
        )}
      </main>
      <SiteFooter />
      <EligibilityWizard open={wizardOpen} initial={eligibilityInitial} onClose={closeEligibility} />
    </div>
  );
}

function RouteLoading() {
  return (
    <div className="route-loading" role="status">
      <LoaderCircle size={24} />
      <span>Opening your state hub…</span>
    </div>
  );
}

function NotFound() {
  return (
    <section className="not-found">
      <span className="section-kicker"><span className="kicker-dot" />PAGE NOT FOUND</span>
      <h1>Let’s find your way<br />back to <em>what matters.</em></h1>
      <p>That page is not part of the YojanaSetu hub yet.</p>
      <AppLink className="button button-primary" to="/">Return to the National Hub <ArrowUpRight size={16} /></AppLink>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__top">
        <AppLink className="brand brand--footer" to="/" aria-label="YojanaSetu home">
          <span className="brand__mark" aria-hidden="true"><span>Y</span><i /></span>
          <span className="brand__wordmark"><strong>yojana<span>setu</span></strong><small>BENEFITS, CONNECTED</small></span>
        </AppLink>
        <p>Making public support easier to discover,<br />one clear step at a time.</p>
        <a className="footer-top-link" href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to top <ArrowUpRight size={15} /></a>
      </div>
      <div className="container site-footer__bottom">
        <span>© {new Date().getFullYear()} YojanaSetu</span>
        <span className="footer-disclaimer">An independent discovery hub. Always confirm details with the issuing department.</span>
        <span className="footer-locale"><span />Built for India</span>
      </div>
    </footer>
  );
}
