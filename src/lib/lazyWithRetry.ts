import { lazy, type ComponentType } from "react";
import { normalizeError } from "./errors";
import { addBreadcrumb } from "./observability";

/**
 * `React.lazy` with retries.
 *
 * Every page in this app is code-split, so a single failed chunk download is
 * enough to blank a route. That happens routinely for benign reasons - a flaky
 * connection, or a deploy that replaced the file while a tab was open - so we
 * retry with backoff before giving up and letting the error boundary handle it.
 */
// React.lazy itself is typed with `any` here; matching it keeps props inference.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  { retries = 2, delayMs = 350 }: { retries?: number; delayMs?: number } = {},
) {
  return lazy(() => loadWithRetry(factory, retries, delayMs));
}

async function loadWithRetry<T>(
  factory: () => Promise<T>,
  retries: number,
  delayMs: number,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await factory();
    } catch (cause) {
      lastError = cause;

      // Only transient download failures are worth retrying; a genuine
      // exception inside the module will fail identically every time.
      if (normalizeError(cause).kind !== "chunkLoad") throw cause;

      if (attempt < retries) {
        addBreadcrumb("Retrying failed chunk download", { attempt: attempt + 1 });
        await new Promise((resolve) =>
          setTimeout(resolve, delayMs * (attempt + 1)),
        );
      }
    }
  }

  /**
   * Still failing after the retries almost always means a tab that stayed open across a deploy: the old file
   * names no longer exist, so retrying can never work, but a reload picks up the new version and opens the page
   * the visitor was going to. Reload once, quietly, and keep the loader showing meanwhile. A second failure
   * within a minute means something else is wrong, so let the error page explain it.
   */
  if (reloadOnceForNewVersion()) return new Promise<T>(() => {});
  throw lastError;
}

const RELOAD_KEY = "sfs-reloaded-for-new-version";
const RELOAD_WINDOW_MS = 60_000;

function reloadOnceForNewVersion(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Without storage there is no way to avoid a reload loop, so do not reload.
    return false;
  }
  addBreadcrumb("Reloading for a new site version after a chunk failed to load");
  window.location.reload();
  return true;
}
