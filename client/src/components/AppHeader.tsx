import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, MapPin, Menu, Type, X } from 'lucide-react';
import { STATES } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import { AppLink, navigate } from '../lib/router';
import { applyTextScale, readTextScale, type TextScale } from '../lib/textScale';
import type { OpenEligibility } from '../types';
import { PageContainer } from './PageContainer';

interface AppHeaderProps {
  onCheckEligibility: OpenEligibility;
  currentPath: string;
  eligibilityOpen: boolean;
}

const SCALES: { id: TextScale; label: string; title: string; localTitle: string }[] = [
  { id: 'normal', label: 'A', title: 'Normal text size', localTitle: 'सामान्य अक्षर' },
  { id: 'large', label: 'A', title: 'Large text size', localTitle: 'बड़े अक्षर' },
  { id: 'xlarge', label: 'A', title: 'Largest text size', localTitle: 'सबसे बड़े अक्षर' },
];

export function AppHeader({ onCheckEligibility, currentPath, eligibilityOpen }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [regionPickerOpen, setRegionPickerOpen] = useState(false);
  const [scale, setScale] = useState<TextScale>(readTextScale);
  const navRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const regionTriggerRef = useRef<HTMLButtonElement | null>(null);
  const regionSelectRef = useRef<HTMLSelectElement | null>(null);
  const isStateRoute = currentPath.startsWith('/state/');
  const currentState = STATES.find((state) => state.route === currentPath);
  const currentRegion = currentState?.name ?? 'National';
  const howItWorksHref = isStateRoute ? `${import.meta.env.BASE_URL}#how-it-works` : '#how-it-works';

  function closeMenu() {
    setMenuOpen(false);
    setRegionPickerOpen(false);
  }

  function changeScale(next: TextScale) {
    setScale(next);
    applyTextScale(next);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';

    const getFocusable = () => Array.from(navRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), select:not(:disabled)',
    ) ?? []);
    getFocusable()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        navRef.current?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !navRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !navRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!regionPickerOpen) return;
    regionSelectRef.current?.focus();
    if (menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setRegionPickerOpen(false);
      regionTriggerRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [regionPickerOpen, menuOpen]);

  return (
    <header className="site-header">
      <PageContainer className="site-header__inner">
        <AppLink className="brand" to="/" aria-label="YojanaSetu home · मुखपृष्ठ" onClick={closeMenu}>
          <span className="brand__mark" aria-hidden="true"><span>Y</span></span>
          <span className="brand__wordmark"><strong>YojanaSetu</strong></span>
        </AppLink>

        <nav
          ref={navRef}
          id="site-primary-navigation"
          className={`site-nav${menuOpen ? ' site-nav--open' : ''}`}
          aria-label="Main navigation · मुख्य नेविगेशन"
          tabIndex={-1}
        >
          <a
            href={howItWorksHref}
            onClick={closeMenu}
            className="site-nav__link"
            aria-current={!isStateRoute ? 'page' : undefined}
          >
            How it works<small>कैसे काम करता है</small>
          </a>
          <a
            href="#states"
            onClick={closeMenu}
            className="site-nav__link"
            aria-current={isStateRoute ? 'page' : undefined}
          >
            States<small>राज्य</small>
          </a>
          <a href="#explore" onClick={closeMenu} className="site-nav__link">
            All schemes<small>सभी योजनाएँ</small>
          </a>
          <div className={`header-state-picker${regionPickerOpen ? ' header-state-picker--open' : ''}`}>
            <button
              ref={regionTriggerRef}
              className="header-state-picker__trigger"
              type="button"
              aria-label={`Viewing ${currentRegion}. Change region · ${STATE_LOCAL_NAME[currentState?.id ?? 'national']}`}
              aria-expanded={regionPickerOpen}
              aria-controls={regionPickerOpen ? 'header-state-select' : undefined}
              onClick={() => setRegionPickerOpen((open) => !open)}
            >
              <MapPin size={20} aria-hidden="true" />
              <span className="header-state-picker__viewing">Viewing: <strong>{currentRegion}</strong></span>
              <span className="header-state-picker__change-label">Change</span>
              <ChevronDown size={18} aria-hidden="true" />
            </button>
            {regionPickerOpen && (
              <label className="header-state-picker__select-wrap" htmlFor="header-state-select">
                <span className="sr-only">Choose a state or union territory · राज्य चुनें</span>
                <select
                  ref={regionSelectRef}
                  id="header-state-select"
                  aria-label="Choose a state or union territory · राज्य चुनें"
                  value={currentPath}
                  onChange={(event) => {
                    navigate(event.currentTarget.value);
                    closeMenu();
                    regionTriggerRef.current?.focus();
                  }}
                >
                  <option value="/">National · {STATE_LOCAL_NAME.national}</option>
                  {STATES.map((state) => (
                    <option key={state.id} value={state.route}>
                      {state.name} · {STATE_LOCAL_NAME[state.id]}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </nav>

        <div className="header-tools">
          <div className="text-size" role="group" aria-label="Text size · अक्षर का आकार">
            <Type size={18} aria-hidden="true" />
            {SCALES.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`text-size__button${scale === option.id ? ' is-active' : ''}`}
                aria-label={`${option.title} · ${option.localTitle}`}
                aria-pressed={scale === option.id}
                title={`${option.title} · ${option.localTitle}`}
                onClick={() => changeScale(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button
            className={`header-cta${eligibilityOpen ? ' header-cta--current' : ''}`}
            type="button"
            aria-label="Check eligibility · पात्रता जाँचें"
            aria-haspopup="dialog"
            aria-expanded={eligibilityOpen}
            onClick={() => { closeMenu(); onCheckEligibility(); }}
          >
            <span className="header-cta__label"><span>Check eligibility</span><small>पात्रता जाँचें</small></span>
            <ArrowRight size={20} aria-hidden="true" />
          </button>

          <button
            ref={menuButtonRef}
            className="mobile-menu-button"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu · मेन्यू बंद करें' : 'Open navigation menu · मेन्यू खोलें'}
            aria-expanded={menuOpen}
            aria-controls="site-primary-navigation"
            onClick={() => { if (menuOpen) closeMenu(); else setMenuOpen(true); }}
          >
            {menuOpen ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
          </button>
        </div>
      </PageContainer>
      {menuOpen && (
        <button
          className="mobile-drawer__scrim"
          type="button"
          aria-label="Close navigation menu · मेन्यू बंद करें"
          onClick={closeMenu}
        />
      )}
    </header>
  );
}
