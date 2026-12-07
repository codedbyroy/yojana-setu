import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AppLink } from '../lib/router';
import type { OpenEligibility } from '../types';

interface AppHeaderProps {
  onCheckEligibility: OpenEligibility;
  currentPath: string;
}

export function AppHeader({ onCheckEligibility, currentPath }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isStateRoute = currentPath.startsWith('/state/');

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

        <button className="mobile-menu-button" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} aria-label="Main navigation">
          <a href="#explore" onClick={closeMenu} className="site-nav__link">Discover</a>
          <a href="#states" onClick={closeMenu} className={`site-nav__link${isStateRoute ? ' site-nav__link--current' : ''}`}>State hubs</a>
        </nav>

        <button className="header-cta" type="button" onClick={() => { closeMenu(); onCheckEligibility(); }}>
          <span>Check eligibility</span><ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
