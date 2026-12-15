import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Calls `onRestore` when the browser shows this page again from its back/forward cache.
 *
 * Chrome, Safari and Firefox keep a page frozen in memory when the visitor leaves it, and unfreeze it exactly as
 * it was when they press Back. A button that said "Signing in…" when the visitor left for Google is still saying
 * it when they come back, so anything that is "busy because we are leaving" must be reset here. Returns a
 * function that stops watching.
 */
export function watchPageRestore(onRestore: () => void): () => void {
  const handle = (event: Event) => {
    if ((event as PageTransitionEvent).persisted) onRestore();
  };
  window.addEventListener("pageshow", handle);
  return () => window.removeEventListener("pageshow", handle);
}

/** How long a "leaving" button stays busy if the browser never actually leaves (the visitor pressed Stop). */
export const LEAVE_TIMEOUT_MS = 10_000;

/**
 * A busy flag for a button that sends the visitor to another site, such as "Continue with Google".
 *
 * - `start()` when the button is pressed.
 * - `leaving()` once the redirect has begun. If the page is still here 10 seconds later (the visitor pressed
 *   Stop, or the redirect was blocked), the button comes back.
 * - `stop()` when the attempt failed.
 * Coming back with the Back button always brings the button back too (see watchPageRestore).
 */
export function useRedirectBusy() {
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const stop = useCallback(() => {
    window.clearTimeout(timer.current);
    setBusy(false);
  }, []);

  const start = useCallback(() => {
    window.clearTimeout(timer.current);
    setBusy(true);
  }, []);

  const leaving = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setBusy(false), LEAVE_TIMEOUT_MS);
  }, []);

  useEffect(() => {
    const unwatch = watchPageRestore(stop);
    return () => {
      unwatch();
      window.clearTimeout(timer.current);
    };
  }, [stop]);

  return { busy, start, leaving, stop };
}
