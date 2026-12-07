import { useSyncExternalStore } from 'react';

// Hash routes keep direct links and refreshes working on static GitHub Pages.
function routeFromHash(): string {
  const route = window.location.hash.slice(1);
  return route.startsWith('/') ? route.split('?')[0] || '/' : '/';
}

const subscribe = (onChange: () => void): (() => void) => {
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onChange);
  };
};

const getSnapshot = (): string => routeFromHash();
const getServerSnapshot = (): string => '/';

export function usePathname(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function navigate(path: string): void {
  const nextPath = path.startsWith('/') ? path : '/';
  if (routeFromHash() !== nextPath) window.location.hash = nextPath;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function scrollToSection(sectionId: string): void {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

interface AppLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export function AppLink({ to, onClick, ...props }: AppLinkProps) {
  const href = to.startsWith('/') ? `#${to}` : to;
  return (
    <a
      href={href}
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
