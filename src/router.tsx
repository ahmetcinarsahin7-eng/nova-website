import { AnchorHTMLAttributes, createContext, MouseEvent, ReactNode, useContext, useEffect, useState } from 'react';

export const ROUTES = ['/', '/features', '/resources', '/download', '/support'] as const;
export type Route = (typeof ROUTES)[number] | '404';

interface RouterValue { path: string; search: string; navigate(to: string): void }
const Ctx = createContext<RouterValue>({ path: '/', search: '', navigate: () => {} });
export const useRouter = () => useContext(Ctx);

export function normalizePath(p: string): string {
  const clean = p.replace(/\/+$/, '') || '/';
  return clean;
}

export function matchRoute(path: string): Route {
  const p = normalizePath(path);
  return (ROUTES as readonly string[]).includes(p) ? (p as Route) : '404';
}

/** History-API router. On the server it renders the given path. */
export function Router({ initialPath, children }: { initialPath: string; children: ReactNode }) {
  const [path, setPath] = useState(normalizePath(initialPath));
  // Starts empty so the first client render matches the prerendered HTML.
  const [search, setSearch] = useState('');
  useEffect(() => {
    setSearch(location.search);
    const onPop = () => { setPath(normalizePath(location.pathname)); setSearch(location.search); };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);
  const navigate = (to: string) => {
    const url = new URL(to, location.href);
    if (url.origin !== location.origin) { location.href = to; return; }
    const next = normalizePath(url.pathname);
    if (next !== path || url.search !== search || url.hash) {
      history.pushState(null, '', url.pathname + url.search + url.hash);
      setPath(next);
      setSearch(url.search);
    }
    if (url.hash) requestAnimationFrame(() => document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }));
    else scrollTo({ top: 0 });
  };
  return <Ctx.Provider value={{ path, search, navigate }}>{children}</Ctx.Provider>;
}

/** Internal link: real <a href> for SEO and middle-click, client navigation on plain click. */
export function Link({ to, children, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate } = useRouter();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    rest.onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (to.startsWith('/download/') || to.startsWith('/api/')) return; // real file downloads
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} {...rest} onClick={onClick}>{children}</a>;
}
