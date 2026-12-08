import { useSyncExternalStore } from 'react';

// GitHub Pages project-site base (e.g. /yojana-setu/). Vite injects BASE_URL at build time.
// Local dev uses base '/', so stripping is a no-op there.
const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');

function stripBase(pathname: string): string {
  if (BASE && pathname.startsWith(BASE)) {
    const stripped = pathname.slice(BASE.length);
    return stripped === '' ? '/' : stripped;
  }
  return pathname;
}

function withBase(path: string): string {
  if (!BASE || !path.startsWith('/')) return path;
  if (path === BASE || path.startsWith(BASE + '/')) return path;
  return BASE + path;
}

const subscribe = (onChange: () => void): (() => void) => {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
};

const getSnapshot = (): string => stripBase(window.location.pathname);
const getServerSnapshot = (): string => '/';

export function usePathname(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function navigate(path: string): void {
  const full = withBase(path);
  if (window.location.pathname !== full) {
    window.history.pushState({}, '', full);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

interface AppLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export function AppLink({ to, onClick, ...props }: AppLinkProps) {
  return (
    <a
      href={withBase(to)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (to.startsWith('/')) {
          event.preventDefault();
          navigate(to);
        }
      }}
    />
  );
}
