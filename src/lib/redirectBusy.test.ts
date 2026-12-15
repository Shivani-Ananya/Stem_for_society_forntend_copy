import { describe, expect, it, vi } from "vitest";
import { watchPageRestore } from "./redirectBusy";

function pageshow(persisted: boolean): Event {
  const event = new Event("pageshow");
  Object.defineProperty(event, "persisted", { value: persisted });
  return event;
}

describe("watchPageRestore", () => {
  it("fires when the page comes back from the back/forward cache", () => {
    const onRestore = vi.fn();
    const unwatch = watchPageRestore(onRestore);
    window.dispatchEvent(pageshow(true));
    expect(onRestore).toHaveBeenCalledTimes(1);
    unwatch();
  });

  it("ignores an ordinary first load", () => {
    const onRestore = vi.fn();
    const unwatch = watchPageRestore(onRestore);
    window.dispatchEvent(pageshow(false));
    expect(onRestore).not.toHaveBeenCalled();
    unwatch();
  });

  it("stops listening once unwatched", () => {
    const onRestore = vi.fn();
    watchPageRestore(onRestore)();
    window.dispatchEvent(pageshow(true));
    expect(onRestore).not.toHaveBeenCalled();
  });
});

describe("useRedirectBusy", () => {
  // Renders the hook in a real React root (no testing-library in this project) and exposes its latest value.
  async function mountHook() {
    const React = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { act } = React;
    const { useRedirectBusy } = await import("./redirectBusy");
    const latest: { current: ReturnType<typeof useRedirectBusy> | null } = { current: null };
    function Probe() {
      latest.current = useRedirectBusy();
      return null;
    }
    const host = document.createElement("div");
    const root = createRoot(host);
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    await act(async () => root.render(React.createElement(Probe)));
    return { latest, act, unmount: () => act(() => root.unmount()) };
  }

  it("is no longer busy when the visitor comes back with the Back button", async () => {
    const { latest, act, unmount } = await mountHook();
    act(() => latest.current!.start());
    act(() => latest.current!.leaving());
    expect(latest.current!.busy).toBe(true);
    act(() => {
      window.dispatchEvent(pageshow(true));
    });
    expect(latest.current!.busy).toBe(false);
    unmount();
  });

  it("comes back by itself if the page never actually leaves (Stop pressed)", async () => {
    vi.useFakeTimers();
    try {
      const { latest, act, unmount } = await mountHook();
      act(() => latest.current!.start());
      act(() => latest.current!.leaving());
      act(() => vi.advanceTimersByTime(9_000));
      expect(latest.current!.busy).toBe(true);
      act(() => vi.advanceTimersByTime(1_500));
      expect(latest.current!.busy).toBe(false);
      unmount();
    } finally {
      vi.useRealTimers();
    }
  });
});
