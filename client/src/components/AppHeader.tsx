import { useState } from 'react';
import { ArrowUpRight, ChevronDown, MapPin, Menu, X } from 'lucide-react';
import { AppLink, navigate, scrollToSection } from '../lib/router';
import type { OpenEligibility } from '../types';

interface AppHeaderProps {
  onCheckEligibility: OpenEligibility;
  currentPath: string;
  eligibilityOpen: boolean;
}

const stateHubOptions = [
  { label: 'National', path: '/' },
  { label: 'UP', path: '/state/up' },
  { label: 'Bihar', path: '/state/bihar' },
  { label: 'Maharashtra', path: '/state/maharashtra' },
  { label: 'Rajasthan', path: '/state/rajasthan' },
  { label: 'MP', path: '/state/mp' },
] as const;

export function AppHeader({ onCheckEligibility, currentPath, eligibilityOpen }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isStateRoute = currentPath.startsWith('/state/');
  const isNationalRoute = currentPath === '/';
  const selectedHub = stateHubOptions.some((option) => option.path === currentPath) ? currentPath : '';

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <AppLink className="brand" to="/" aria-label="YojanaSetu home" onClick={closeMenu}>
          <span className="brand__mark" aria-hidden="true"><span>Y</span><i /></span>
          <span className="brand__wordmark"><strong>yojana<span>setu</span></strong><small>BENEFITS, CONNECTED</small></span>
        </AppLink>

        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="site-primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav id="site-primary-navigation" className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} aria-label="Main navigation">
          <a
            href="#explore"
            onClick={(event) => { event.preventDefault(); closeMenu(); scrollToSection('explore'); }}
            className={`site-nav__link${isNationalRoute ? ' site-nav__link--current' : ''}`}
            aria-current={isNationalRoute ? 'page' : undefined}
          >
            Discover
          </a>
          <a
            href="#states"
            onClick={(event) => { event.preventDefault(); closeMenu(); scrollToSection('states'); }}
            className={`site-nav__link${isStateRoute ? ' site-nav__link--current' : ''}`}
            aria-current={isStateRoute ? 'page' : undefined}
          >
            State hubs
          </a>
          <label className={`state-switcher${selectedHub ? ' state-switcher--current' : ''}`} title="Choose a state hub">
            <MapPin size={15} aria-hidden="true" />
            <select
              aria-label="Choose a state hub"
              value={selectedHub}
              onChange={(event) => { navigate(event.currentTarget.value); closeMenu(); }}
            >
              <option value="" disabled>Choose a hub</option>
              {stateHubOptions.map((option) => (
                <option key={option.path} value={option.path}>{option.label}</option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
        </nav>

        <button
          className={`header-cta${eligibilityOpen ? ' header-cta--current' : ''}`}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={eligibilityOpen}
          onClick={() => { closeMenu(); onCheckEligibility(); }}
        >
          <span>Check eligibility</span><ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
