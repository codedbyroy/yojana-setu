import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Compass, ClipboardList, Home, MapPin, ScrollText } from 'lucide-react';
import { AppHeader } from './components/AppHeader';
import { CommandPalette } from './components/CommandPalette';
import { EligibilityWizard } from './components/EligibilityWizard';
import { StateLanding } from './components/StateLanding';
import { NationalHub } from './pages/NationalHub';
import { SchemesPage } from './pages/SchemesPage';
import { StatesPage } from './pages/StatesPage';
import { RulesPage } from './pages/RulesPage';
import { SavedPage } from './pages/SavedPage';
import { AppLink, navigate, usePathname } from './lib/router';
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
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => { warmEligibilitySnapshot(); }, []);

  // Scroll to the top of the page on every route change so navigating between
  // focused pages does not leave the user mid-scroll.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [routePath]);

  // ⌘K / Ctrl+K opens the quick search from anywhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const openEligibility = useCallback((prefill?: EligibilityLaunch) => {
    setEligibilityInitial(prefill);
    setWizardOpen(true);
  }, []);
  // On the /eligibility route the wizard is forced open by the route itself, so closing
  // it must navigate away — otherwise Escape or × would trap the user on the modal.
  const closeEligibility = useCallback(() => {
    setWizardOpen(false);
    if (routePath === '/eligibility') navigate('/');
  }, [routePath]);
  const openPalette = useCallback(() => setPaletteOpen(true), []);

  const stateId = stateFromPath(routePath);
  return (
    <div className="app-shell">
      <AppHeader onCheckEligibility={openEligibility} currentPath={routePath} onOpenSearch={openPalette} />
      <main id="main">
        {routePath === '/' ? (
          <NationalHub onCheckEligibility={openEligibility} />
        ) : routePath === '/schemes' ? (
          <SchemesPage onCheckEligibility={openEligibility} />
        ) : routePath === '/states' ? (
          <StatesPage />
        ) : routePath === '/rules' ? (
          <RulesPage />
        ) : routePath === '/saved' ? (
          <SavedPage onCheckEligibility={openEligibility} />
        ) : routePath === '/eligibility' ? (
          <EligibilityLanding />
        ) : stateId ? (
          <StateLanding stateId={stateId} onCheckEligibility={openEligibility} />
        ) : (
          <NotFound />
        )}
      </main>
      <SiteFooter />
      <EligibilityWizard
        open={wizardOpen || routePath === '/eligibility'}
        initial={eligibilityInitial}
        onClose={closeEligibility}
      />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}

function EligibilityLanding() {
  return (
    <section className="page-hero" aria-labelledby="eligibility-title">
      <div className="container">
        <h1 id="eligibility-title">Check your eligibility</h1>
        <p className="page-hero__sub">
          Four quick answers show possible matches, why they may fit and the official next step.
        </p>
        <div className="page-hero__actions">
          <button
            className="button button-primary button-xl"
            type="button"
            onClick={() => navigate('/eligibility')}
          >
            <ClipboardList size={23} aria-hidden="true" />
            Start the check
            <small>पात्रता जाँच शुरू करें</small>
          </button>
        </div>
      </div>
    </section>
  );
}

function NotFound() {
  return (
    <section className="not-found">
      <h1>This page is not here</h1>
      <p>यह पेज मौजूद नहीं है।</p>
      <div className="page-nav">
        <AppLink className="nav-card" to="/">
          <Home size={22} aria-hidden="true" />
          <span>
            <strong>Home</strong>
            <small>होम</small>
          </span>
        </AppLink>
        <AppLink className="nav-card" to="/schemes">
          <Compass size={22} aria-hidden="true" />
          <span>
            <strong>Schemes</strong>
            <small>योजनाएँ</small>
          </span>
        </AppLink>
        <AppLink className="nav-card" to="/states">
          <MapPin size={22} aria-hidden="true" />
          <span>
            <strong>States</strong>
            <small>राज्य</small>
          </span>
        </AppLink>
        <AppLink className="nav-card" to="/rules">
          <ScrollText size={22} aria-hidden="true" />
          <span>
            <strong>Rules</strong>
            <small>नियम</small>
          </span>
        </AppLink>
        <AppLink className="nav-card" to="/saved">
          <ClipboardList size={22} aria-hidden="true" />
          <span>
            <strong>Saved</strong>
            <small>सहेजी</small>
          </span>
        </AppLink>
        <button
          className="nav-card"
          type="button"
          onClick={() => navigate('/eligibility')}
        >
          <ClipboardList size={22} aria-hidden="true" />
          <span>
            <strong>Eligibility</strong>
            <small>पात्रता</small>
          </span>
        </button>
      </div>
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
