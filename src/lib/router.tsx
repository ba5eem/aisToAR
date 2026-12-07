import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type AppRoute =
  | '/'
  | '/demo/'
  | '/architecture/'
  | '/engineering/'
  | '/history/'
  | '/about/'
  | '/hire/'
  | '/privacy/'
  | '/404/';

const KNOWN_SUBROUTES: Record<string, AppRoute> = {
  demo: '/demo/',
  architecture: '/architecture/',
  engineering: '/engineering/',
  history: '/history/',
  about: '/about/',
  hire: '/hire/',
  privacy: '/privacy/',
  '404': '/404/',
};

export const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'AIS-to-AR by Cyclebyte — Live Ship Radio to Augmented Reality',
  '/demo/': 'Interactive AIS-to-AR Simulator · AIS-to-AR by Cyclebyte',
  '/architecture/': 'Architecture & Technical Dossier · AIS-to-AR by Cyclebyte',
  '/engineering/': 'Engineering Challenges & How I Evolved · AIS-to-AR by Cyclebyte',
  '/history/': 'Development History — 425 Commits & Lineage · AIS-to-AR by Cyclebyte',
  '/about/': 'About Me — Baseem Missaghi (Cyclebyte) · AIS-to-AR by Cyclebyte',
  '/hire/': 'Hire Me — Systems, Cloud & Full-Stack Engineer · AIS-to-AR by Cyclebyte',
  '/privacy/': 'Privacy & Data Policy · AIS-to-AR by Cyclebyte',
  '/404/': '404 — Bearing Out of Sector · AIS-to-AR by Cyclebyte',
};

export function normalizeInternalRoute(href: string): { route: AppRoute; hash: string } {
  const [rawPath, rawHash] = href.split('#');
  const hash = rawHash ? `#${rawHash}` : '';
  const cleaned = rawPath
    .replace(/\/index\.html$/i, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();

  if (!cleaned) {
    return { route: '/', hash };
  }
  const parts = cleaned.split('/');
  const tail = parts[parts.length - 1];
  if (tail in KNOWN_SUBROUTES) {
    return { route: KNOWN_SUBROUTES[tail], hash };
  }
  return { route: '/404/', hash };
}

export function detectBrowserLocation(): {
  route: AppRoute;
  navBasePrefix: string;
  assetBasePrefix: string;
} {
  if (typeof window === 'undefined') {
    return { route: '/', navBasePrefix: '', assetBasePrefix: '' };
  }

  const rawPathname = window.location.pathname || '/';
  const withoutIndex = rawPathname.replace(/\/index\.html$/i, '').replace(/\/+$/, '');
  const segments = withoutIndex.split('/').filter(Boolean);
  const lastSeg = segments[segments.length - 1]?.toLowerCase() ?? '';

  let route: AppRoute = '/';
  let navBasePrefix = withoutIndex;

  if (lastSeg && lastSeg in KNOWN_SUBROUTES) {
    route = KNOWN_SUBROUTES[lastSeg];
    navBasePrefix = segments.length > 1 ? `/${segments.slice(0, -1).join('/')}` : '';
  }

  let assetBasePrefix = navBasePrefix;
  const bundleScript = document.getElementById('ais-app-bundle') as HTMLScriptElement | null;
  if (bundleScript && bundleScript.src) {
    try {
      const scriptPathname = new URL(bundleScript.src, window.location.href).pathname;
      const match = scriptPathname.match(/^(.*)\/assets\/[^/]+$/);
      if (match) {
        assetBasePrefix = match[1];
      }
    } catch {
      // Keep navBasePrefix fallback
    }
  }

  return { route, navBasePrefix, assetBasePrefix };
}

export function toRelativeHref(fromRoute: AppRoute, toHref: string, fromDepthOverride?: number): string {
  const { route: targetRoute, hash } = normalizeInternalRoute(toHref);
  const depth = fromDepthOverride !== undefined ? fromDepthOverride : fromRoute === '/' ? 0 : 1;

  if (depth === 0) {
    const rel = targetRoute === '/' ? './' : `.${targetRoute}`;
    return `${rel}${hash}`;
  }

  if (targetRoute === '/') {
    return `../${hash}`;
  }
  if (targetRoute === fromRoute) {
    return `./${hash}`;
  }
  return `..${targetRoute}${hash}`;
}

interface RouterContextValue {
  route: AppRoute;
  depthOverride?: number;
  navBasePrefix: string;
  assetBasePrefix: string;
  navigate: (href: string) => void;
  resolveAsset: (publicPath: string) => string;
}

const RouterContext = createContext<RouterContextValue>({
  route: '/',
  navBasePrefix: '',
  assetBasePrefix: '',
  navigate: () => {},
  resolveAsset: (p) => p,
});

export function AppRouterProvider({
  initialRoute = '/',
  ssrDepthOverride,
  children,
}: {
  initialRoute?: AppRoute;
  ssrDepthOverride?: number;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<{
    route: AppRoute;
    navBasePrefix: string;
    assetBasePrefix: string;
    hydrated: boolean;
  }>(() => {
    if (typeof window === 'undefined') {
      return {
        route: initialRoute,
        navBasePrefix: '',
        assetBasePrefix: '',
        hydrated: false,
      };
    }
    const detected = detectBrowserLocation();
    return {
      route: detected.route,
      navBasePrefix: detected.navBasePrefix,
      assetBasePrefix: detected.assetBasePrefix,
      hydrated: true,
    };
  });

  useEffect(() => {
    const onPopState = () => {
      const detected = detectBrowserLocation();
      setState({
        route: detected.route,
        navBasePrefix: detected.navBasePrefix,
        assetBasePrefix: detected.assetBasePrefix,
        hydrated: true,
      });
      document.title = ROUTE_TITLES[detected.route] ?? ROUTE_TITLES['/'];
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const value = useMemo<RouterContextValue>(() => {
    const navigate = (href: string) => {
      const { route: nextRoute, hash } = normalizeInternalRoute(href);
      setState((prev) => ({ ...prev, route: nextRoute, hydrated: true }));

      if (typeof window !== 'undefined') {
        document.title = ROUTE_TITLES[nextRoute] ?? ROUTE_TITLES['/'];
        const nextUrl =
          nextRoute === '/'
            ? `${state.navBasePrefix || ''}/${hash}`
            : `${state.navBasePrefix || ''}${nextRoute}${hash}`;
        try {
          window.history.pushState({ route: nextRoute }, '', nextUrl);
        } catch {
          // Safe fallback inside strict sandboxed iframes
        }
        if (hash) {
          const targetEl = document.getElementById(hash.slice(1));
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth' });
            return;
          }
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    };

    const resolveAsset = (publicPath: string) => {
      const clean = publicPath.replace(/^\/+/, '');
      if (!state.hydrated) {
        const depth =
          ssrDepthOverride !== undefined ? ssrDepthOverride : state.route === '/' ? 0 : 1;
        return depth === 0 ? `./${clean}` : `../${clean}`;
      }
      return `${state.assetBasePrefix}/${clean}`;
    };

    return {
      route: state.route,
      depthOverride: ssrDepthOverride,
      navBasePrefix: state.navBasePrefix,
      assetBasePrefix: state.assetBasePrefix,
      navigate,
      resolveAsset,
    };
  }, [state, ssrDepthOverride]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useAppRouter() {
  return useContext(RouterContext);
}

export interface AppLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
}

export function AppLink({ href, onClick, children, ...rest }: AppLinkProps) {
  const { route, depthOverride, navBasePrefix, navigate } = useAppRouter();

  const isExternal =
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:');

  if (isExternal || href.startsWith('#')) {
    return (
      <a href={href} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }

  const { route: targetRoute, hash } = normalizeInternalRoute(href);
  const resolvedHref =
    typeof window === 'undefined'
      ? toRelativeHref(route, href, depthOverride)
      : targetRoute === '/'
      ? `${navBasePrefix || ''}/${hash}`
      : `${navBasePrefix || ''}${targetRoute}${hash}`;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(e);
    }
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(href);
  };

  return (
    <a href={resolvedHref} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
