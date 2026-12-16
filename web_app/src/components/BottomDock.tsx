import { useLayoutEffect, useRef, useState } from "react";
import { BedDouble, Car, Home, Store, UtensilsCrossed } from "lucide-react";
import { useWaslStore } from "../store/useWaslStore";
import type { TabKey } from "../types/wasl";

// The 5 main pages. Profile lives at the top of the screen.
const ITEMS: Array<{ key: TabKey; label: string; icon: typeof Home }> = [
  { key: "home", label: "Accueil", icon: Home },
  { key: "waslstay", label: "Séjours", icon: BedDouble },
  { key: "waslgo", label: "Trajets", icon: Car },
  { key: "waslbox", label: "Paniers", icon: UtensilsCrossed },
  { key: "market", label: "Marketplace", icon: Store },
];

export function BottomDock() {
  const activeTab = useWaslStore((s) => s.activeTab);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const navRef = useRef<HTMLElement | null>(null);
  const buttons = useRef<Partial<Record<TabKey, HTMLButtonElement | null>>>({});
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  // The pill slides under the active tab; measured after layout, font load, and container resize.
  useLayoutEffect(() => {
    const measure = () => {
      const el = buttons.current[activeTab];
      setPill(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null);
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = typeof ResizeObserver !== "undefined" && navRef.current ? new ResizeObserver(measure) : null;
    if (ro && navRef.current) ro.observe(navRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeTab]);

  return (
    <div className="relative z-[950] w-full shrink-0 border-t border-line/70 bg-white/95 px-3 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:pointer-events-none sm:fixed sm:inset-x-0 sm:bottom-5 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
      <nav
        ref={navRef}
        aria-label="Navigation principale"
        className="relative mx-auto flex w-full max-w-md items-center justify-between rounded-[24px] border border-line bg-white p-1.5 shadow-[0_2px_10px_rgba(0,41,59,0.08)] sm:pointer-events-auto sm:w-fit sm:max-w-none sm:justify-start sm:gap-1 sm:rounded-full sm:bg-white/95 sm:p-2 sm:shadow-[0_2px_6px_rgba(0,41,59,0.08),0_16px_40px_rgba(0,41,59,0.18)] sm:backdrop-blur"
      >
        {pill && (
          <span
            aria-hidden="true"
            className="w-dock-indicator pointer-events-none absolute top-0 left-0 rounded-[18px] bg-leaf-soft sm:rounded-full"
            style={{ width: pill.w, height: pill.h, transform: `translate3d(${pill.x}px, ${pill.y}px, 0)` }}
          />
        )}
        {ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              ref={(el) => {
                buttons.current[key] = el;
              }}
              type="button"
              onClick={() => setActiveTab(key)}
              aria-current={isActive ? "page" : undefined}
              aria-label={label}
              className={`relative flex h-[54px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] text-[11px] font-semibold transition-colors duration-200 active:scale-95 sm:h-12 sm:flex-none sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:text-sm ${
                isActive ? "text-leaf-deep" : "text-ink hover:bg-sand/70"
              }`}
            >
              <Icon
                className={`h-[21px] w-[21px] transition-transform duration-200 ease-out ${isActive ? "scale-110" : "scale-100"}`}
                strokeWidth={isActive ? 2.2 : 1.8}
              />
              <span className={isActive ? "truncate" : "truncate sm:hidden"}>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
