import { lazy, Suspense, useCallback, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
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
      <AppHeader onCheckEligibility={openEligibility} currentPath={routePath} />
      <main id="main">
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
      <LoaderCircle size={34} className="spin" aria-hidden="true" />
      <span>Opening your state…</span>
    </div>
  );
}

function NotFound() {
  return (
    <section className="not-found">
      <h1>This page is not here</h1>
      <p>यह पेज मौजूद नहीं है।</p>
      <AppLink className="button button-primary button-xl" to="/">
        Go to the home page
        <ArrowRight size={22} aria-hidden="true" />
      </AppLink>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div>
          <strong className="site-footer__brand">YojanaSetu</strong>
          <p className="site-footer__hindi">आपके हक़ की योजनाएँ, आसान भाषा में।</p>
        </div>
        <p className="site-footer__disclaimer">
          This is an independent guide, not a government website. Always confirm the final details on the
          official scheme website before you apply.
        </p>
        <a
          className="button button-outline"
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          Back to top
        </a>
      </div>
    </footer>
  );
}
