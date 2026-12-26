import { useEffect, useSyncExternalStore } from 'react';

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
  const onHashChange = () => {
    onChange();
    // A hash may arrive before the route's content has painted (cold load or route change).
    // Defer until the next frame so the target exists before attempting the scroll.
    const nextFrame = typeof window.requestAnimationFrame === 'function'
      ? window.requestAnimationFrame.bind(window)
      : (callback: FrameRequestCallback) => window.setTimeout(() => callback(Date.now()), 0);
    nextFrame(() => scrollToHash(window.location.hash));
  };
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onHashChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onHashChange);
  };
};

const getSnapshot = (): string => stripBase(window.location.pathname);
const getServerSnapshot = (): string => '/';

export function usePathname(): string {
  const pathname = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    if (!window.location.hash) return;
    const nextFrame = typeof window.requestAnimationFrame === 'function'
      ? window.requestAnimationFrame.bind(window)
      : (callback: FrameRequestCallback) => window.setTimeout(() => callback(Date.now()), 0);
    nextFrame(() => scrollToHash(window.location.hash));
  }, [pathname]);
  return pathname;
}

function scrollToHash(hash: string): boolean {
  if (!hash || hash === '#') return false;
  const id = decodeURIComponent(hash.slice(1));
  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}

export function navigate(path: string): void {
  const full = withBase(path);
  const hashIndex = full.indexOf('#');
  const hash = hashIndex >= 0 ? full.slice(hashIndex) : '';
  const withoutHash = hashIndex >= 0 ? full.slice(0, hashIndex) : full;

  if (window.location.pathname + window.location.hash !== full) {
    window.history.pushState({}, '', full);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  if (hash) {
    // The target section lives on the home route, so give React a frame to render it.
    const nextFrame = typeof window.requestAnimationFrame === 'function'
      ? window.requestAnimationFrame.bind(window)
      : (callback: FrameRequestCallback) => window.setTimeout(() => callback(Date.now()), 0);
    nextFrame(() => {
      if (!scrollToHash(hash)) window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    return;
  }

  if (withoutHash !== window.location.pathname) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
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
