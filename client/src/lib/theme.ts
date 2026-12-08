export type Theme = 'light' | 'dark';

/** localStorage key shared with the pre-paint script in index.html. */
export const THEME_KEY = 'yojanasetu.theme';

const DARK_META = '#0d1512';
const LIGHT_META = '#0b5c3b';

export function systemTheme(): Theme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Explicit user choice wins; otherwise follow the operating system. */
export function readTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // private mode / storage disabled — fall through to the system preference
  }
  return systemTheme();
}

export function hasStoredTheme(): boolean {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    return stored === 'light' || stored === 'dark';
  } catch {
    return false;
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? DARK_META : LIGHT_META);
}

export function saveTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage unavailable: the theme still applies for this visit
  }
  applyTheme(theme);
}

export function toggleTheme(current: Theme): Theme {
  const next: Theme = current === 'dark' ? 'light' : 'dark';
  saveTheme(next);
  return next;
}

/** Keep following the OS until the visitor picks a theme themselves. */
export function watchSystemTheme(onChange: (theme: Theme) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const listener = (event: MediaQueryListEvent) => {
    if (hasStoredTheme()) return;
    const next: Theme = event.matches ? 'dark' : 'light';
    applyTheme(next);
    onChange(next);
  };
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}
