'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import './preloader.css';

const MIN_HOLD_MS = 500;
const SETTLE_MS = 160;
const MAX_HOLD_MS = 8000;
const POLL_INTERVAL_MS = 150;
const EXIT_MS = 1000;

const STATIC_LABELS: Record<string, string> = {
  '/': 'HOME',
  '/home': 'HOME',
  '/events': 'EVENTS',
  '/gallery': 'GALLERY',
  '/team': 'TEAM',
  '/people': 'PEOPLE',
  '/achievements': 'ACHIEVEMENTS',
  '/dashboard': 'DASHBOARD',
  '/auth/signin': 'SIGN IN',
  '/admin/manage-events': 'MANAGE EVENTS',
  '/admin/kanban': 'KANBAN',
  '/admin/upload': 'UPLOAD',
  '/admin/people': 'MANAGE PEOPLE',
};

const LOADING_TEXT_RE =
  /^(Loading\.{3}|Loading\u2026|Loading Directory(?:\.{3}|\u2026)?|Loading profile(?:\.{3}|\u2026)?|Loading chapter task board(?:\.{3}|\u2026)?|Fetching event matrices(?:\.{3}|\u2026)?|Booting scan dashboard(?:\.{3}|\u2026)?|Loading asset uploader(?:\.{3}|\u2026)?|Syncing members file(?:\.{3}|\u2026)?|Synchronizing your dashboard(?:\.{3}|\u2026)?|Preparing sign-in console(?:\.{3}|\u2026)?)$/i;

function normalizePath(pathname: string): string {
  return pathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
}

function makeLocationKey(pathname: string, search = ''): string {
  const path = normalizePath(pathname);
  if (path.startsWith('/people/') && search) {
    const id = new URLSearchParams(search).get('id');
    if (id) return `${path}?id=${id}`;
  }
  return path;
}

export function pageLabel(pathname: string): string {
  const path = normalizePath(pathname);
  if (STATIC_LABELS[path]) return STATIC_LABELS[path];
  if (path.includes('/checkin')) return 'CHECK IN';
  if (path.startsWith('/events/')) return 'EVENTS';
  if (path.startsWith('/people/')) return 'PEOPLE';

  const last = path.split('/').filter(Boolean).pop() || 'HOME';
  return decodeURIComponent(last).replace(/[-_]/g, ' ').toUpperCase();
}

function isInternalNavigation(anchor: HTMLAnchorElement, event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.target && anchor.target !== '_self') return false;
  if (anchor.hasAttribute('download')) return false;

  const href = anchor.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return false;

  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return false;
  }

  if (url.origin !== window.location.origin) return false;
  const currentKey = makeLocationKey(window.location.pathname, window.location.search);
  const nextKey = makeLocationKey(url.pathname, url.search);
  return currentKey !== nextKey;
}

function isPageStillLoading(): boolean {
  if (typeof document === 'undefined') return false;

  // 1. Page-level Tailwind spinners used across dashboard, admin, auth, people redirect.
  const spinners = document.querySelectorAll('.border-gdg-blue.border-t-transparent.animate-spin');
  for (const el of spinners) {
    if (!el.closest('.preloader')) return true;
  }

  // 2. Events listing card skeletons & Event detail skeleton.
  const eventDetailSkeleton = document.querySelector('main.animate-pulse');
  if (eventDetailSkeleton && !eventDetailSkeleton.closest('.preloader')) return true;

  const eventCardSkeletons = document.querySelectorAll('.animate-pulse.rounded-3xl');
  for (const el of eventCardSkeletons) {
    if (!el.closest('.preloader')) return true;
  }

  // 3. People directory / profile / Suspense loading messages.
  const candidates = document.querySelectorAll('p, div');
  for (const el of candidates) {
    if (el.closest('.preloader')) continue;
    if (el.childElementCount > 0) continue;
    const text = el.textContent?.trim();
    if (text && LOADING_TEXT_RE.test(text)) return true;
  }

  return false;
}

function isTrackedDataFetch(input: RequestInfo | URL): boolean {
  let rawUrl = '';
  if (typeof input === 'string') {
    rawUrl = input;
  } else if (input instanceof URL) {
    rawUrl = input.href;
  } else if (typeof Request !== 'undefined' && input instanceof Request) {
    rawUrl = input.url;
  }
  if (!rawUrl || rawUrl.includes('_rsc=')) return false;

  try {
    const parsed = new URL(rawUrl, window.location.href);
    if (parsed.hostname.includes('supabase')) return true;
    if (parsed.origin === window.location.origin && parsed.pathname.startsWith('/api/')) return true;
  } catch {
    return false;
  }
  return false;
}

export default function Preloader() {
  const pathname = usePathname() || '/';
  const [label, setLabel] = useState(() => pageLabel(pathname));
  const [phase, setPhase] = useState<'show' | 'finishing' | 'hide'>('show');

  const pathnameRef = useRef(normalizePath(pathname));
  const activePathRef = useRef(normalizePath(pathname));
  const activeLocationKeyRef = useRef(normalizePath(pathname));
  const phaseRef = useRef<'show' | 'finishing' | 'hide'>('show');
  const startedAtRef = useRef(0);
  const pendingFetchesRef = useRef(0);
  const loadGenerationRef = useRef(0);

  const settleTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const maxTimerRef = useRef<number | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const deferredTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    if (maxTimerRef.current !== null) window.clearTimeout(maxTimerRef.current);
    if (pollTimerRef.current !== null) window.clearInterval(pollTimerRef.current);
    settleTimerRef.current = null;
    exitTimerRef.current = null;
    maxTimerRef.current = null;
    pollTimerRef.current = null;
  }, []);

  const beginFinishing = useCallback(() => {
    if (phaseRef.current !== 'show') return;
    clearTimers();
    phaseRef.current = 'finishing';
    setPhase('finishing');
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      phaseRef.current = 'hide';
      setPhase('hide');
    }, EXIT_MS);
  }, [clearTimers]);

  const checkReadiness = useCallback(() => {
    if (phaseRef.current !== 'show') return;

    const routeCommitted = pathnameRef.current === activePathRef.current;
    const docLoaded = document.readyState === 'complete';
    const domReady = !isPageStillLoading();
    const fetchesReady = pendingFetchesRef.current <= 0;

    if (!routeCommitted || !docLoaded || !domReady || !fetchesReady) {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
      return;
    }

    if (settleTimerRef.current !== null) return;

    const elapsed = Date.now() - startedAtRef.current;
    const waitMs = Math.max(SETTLE_MS, MIN_HOLD_MS - elapsed);

    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null;
      if (phaseRef.current !== 'show') return;
      if (
        pathnameRef.current === activePathRef.current &&
        document.readyState === 'complete' &&
        !isPageStillLoading() &&
        pendingFetchesRef.current <= 0
      ) {
        beginFinishing();
      }
    }, waitMs);
  }, [beginFinishing]);

  const startWaitingForLoad = useCallback(() => {
    clearTimers();
    loadGenerationRef.current += 1;
    pendingFetchesRef.current = 0;
    startedAtRef.current = Date.now();
    maxTimerRef.current = window.setTimeout(beginFinishing, MAX_HOLD_MS);
    pollTimerRef.current = window.setInterval(checkReadiness, POLL_INTERVAL_MS);
    checkReadiness();
  }, [beginFinishing, checkReadiness, clearTimers]);

  const showFor = useCallback((nextPath: string, nextSearch = '') => {
    const normalizedPath = normalizePath(nextPath);
    const nextKey = makeLocationKey(normalizedPath, nextSearch);
    const nextLabel = pageLabel(normalizedPath);

    // Avoid restarting when click -> pushState -> pathname fire for an active load of the same target/label.
    if (phaseRef.current === 'show') {
      if (activeLocationKeyRef.current === nextKey || pageLabel(activePathRef.current) === nextLabel) {
        activePathRef.current = normalizedPath;
        activeLocationKeyRef.current = nextKey;
        checkReadiness();
        return;
      }
    }

    activePathRef.current = normalizedPath;
    activeLocationKeyRef.current = nextKey;
    phaseRef.current = 'show';
    setLabel(nextLabel);
    setPhase('show');
    startWaitingForLoad();
  }, [checkReadiness, startWaitingForLoad]);

  // Keep pathnameRef synced in an effect and trigger readiness check on route commit.
  useEffect(() => {
    const normalized = normalizePath(pathname);
    pathnameRef.current = normalized;

    if (normalized !== activePathRef.current) {
      const timer = window.setTimeout(() => {
        showFor(normalized, window.location.search);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    checkReadiness();
  }, [pathname, checkReadiness, showFor]);

  // Initial mount: adaptively wait for document load, DOM spinners/skeletons, and data fetches.
  useEffect(() => {
    activeLocationKeyRef.current = makeLocationKey(window.location.pathname, window.location.search);
    startWaitingForLoad();

    const onWindowLoad = () => checkReadiness();
    window.addEventListener('load', onWindowLoad);

    const observer = new MutationObserver((mutations) => {
      if (phaseRef.current !== 'show') return;
      for (const mutation of mutations) {
        if (
          mutation.target instanceof Element &&
          (mutation.target.closest('.preloader') || mutation.target.closest('[aria-hidden="true"]'))
        ) {
          continue;
        }
        checkReadiness();
        break;
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });

    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const fetchGen = loadGenerationRef.current;
      const tracked = phaseRef.current === 'show' && isTrackedDataFetch(input);
      if (tracked) {
        pendingFetchesRef.current += 1;
        checkReadiness();
      }
      let decremented = false;
      const done = () => {
        if (tracked && !decremented && fetchGen === loadGenerationRef.current) {
          decremented = true;
          pendingFetchesRef.current = Math.max(0, pendingFetchesRef.current - 1);
          checkReadiness();
        }
      };
      try {
        return await originalFetch(input, init);
      } finally {
        done();
      }
    };

    return () => {
      window.removeEventListener('load', onWindowLoad);
      observer.disconnect();
      window.fetch = originalFetch;
      if (deferredTimerRef.current !== null) window.clearTimeout(deferredTimerRef.current);
      clearTimers();
    };
  }, [checkReadiness, clearTimers, startWaitingForLoad]);

  // Intercept internal link clicks, programmatic router.push/replace, and browser back/forward.
  useEffect(() => {
    function scheduleArm(nextPath: string, nextSearch = '') {
      if (deferredTimerRef.current !== null) window.clearTimeout(deferredTimerRef.current);
      deferredTimerRef.current = window.setTimeout(() => {
        deferredTimerRef.current = null;
        showFor(nextPath, nextSearch);
      }, 0);
    }

    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (!isInternalNavigation(anchor, event)) return;
      showFor(anchor.pathname, anchor.search);
    }

    function onPopState() {
      const nextKey = makeLocationKey(window.location.pathname, window.location.search);
      if (nextKey !== activeLocationKeyRef.current) {
        showFor(window.location.pathname, window.location.search);
      }
    }

    function armFromHistoryUrl(url: string | URL | null | undefined) {
      if (url == null) return;
      let next: URL;
      try {
        next = new URL(String(url), window.location.href);
      } catch {
        return;
      }
      if (next.origin !== window.location.origin) return;

      const currentKey = makeLocationKey(window.location.pathname, window.location.search);
      const nextKey = makeLocationKey(next.pathname, next.search);
      if (currentKey === nextKey) return;

      scheduleArm(next.pathname, next.search);
    }

    const originalPush = history.pushState.bind(history);
    const originalReplace = history.replaceState.bind(history);
    history.pushState = (data, unused, url) => {
      armFromHistoryUrl(url);
      return originalPush(data, unused, url);
    };
    history.replaceState = (data, unused, url) => {
      armFromHistoryUrl(url);
      return originalReplace(data, unused, url);
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState);
      history.pushState = originalPush;
      history.replaceState = originalReplace;
    };
  }, [showFor]);

  const hidden = phase === 'hide';

  return (
    <div
      className={`preloader${phase === 'finishing' ? ' finishing' : ''}${hidden ? ' hide' : ''}`}
      aria-label={hidden ? undefined : `Loading ${label}`}
      aria-hidden={hidden}
      aria-busy={!hidden}
      suppressHydrationWarning
    >
      <div className="loader-content">
        <div className="loader-symbol">
          <div className="shape" />
          <div className="shape" />
          <div className="shape" />
          <div className="shape" />
        </div>
        <div className="page-name" suppressHydrationWarning>{label}</div>
        <div className="loading-text">LOADING</div>
        <div className="loading-line" />
      </div>
    </div>
  );
}
