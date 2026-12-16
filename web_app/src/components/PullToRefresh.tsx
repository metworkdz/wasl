import { useEffect, useRef, useState } from "react";

// Pull down on any page (when it is scrolled to the top) to refresh it. A small card with the Wasl loading
// animation follows your finger; past the threshold, letting go reloads the page content.

const THRESHOLD = 72; // px of pull needed
const MAX_PULL = 110;
const HOLD_MS = 1100; // the loading animation stays visible this long

/** The nearest scrolling page element above `el` (pages are marked with `data-scroll`). */
function scrollParent(el: EventTarget | null): HTMLElement | null {
  let node = el instanceof HTMLElement ? el : null;
  while (node) {
    if (node.hasAttribute("data-scroll")) return node;
    node = node.parentElement;
  }
  return null;
}

/** True when something scrollable inside the page (a sheet, a list) is under the finger and not at its top. */
function insideScrolledInner(target: EventTarget | null, page: HTMLElement): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== page) {
    const style = window.getComputedStyle(node);
    const scrollsY = /(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight;
    if (scrollsY && node.scrollTop > 0) return true;
    node = node.parentElement;
  }
  return false;
}

export function usePullToRefresh(onRefresh: () => void, enabled: boolean) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const state = useRef({ startY: 0, startX: 0, active: false, decided: false, pulling: false, dist: 0, busy: false });
  const cb = useRef(onRefresh);
  cb.current = onRefresh;

  useEffect(() => {
    if (!enabled) return;
    const s = state.current;

    const onStart = (e: TouchEvent) => {
      if (s.busy || e.touches.length !== 1) return;
      if (document.querySelector('[role="dialog"]')) return; // sheets handle their own scroll
      const page = scrollParent(e.target);
      if (!page || page.scrollTop > 0 || insideScrolledInner(e.target, page)) return;
      s.active = true;
      s.decided = false;
      s.pulling = false;
      s.dist = 0;
      s.startY = e.touches[0].clientY;
      s.startX = e.touches[0].clientX;
    };

    const onMove = (e: TouchEvent) => {
      if (!s.active || s.busy) return;
      const dy = e.touches[0].clientY - s.startY;
      const dx = e.touches[0].clientX - s.startX;
      if (!s.decided) {
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
        s.decided = true;
        // A sideways swipe (menu pages) or an upward scroll is not a pull.
        if (Math.abs(dx) > Math.abs(dy) || dy < 0) {
          s.active = false;
          return;
        }
        s.pulling = true;
      }
      if (!s.pulling) return;
      if (e.cancelable) e.preventDefault();
      // Rubber band: the further you pull, the heavier it gets.
      s.dist = Math.min(MAX_PULL, dy * 0.55);
      setPull(s.dist);
    };

    const onEnd = () => {
      if (!s.active) return;
      const done = s.pulling && s.dist >= THRESHOLD;
      s.active = false;
      s.pulling = false;
      if (!done) {
        setPull(0);
        return;
      }
      s.busy = true;
      setRefreshing(true);
      setPull(THRESHOLD * 0.8);
      window.setTimeout(() => {
        cb.current();
        window.setTimeout(() => {
          setRefreshing(false);
          setPull(0);
          s.busy = false;
        }, 250);
      }, HOLD_MS);
    };

    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onEnd, { passive: true });
    document.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      document.removeEventListener("touchcancel", onEnd);
    };
  }, [enabled]);

  return { pull, refreshing };
}

/** The card that follows the pull. Place it inside a `relative` container, over the page. */
export function PullIndicator({ pull, refreshing }: { pull: number; refreshing: boolean }) {
  const visible = pull > 2 || refreshing;
  const progress = Math.min(1, pull / THRESHOLD);
  return (
    <div
      aria-hidden={!visible}
      role="status"
      aria-label={refreshing ? "Actualisation…" : undefined}
      className="pointer-events-none absolute top-0 left-1/2 z-[60] -ml-[30px]"
      style={{
        transform: `translateY(${visible ? Math.max(8, pull - 30) : -70}px) scale(${refreshing ? 1 : 0.6 + 0.4 * progress})`,
        opacity: visible ? (refreshing ? 1 : Math.min(1, progress * 1.4)) : 0,
        transition: pull === 0 || refreshing ? "transform 260ms cubic-bezier(0.22,1,0.36,1), opacity 200ms" : "none",
      }}
    >
      <div className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgba(0,41,59,0.18)] ring-1 ring-line">
        {refreshing ? (
          <img src="/brand/animated/loading-icon.gif" alt="" className="h-11 w-11" />
        ) : (
          <img
            src="/brand/wasl-icon.svg"
            alt=""
            className="h-9 w-9"
            style={{ transform: `rotate(${progress * 270}deg)`, opacity: 0.35 + 0.65 * progress }}
          />
        )}
      </div>
    </div>
  );
}
