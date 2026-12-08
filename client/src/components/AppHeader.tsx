import { useState } from 'react';
import { ArrowRight, ChevronDown, MapPin, Menu, Type, X } from 'lucide-react';
import { STATES } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import { AppLink, navigate } from '../lib/router';
import { applyTextScale, readTextScale, type TextScale } from '../lib/textScale';
import type { OpenEligibility } from '../types';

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
  const [scale, setScale] = useState<TextScale>(readTextScale);
  const isStateRoute = currentPath.startsWith('/state/');
  const howItWorksHref = isStateRoute ? `${import.meta.env.BASE_URL}#how-it-works` : '#how-it-works';

  function closeMenu() {
    setMenuOpen(false);
  }

  function changeScale(next: TextScale) {
    setScale(next);
    applyTextScale(next);
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <AppLink className="brand" to="/" aria-label="YojanaSetu home · मुखपृष्ठ" onClick={closeMenu}>
          <span className="brand__mark" aria-hidden="true"><span>Y</span></span>
          <span className="brand__wordmark">
            <strong>YojanaSetu</strong>
          </span>
        </AppLink>

        <div className="header-tools">
          <div className="text-size" role="group" aria-label="Text size · अक्षर का आकार">
            <Type size={18} aria-hidden="true" />
            {SCALES.map((option, index) => (
              <button
                key={option.id}
                type="button"
                className={`text-size__button${scale === option.id ? ' is-active' : ''}`}
                style={{ fontSize: `${1 + index * 0.2}rem` }}
                aria-label={`${option.title} · ${option.localTitle}`}
                aria-pressed={scale === option.id}
                title={`${option.title} · ${option.localTitle}`}
                onClick={() => changeScale(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button className={`header-cta${eligibilityOpen ? ' header-cta--current' : ''}`} type="button" aria-haspopup="dialog" aria-expanded={eligibilityOpen} onClick={() => { closeMenu(); onCheckEligibility(); }}>
            <span className="header-cta__label">
              <span>Check eligibility</span>
              <small>पात्रता जाँचें</small>
            </span>
            <ArrowRight size={20} aria-hidden="true" />
          </button>

          <button
            className="mobile-menu-button"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu · मेन्यू बंद करें' : 'Open navigation menu · मेन्यू खोलें'}
            aria-expanded={menuOpen}
            aria-controls="site-primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        <nav id="site-primary-navigation" className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} aria-label="Main navigation · मुख्य नेविगेशन">
          <a
            href={howItWorksHref}
            onClick={closeMenu}
            className={`site-nav__link${!isStateRoute ? ' site-nav__link--current' : ''}`}
            aria-current={!isStateRoute ? 'location' : undefined}
          >
            How it works<small>कैसे काम करता है</small>
          </a>
          <a
            href="#states"
            onClick={closeMenu}
            className={`site-nav__link${isStateRoute ? ' site-nav__link--current' : ''}`}
            aria-current={isStateRoute ? 'location' : undefined}
          >
            States<small>राज्य</small>
          </a>
          <a href="#explore" onClick={closeMenu} className="site-nav__link">
            All schemes<small>सभी योजनाएँ</small>
          </a>
          <label className="header-state-picker" title="Choose a state · राज्य चुनें">
            <span className="sr-only">Choose a state · राज्य चुनें</span>
            <span className="header-state-picker__control">
              <MapPin size={20} aria-hidden="true" />
              <select
                aria-label="Choose a state · राज्य चुनें"
                value={currentPath}
                onChange={(event) => { navigate(event.currentTarget.value); closeMenu(); }}
              >
                <option value="/">National · {STATE_LOCAL_NAME.national}</option>
                {STATES.map((state) => (
                  <option key={state.id} value={state.route}>
                    {state.name} · {STATE_LOCAL_NAME[state.id]}
                  </option>
                ))}
              </select>
              <ChevronDown size={20} aria-hidden="true" />
            </span>
          </label>
        </nav>
      </div>
    </header>
  );
}
