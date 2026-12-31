import { useCallback, useEffect, useState } from 'react';

export interface RouteState {
  pathname: string;
  search: string;
  params: URLSearchParams;
}

function readLocation(): RouteState {
  const pathname = window.location.pathname || '/';
  const search = window.location.search || '';
  return {
    pathname: pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname,
    search,
    params: new URLSearchParams(search),
  };
}

export function useAppRouter() {
  const [route, setRoute] = useState<RouteState>(() => readLocation());

  useEffect(() => {
    const onPopState = () => {
      setRoute(readLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to.startsWith('http://') || to.startsWith('https://')) {
      window.location.assign(to);
      return;
    }
    const targetUrl = new URL(to, window.location.origin);
    const current = `${window.location.pathname}${window.location.search}`;
    const next = `${targetUrl.pathname}${targetUrl.search}`;
    if (current !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(readLocation());
    if (targetUrl.hash) {
      const id = targetUrl.hash.slice(1);
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return { route, navigate };
}

export function updatePageMeta(title: string, description: string, canonicalPath?: string) {
  document.title = title;
  let desc = document.querySelector('meta[name="description"]');
  if (!desc) {
    desc = document.createElement('meta');
    desc.setAttribute('name', 'description');
    document.head.appendChild(desc);
  }
  desc.setAttribute('content', description);

  let ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);

  let ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', description);

  if (canonicalPath) {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${canonicalPath}`);
  }
}
