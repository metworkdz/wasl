import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { DOCK_LABELS, DOCK_TABS } from "../lib/tabs";
import { useWaslStore } from "../store/useWaslStore";
import type { TabKey } from "../types/wasl";
import { PageShell } from "./PageShell";

/**
 * The five menu pages side by side in a horizontal scroll-snap strip: swipe (or scroll sideways) to move
 * between them. Each page scrolls up and down on its own and keeps its place. The bottom menu follows the
 * strip, and tapping it scrolls the strip. Pages that are not shown are `inert` (skipped by keyboard and
 * screen readers).
 */
export function PagerView({ render, refreshKey = 0 }: { render: (tab: TabKey) => ReactNode; refreshKey?: number }) {
  const activeTab = useWaslStore((s) => s.activeTab);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const reduceSetting = useWaslStore((s) => s.settings.reduceMotion);
  const index = Math.max(0, DOCK_TABS.indexOf(activeTab));
  const indexRef = useRef(index);
  indexRef.current = index;

  const strip = useRef<HTMLDivElement>(null);
  const moving = useRef(false); // true while the strip scrolls because of a menu tap, so the scroll is not read as a swipe
  const movingTimer = useRef(0);
  const raf = useRef(0);

  // Pages load when first needed: the shown one now, its neighbours next, the rest when the browser is idle.
  const [mounted, setMounted] = useState<Set<TabKey>>(() => new Set([DOCK_TABS[index]]));
  const mount = useCallback((keys: Array<TabKey | undefined>) => {
    setMounted((prev) => {
      const next = new Set(prev);
      keys.forEach((k) => k && next.add(k));
      return next.size === prev.size ? prev : next;
    });
  }, []);
  useEffect(() => {
    mount([DOCK_TABS[index - 1], DOCK_TABS[index], DOCK_TABS[index + 1]]);
  }, [index, mount]);
  useEffect(() => {
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const run = () => mount(DOCK_TABS);
    const id = idle ? idle(run) : window.setTimeout(run, 800);
    return () => (idle ? undefined : window.clearTimeout(id));
  }, [mount]);

  // First paint already at the right page.
  useLayoutEffect(() => {
    const el = strip.current;
    if (el) el.scrollLeft = indexRef.current * el.clientWidth;
  }, []);

  // A menu-driven scroll is over once the strip stops moving (or the browser says so).
  const endMove = useCallback(() => {
    moving.current = false;
    window.clearTimeout(movingTimer.current);
  }, []);
  const startSettleTimer = useCallback(
    (ms: number) => {
      window.clearTimeout(movingTimer.current);
      movingTimer.current = window.setTimeout(endMove, ms);
    },
    [endMove],
  );

  // Menu (or any button elsewhere) changed the page: scroll the strip there.
  useEffect(() => {
    const el = strip.current;
    if (!el || el.clientWidth === 0) return;
    if (Math.round(el.scrollLeft / el.clientWidth) === index) return;
    const instant = reduceSetting || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    moving.current = true;
    startSettleTimer(instant ? 80 : 400);
    el.addEventListener("scrollend", endMove, { once: true });
    el.scrollTo({ left: index * el.clientWidth, behavior: instant ? "auto" : "smooth" });
  }, [index, reduceSetting, startSettleTimer, endMove]);

  // The user swiped: tell the menu which page is shown.
  const onScroll = () => {
    if (moving.current) {
      startSettleTimer(140); // still moving: wait until it has been still for a moment
      return;
    }
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const el = strip.current;
      if (!el || el.clientWidth === 0) return;
      const i = Math.round(el.scrollLeft / el.clientWidth);
      const key = DOCK_TABS[i];
      if (key && i !== indexRef.current) setActiveTab(key);
    });
  };

  // Keep the shown page centred when the window is resized or rotated.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      el.scrollLeft = indexRef.current * el.clientWidth;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Left and right arrow keys, when nothing is being typed and no sheet is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && t !== document.body && t !== strip.current && !t.closest('nav[aria-label="Navigation principale"]')) return;
      if (document.querySelector('[role="dialog"]')) return;
      const next = DOCK_TABS[indexRef.current + (e.key === "ArrowRight" ? 1 : -1)];
      if (next) {
        e.preventDefault();
        setActiveTab(next);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setActiveTab]);

  return (
    <div ref={strip} tabIndex={-1} onScroll={onScroll} className="w-strip flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden outline-none">
      {DOCK_TABS.map((key, i) => (
        <section
          key={key}
          data-scroll
          aria-label={DOCK_LABELS[key]}
          inert={i !== index}
          className="h-full w-full shrink-0 snap-start snap-always overflow-x-hidden overflow-y-auto overscroll-y-contain"
        >
          {mounted.has(key) && (
            <PageShell>
              <Suspense key={refreshKey} fallback={<div className="min-h-[60vh]" aria-busy="true" />}>{render(key)}</Suspense>
            </PageShell>
          )}
        </section>
      ))}
    </div>
  );
}
