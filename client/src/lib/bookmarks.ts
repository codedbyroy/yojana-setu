/**
 * Bookmarks for scheme cards, stored only in this browser.
 *
 * Scheme ids are stable slugs, so a saved id resolves to the same scheme after a
 * reload or a data refresh. Nothing leaves the device.
 */

import { useCallback, useState } from 'react';

const KEY = 'yojanasetu-bookmarks';

function read(): string[] {
  try {
    const stored = window.localStorage.getItem(KEY);
    if (!stored) return [];
    const value: unknown = JSON.parse(stored);
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function write(ids: string[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage full or unavailable — bookmarks simply do not persist */
  }
}

export function useBookmarks() {
  const [ids, setIds] = useState<string[]>(read);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback((id: string) => {
    setIds((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      write(next);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setIds((current) => {
      const next = current.filter((item) => item !== id);
      write(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    write([]);
    setIds([]);
  }, []);

  return { ids, has, toggle, remove, clear };
}
