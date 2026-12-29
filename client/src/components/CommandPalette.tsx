import { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, FileText, MapPin, Search, X } from 'lucide-react';
import { STATES, stateLabel } from '../data/catalog';
import { STATE_LOCAL_NAME } from '../data/labels';
import { filterSchemes, filterRules } from '../lib/api';
import { useGovernmentFeed } from '../hooks/useGovernmentFeed';
import { navigate } from '../lib/router';
import type { GovtRule, Scheme } from '../types';

type Result =
  | { kind: 'scheme'; item: Scheme }
  | { kind: 'rule'; item: GovtRule }
  | { kind: 'state'; id: string; name: string; local: string };

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const feed = useGovernmentFeed({ state: 'all', targetGroup: 'all', search: '' });

  const results = useMemo<Result[]>(() => {
    const q = query.trim();
    const out: Result[] = [];

    if (q) {
      for (const scheme of filterSchemes(feed.schemes.items, 'all', 'all', q).slice(0, 6)) {
        out.push({ kind: 'scheme', item: scheme });
      }
      for (const rule of filterRules(feed.rules.items, 'all', 'all', q).slice(0, 4)) {
        out.push({ kind: 'rule', item: rule });
      }
    }

    if (!q || q.length < 2) {
      const states = STATES.slice(0, 8);
      for (const state of states) {
        out.push({ kind: 'state', id: state.id, name: state.name, local: STATE_LOCAL_NAME[state.id] });
      }
    }

    return out;
  }, [query, feed.schemes.items, feed.rules.items]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActive(0);
      return;
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Enter') return;
      event.preventDefault();
      if (event.key === 'ArrowDown') setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
      if (event.key === 'ArrowUp') setActive((i) => Math.max(i - 1, 0));
      if (event.key === 'Enter') {
        const result = results[active];
        if (result) go(result);
      }
    };
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('keydown', onKey);
      if (previouslyFocused && previouslyFocused.isConnected) previouslyFocused.focus();
    };
  }, [open, active, results, onClose]);

  function go(result: Result) {
    onClose();
    if (result.kind === 'state') {
      navigate(`/state/${result.id}`);
    } else if (result.kind === 'scheme') {
      // Jump to the schemes page filtered and scrolled to this exact scheme.
      navigate(`/schemes#scheme-${result.item.id}`);
    } else {
      navigate('/rules');
    }
  }

  if (!open) return null;

  return (
    <div
      className="cmd-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
    >
      <div className="cmd-dialog">
        <div className="cmd-header">
          <Search size={22} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search schemes, states, updates…"
            aria-label="Search"
          />
          <kbd className="cmd-kbd">Esc</kbd>
        </div>

        {results.length === 0 ? (
          <p className="cmd-empty">Nothing matches “{query}”.</p>
        ) : (
          <ul className="cmd-list">
            {results.map((result, index) => {
              const Icon = result.kind === 'state' ? MapPin : result.kind === 'rule' ? FileText : Compass;
              const label = result.kind === 'state' ? result.name : result.kind === 'rule' ? result.item.title : result.item.name;
              const tag = result.kind === 'state'
                ? result.local
                : result.kind === 'rule'
                  ? `${result.item.category} · Rule`
                  : `${stateLabel(result.item.stateCode)} · Scheme`;
              return (
                <li key={`${result.kind}-${index}`}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    className={`cmd-item${index === active ? ' cmd-item--active' : ''}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => go(result)}
                  >
                    <span className="cmd-item__icon" aria-hidden="true"><Icon size={18} /></span>
                    <span className="cmd-item__copy">
                      <strong>{label}</strong>
                      <small>{tag}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="cmd-footer">
          <span><kbd className="cmd-kbd">↑</kbd><kbd className="cmd-kbd">↓</kbd> navigate</span>
          <span><kbd className="cmd-kbd">↵</kbd> open</span>
          <button className="cmd-close" type="button" onClick={onClose} aria-label="Close search">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
