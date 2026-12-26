import { useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AppHeader } from './components/AppHeader';
import { EligibilityWizard } from './components/EligibilityWizard';
import { StateLanding } from './components/StateLanding';
import { NationalHub } from './pages/NationalHub';
import { AppLink, usePathname } from './lib/router';
import { normalizeStateCode } from './data/catalog';
import { warmEligibilitySnapshot } from './lib/api';
import type { EligibilityLaunch, OpenEligibility } from './types';

/** Every state and UT is served by one route: /state/<code>. */
function stateFromPath(path: string) {
  const match = path.match(/^\/state\/([a-z0-9-]+)$/i);
  if (!match) return undefined;
  const code = normalizeStateCode(match[1]);
  return code && code !== 'national' ? code : undefined;
}

export default function App() {
  const pathname = usePathname();
  const routePath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const [wizardOpen, setWizardOpen] = useState(false);
  const [eligibilityInitial, setEligibilityInitial] = useState<EligibilityLaunch>();

  useEffect(() => { warmEligibilitySnapshot(); }, []);

  const openEligibility = useCallback((prefill?: EligibilityLaunch) => {
    setEligibilityInitial(prefill);
    setWizardOpen(true);
  }, []);
  const closeEligibility = useCallback(() => setWizardOpen(false), []);

  const stateId = stateFromPath(routePath);
  return (
    <div className="app-shell">
      <AppHeader onCheckEligibility={openEligibility} currentPath={routePath} />
      <main id="main">
        {routePath === '/' ? (
          <NationalHub onCheckEligibility={openEligibility} />
        ) : stateId ? (
          <StateLanding stateId={stateId} onCheckEligibility={openEligibility} />
        ) : (
          <NotFound />
        )}
      </main>
      <SiteFooter />
      <EligibilityWizard open={wizardOpen} initial={eligibilityInitial} onClose={closeEligibility} />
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
