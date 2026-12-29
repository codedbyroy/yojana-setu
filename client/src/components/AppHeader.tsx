import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bookmark, Compass, Home, MapPin, Menu, Moon, ScrollText, Search, Sun, Type, X } from 'lucide-react';
import { AppLink } from '../lib/router';
import { applyTextScale, readTextScale, type TextScale } from '../lib/textScale';
import { applyTheme, readTheme, toggleTheme, watchSystemTheme, type Theme } from '../lib/theme';
import type { OpenEligibility } from '../types';

interface AppHeaderProps {
  onCheckEligibility: OpenEligibility;
  currentPath: string;
  onOpenSearch: () => void;
}

const SCALES: { id: TextScale; label: string; title: string }[] = [
  { id: 'normal', label: 'A', title: 'Normal text size' },
  { id: 'large', label: 'A', title: 'Large text size' },
  { id: 'xlarge', label: 'A', title: 'Largest text size' },
];

const NAV_LINKS: { to: string; label: string; local: string; Icon: typeof Home }[] = [
  { to: '/', label: 'Home', local: 'होम', Icon: Home },
  { to: '/schemes', label: 'Schemes', local: 'योजनाएँ', Icon: Compass },
  { to: '/states', label: 'States', local: 'राज्य', Icon: MapPin },
  { to: '/rules', label: 'Rules', local: 'नियम', Icon: ScrollText },
  { to: '/saved', label: 'Saved', local: 'सहेजी', Icon: Bookmark },
];

export function AppHeader({ onCheckEligibility, currentPath, onOpenSearch }: AppHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scale, setScale] = useState<TextScale>(readTextScale);
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => watchSystemTheme(setTheme), []);

  // The header is sticky and its height changes with the text size, the nav drawer and the
  // viewport. Publish the real height so anchor jumps land below it instead of underneath it.
  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;
    const publish = () => {
      const height = Math.round(node.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--header-offset', `${height}px`);
    };
    publish();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(publish) : null;
    observer?.observe(node);
    window.addEventListener('resize', publish);
    window.addEventListener('orientationchange', publish);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', publish);
      window.removeEventListener('orientationchange', publish);
    };
  }, [menuOpen, scale]);

  const isCurrent = (to: string) => (to === '/' ? currentPath === '/' : currentPath === to || currentPath.startsWith(to + '/'));

  function closeMenu() {
    setMenuOpen(false);
  }

  function changeScale(next: TextScale) {
    setScale(next);
    applyTextScale(next);
  }

  return (
    <header className="site-header" ref={headerRef}>
      <div className="container site-header__inner">
        <AppLink className="brand" to="/" aria-label="YojanaSetu home" onClick={closeMenu}>
          <span className="brand__mark" aria-hidden="true"><span>Y</span></span>
          <span className="brand__wordmark">
            <strong>YojanaSetu</strong>
            <small>Schemes you can use</small>
          </span>
        </AppLink>

        <div className="header-tools">
          <button
            className="theme-toggle"
            type="button"
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => setTheme(toggleTheme(theme))}
          >
            {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            <span className="theme-toggle__copy">
              {theme === 'dark' ? 'Light' : 'Dark'}
              <small>{theme === 'dark' ? 'हल्का रंग' : 'गहरा रंग'}</small>
            </span>
          </button>

          <div className="text-size" role="group" aria-label="Text size">
            <Type size={18} aria-hidden="true" />
            {SCALES.map((option, index) => (
              <button
                key={option.id}
                type="button"
                className={`text-size__button${scale === option.id ? ' is-active' : ''}`}
                style={{ fontSize: `${0.85 + index * 0.18}rem` }}
                aria-pressed={scale === option.id}
                title={option.title}
                onClick={() => changeScale(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button
            className="header-search"
            type="button"
            aria-label="Open quick search"
            title="Quick search (⌘K)"
            onClick={() => { closeMenu(); onOpenSearch(); }}
          >
            <Search size={20} aria-hidden="true" />
            <span className="header-search__copy">
              <span>Quick search</span>
              <kbd className="header-search__kbd">⌘K</kbd>
            </span>
          </button>

          <button
            className="header-cta"
            type="button"
            aria-label="Check eligibility"
            onClick={() => { closeMenu(); onCheckEligibility(); }}
          >
            <span className="header-cta__label">Check eligibility</span>
            <small>पात्रता जाँचें</small>
            <ArrowRight size={20} aria-hidden="true" />
          </button>

          <button
            className="mobile-menu-button"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        <nav className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} aria-label="Main navigation">
          <button
            className="site-nav__search"
            type="button"
            onClick={() => { closeMenu(); onOpenSearch(); }}
          >
            <Search size={20} aria-hidden="true" />
            <span>Quick search<kbd className="site-nav__kbd">⌘K</kbd></span>
          </button>
          {NAV_LINKS.map((link) => (
            <AppLink
              key={link.to}
              to={link.to}
              onClick={closeMenu}
              className={`site-nav__link${isCurrent(link.to) ? ' site-nav__link--current' : ''}`}
              aria-current={isCurrent(link.to) ? 'page' : undefined}
            >
              <link.Icon size={20} aria-hidden="true" />
              <span className="site-nav__text">
                <strong>{link.label}</strong>
                <small lang="hi">{link.local}</small>
              </span>
            </AppLink>
          ))}
          <button
            className="site-nav__cta button button-primary"
            type="button"
            onClick={() => { closeMenu(); onCheckEligibility(); }}
          >
            <span>Check eligibility</span>
            <small>पात्रता जाँचें</small>
          </button>
        </nav>
      </div>
    </header>
  );
}
