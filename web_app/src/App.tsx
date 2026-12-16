import { Suspense, lazy, useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { AppHeader } from "./components/AppHeader";
import { BottomDock } from "./components/BottomDock";
import { HomeTab } from "./components/HomeTab";
import { useBadgeUnlockToasts } from "./lib/useBadgeUnlockToasts";
import { TicketQrModal } from "./components/TicketQrModal";
import { useWaslStore } from "./store/useWaslStore";
import type { TabKey } from "./types/wasl";

// Every page except Home is loaded on demand, so the first screen downloads quickly.
const pages = {
  AdminDashboardPanel: () => import("./components/AdminDashboardPanel").then((m) => ({ default: m.AdminDashboardPanel })),
  CoinsTab: () => import("./components/CoinsTab").then((m) => ({ default: m.CoinsTab })),
  MarketplaceTab: () => import("./components/MarketplaceTab").then((m) => ({ default: m.MarketplaceTab })),
  MessagesTab: () => import("./components/MessagesTab").then((m) => ({ default: m.MessagesTab })),
  PlusTab: () => import("./components/PlusTab").then((m) => ({ default: m.PlusTab })),
  ProfileTab: () => import("./components/ProfileTab").then((m) => ({ default: m.ProfileTab })),
  ProgressTab: () => import("./components/ProgressTab").then((m) => ({ default: m.ProgressTab })),
  LaCiteView: () => import("./components/LaCiteDrawer").then((m) => ({ default: m.LaCiteView })),
  WaslBoxTab: () => import("./components/WaslBoxTab").then((m) => ({ default: m.WaslBoxTab })),
  WaslGoTab: () => import("./components/WaslGoTab").then((m) => ({ default: m.WaslGoTab })),
  WaslStayTab: () => import("./components/WaslStayTab").then((m) => ({ default: m.WaslStayTab })),
  WaslWalletView: () => import("./components/WaslWalletModal").then((m) => ({ default: m.WaslWalletView })),
};
const AdminDashboardPanel = lazy(pages.AdminDashboardPanel);
const CoinsTab = lazy(pages.CoinsTab);
const MarketplaceTab = lazy(pages.MarketplaceTab);
const MessagesTab = lazy(pages.MessagesTab);
const PlusTab = lazy(pages.PlusTab);
const ProfileTab = lazy(pages.ProfileTab);
const ProgressTab = lazy(pages.ProgressTab);
const LaCiteView = lazy(pages.LaCiteView);
const WaslBoxTab = lazy(pages.WaslBoxTab);
const WaslGoTab = lazy(pages.WaslGoTab);
const WaslStayTab = lazy(pages.WaslStayTab);
const WaslWalletView = lazy(pages.WaslWalletView);

/** Once the first screen is ready, fetch the other pages in the background so tab changes stay instant. */
function usePrefetchPages() {
  useEffect(() => {
    const run = () => Object.values(pages).forEach((load) => void load());
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const id = idle ? idle(run) : window.setTimeout(run, 1500);
    return () => (idle ? undefined : window.clearTimeout(id));
  }, []);
}

// Left-to-right order of the pages, matching the bottom menu, so a page slides in from
// the side of the tab you moved towards.
const TAB_ORDER: TabKey[] = ["home", "waslstay", "waslgo", "waslbox", "market", "messages", "profile", "progress", "coins", "plus", "waslwallet", "lacite"];

export default function App() {
  const activeTab = useWaslStore((s) => s.activeTab);
  const viewMode = useWaslStore((s) => s.viewMode);
  const toasts = useWaslStore((s) => s.toasts);
  const dismissToast = useWaslStore((s) => s.dismissToast);
  useBadgeUnlockToasts();
  usePrefetchPages();

  // Accessibility settings from the profile apply to the whole page.
  const settings = useWaslStore((s) => s.settings);
  useEffect(() => {
    const html = document.documentElement.classList;
    html.toggle("w-large-text", settings.largeText);
    html.toggle("w-contrast", settings.highContrast);
    html.toggle("w-reduce-motion", settings.reduceMotion);
  }, [settings.largeText, settings.highContrast, settings.reduceMotion]);

  const pageKey = viewMode === "admin" ? "admin" : activeTab;
  const prevTab = useRef<TabKey>(activeTab);
  const direction = useRef(1);
  if (prevTab.current !== activeTab) {
    direction.current = TAB_ORDER.indexOf(activeTab) >= TAB_ORDER.indexOf(prevTab.current) ? 1 : -1;
    prevTab.current = activeTab;
  }

  return (
    <div className="min-h-screen bg-white text-ink">
      <AppHeader />

      <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-36 lg:px-6 lg:pt-8">
        <div key={pageKey} className="w-page" style={{ "--w-dir": direction.current } as CSSProperties}>
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
        {viewMode === "admin" ? (
          <AdminDashboardPanel />
        ) : (
          <>
            {activeTab === "home" && <HomeTab />}
            {activeTab === "profile" && <ProfileTab />}
            {activeTab === "progress" && <ProgressTab />}
            {activeTab === "plus" && <PlusTab />}
            {activeTab === "waslgo" && <WaslGoTab />}
            {activeTab === "waslbox" && <WaslBoxTab />}
            {activeTab === "waslstay" && <WaslStayTab />}
            {activeTab === "waslwallet" && <WaslWalletView />}
            {activeTab === "market" && <MarketplaceTab />}
            {activeTab === "messages" && <MessagesTab />}
            {activeTab === "coins" && <CoinsTab />}
            {activeTab === "lacite" && <LaCiteView />}
          </>
        )}
        </Suspense>
        </div>

        <footer className="mt-16 flex flex-wrap justify-between gap-2 border-t border-line pt-6 text-xs text-muted">
          <span>Wasl est un prototype réalisé pendant le Bootcamp 1.0 Campus Reboot, USTO-MB.</span>
          <span>Oran, 2026</span>
        </footer>
      </main>

      {viewMode === "student" && <BottomDock />}

      <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-28 left-4 z-[1100] flex flex-col-reverse items-end gap-2 sm:left-auto sm:w-80">
        {toasts.map((toast) => (
          <button
            key={toast.id}
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="w-page pointer-events-auto w-full rounded-2xl bg-night p-4 text-left text-white shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
          >
            <div className="text-sm font-bold">{toast.title}</div>
            <div className="mt-0.5 text-[13px] text-[#c4c4c4]">{toast.detail}</div>
          </button>
        ))}
      </div>

      <TicketQrModal />
    </div>
  );
}
