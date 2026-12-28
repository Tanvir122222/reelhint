import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs an async loader whenever `deps` change. Loader errors are surfaced
 * verbatim — no mock data is substituted when a real API request fails.
 */
export function useAsync(loader, deps = [], options = {}) {
  const { autoRefreshMs = 0, keepPreviousData = false } = options;
  const [state, setState] = useState({ data: null, loading: true, error: null, updatedAt: null });
  const [attempt, setAttempt] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let active = true;
    setState((previous) => ({
      data: keepPreviousData ? previous.data : null,
      loading: true,
      error: null,
      updatedAt: keepPreviousData ? previous.updatedAt : null,
    }));

    loaderRef
      .current()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null, updatedAt: Date.now() });
      })
      .catch((error) => {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: error instanceof Error ? error : new Error('Something went wrong.'),
            updatedAt: null,
          });
        }
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    if (!autoRefreshMs) return undefined;
    const id = window.setInterval(() => setAttempt((value) => value + 1), autoRefreshMs);
    return () => window.clearInterval(id);
  }, [autoRefreshMs]);

  return {
    ...state,
    isRefreshing: state.loading && Boolean(state.updatedAt),
    reload,
  };
}

/** A clock that re-renders on an interval — used for live countdowns. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Sets the document title for the current page. */
export function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} · ReelHint` : 'ReelHint';
    return () => {
      document.title = previous;
    };
  }, [title]);
}

/** Locks page scroll while a modal or mobile menu is open. */
export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

/** Escape-key handler for dialogs. */
export function useEscape(enabled, onEscape) {
  const callbackRef = useRef(onEscape);
  callbackRef.current = onEscape;
  useEffect(() => {
    if (!enabled) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') callbackRef.current?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
