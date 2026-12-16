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
  const buttons = useRef<Partial<Record<TabKey, HTMLButtonElement | null>>>({});
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  // The pill slides under the active tab; measured after layout and on resize.
  useLayoutEffect(() => {
    const measure = () => {
      const el = buttons.current[activeTab];
      setPill(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null);
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeTab]);

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-3 bottom-3 z-[900] mx-auto flex max-w-md items-center justify-between rounded-[26px] border border-line bg-white/95 p-1.5 shadow-[0_2px_6px_rgba(0,41,59,0.08),0_16px_40px_rgba(0,41,59,0.18)] backdrop-blur sm:inset-x-0 sm:bottom-5 sm:w-fit sm:max-w-none sm:justify-start sm:gap-1 sm:rounded-full sm:p-2"
    >
      {pill && (
        <span
          aria-hidden="true"
          className="w-dock-indicator absolute top-0 left-0 rounded-[20px] bg-leaf-soft sm:rounded-full"
          style={{ width: pill.w, height: pill.h, transform: `translate(${pill.x}px, ${pill.y}px)` }}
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
            className={`relative flex h-[58px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[20px] text-[11px] font-semibold transition-[color,transform] duration-200 active:scale-90 sm:h-12 sm:flex-none sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:text-sm ${
              isActive ? "text-leaf-deep" : "text-ink hover:bg-sand/70"
            }`}
          >
            <Icon key={isActive ? "on" : "off"} className={`h-[22px] w-[22px] ${isActive ? "w-pop" : ""}`} strokeWidth={isActive ? 2.2 : 1.8} />
            <span className={isActive ? "w-label-in truncate" : "truncate sm:hidden"}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
