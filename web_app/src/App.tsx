import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { AppHeader } from "./components/AppHeader";
import { BottomDock } from "./components/BottomDock";
import { HomeTab } from "./components/HomeTab";
import { PageShell } from "./components/PageShell";
import { PullIndicator, usePullToRefresh } from "./components/PullToRefresh";
import { PagerView } from "./components/PagerView";
import { DOCK_TABS } from "./lib/tabs";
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
  WholesalePoolsTab: () => import("./components/WholesalePoolsTab").then((m) => ({ default: m.WholesalePoolsTab })),
  JobsTab: () => import("./components/JobsTab").then((m) => ({ default: m.JobsTab })),
  BudgetAdvisorTab: () => import("./components/BudgetAdvisorTab").then((m) => ({ default: m.BudgetAdvisorTab })),
};
const AdminDashboardPanel = lazy(pages.AdminDashboardPanel);
const CoinsTab = lazy(pages.CoinsTab);
const JobsTab = lazy(pages.JobsTab);
const MarketplaceTab = lazy(pages.MarketplaceTab);
const MessagesTab = lazy(pages.MessagesTab);
const PlusTab = lazy(pages.PlusTab);
const ProfileTab = lazy(pages.ProfileTab);
const ProgressTab = lazy(pages.ProgressTab);
const LaCiteView = lazy(pages.LaCiteView);
const WaslBoxTab = lazy(pages.WaslBoxTab);
const WaslGoTab = lazy(pages.WaslGoTab);
const WaslStayTab = lazy(pages.WaslStayTab);
const WholesalePoolsTab = lazy(pages.WholesalePoolsTab);
const BudgetAdvisorTab = lazy(pages.BudgetAdvisorTab);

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
const TAB_ORDER: TabKey[] = ["home", "waslstay", "waslgo", "waslbox", "market", "messages", "profile", "progress", "coins", "plus", "pools", "budget", "jobs", "lacite"];

/** How long the opening animation stays after it has loaded (ms): the logo draws in about 1.5 s, then holds. */
const SPLASH_MS = 2500;

export default function App() {
  const activeTab = useWaslStore((s) => s.activeTab);
  const viewMode = useWaslStore((s) => s.viewMode);
  const toasts = useWaslStore((s) => s.toasts);
  const dismissToast = useWaslStore((s) => s.dismissToast);
  useBadgeUnlockToasts();
  usePrefetchPages();

  // Accessibility settings from the profile apply to the whole page.
  const settings = useWaslStore((s) => s.settings);
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return window.sessionStorage.getItem("wasl_splash_seen") !== "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!showSplash) return;
    if (settings.reduceMotion) {
      setShowSplash(false);
      return;
    }
    // Safety net if the animation file is slow to load; normally the timer starts when the image is ready
    // (see onLoad below), so the whole logo animation plays from its first frame.
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem("wasl_splash_seen", "1");
      } catch {
        // ignore
      }
      setShowSplash(false);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [showSplash, settings.reduceMotion]);

  const splashTimer = useRef(0);
  const startSplashTimer = () => {
    window.clearTimeout(splashTimer.current);
    // The logo is drawn in about 1.5 s; keep it on screen about a second longer so it is seen in full.
    splashTimer.current = window.setTimeout(dismissSplashRef.current, SPLASH_MS);
  };
  const dismissSplashRef = useRef(() => {});

  // Pull down on a page to refresh it (remounts the page so it loads its data again).
  const [refreshNonce, setRefreshNonce] = useState(0);
  const { pull, refreshing } = usePullToRefresh(() => setRefreshNonce((n) => n + 1), !showSplash);

  const dismissSplash = () => {
    try {
      window.sessionStorage.setItem("wasl_splash_seen", "1");
    } catch {
      // ignore
    }
    setShowSplash(false);
  };
  useEffect(() => {
    const html = document.documentElement.classList;
    html.toggle("w-large-text", settings.largeText);
    html.toggle("w-contrast", settings.highContrast);
    html.toggle("w-reduce-motion", settings.reduceMotion);
  }, [settings.largeText, settings.highContrast, settings.reduceMotion]);

  dismissSplashRef.current = dismissSplash;
  const pageKey = viewMode === "admin" ? "admin" : activeTab;
  const prevTab = useRef<TabKey>(activeTab);
  const direction = useRef(1);
  if (prevTab.current !== activeTab) {
    direction.current = TAB_ORDER.indexOf(activeTab) >= TAB_ORDER.indexOf(prevTab.current) ? 1 : -1;
    prevTab.current = activeTab;
  }

  const swipeable = viewMode === "student" && DOCK_TABS.includes(activeTab);

  // The five menu pages live side by side in the swipe strip; the other pages are shown alone.
  const renderDockPage = (tab: TabKey) => {
    switch (tab) {
      case "home":
        return <HomeTab />;
      case "waslstay":
        return <WaslStayTab />;
      case "waslgo":
        return <WaslGoTab />;
      case "waslbox":
        return <WaslBoxTab />;
      default:
        return <MarketplaceTab />;
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-white text-ink">
      <AppHeader />

      <div className="relative min-h-0 flex-1">
        <PullIndicator pull={pull} refreshing={refreshing} />
        {swipeable ? (
          <main className="h-full">
            <PagerView render={renderDockPage} refreshKey={refreshNonce} />
          </main>
        ) : (
          <main key={`${pageKey}-${refreshNonce}`} data-scroll className="h-full overflow-y-auto overscroll-y-contain">
            <PageShell>
              <div className="w-page" style={{ "--w-dir": direction.current } as CSSProperties}>
                <Suspense
                  fallback={
                    <div className="flex min-h-[55vh] items-center justify-center" aria-busy="true">
                      <img src="/brand/animated/loading-full.gif" alt="Chargement…" className="h-24 w-auto" />
                    </div>
                  }
                >
                  {viewMode === "admin" ? (
                    <AdminDashboardPanel />
                  ) : (
                    <>
                      {activeTab === "profile" && <ProfileTab />}
                      {activeTab === "progress" && <ProgressTab />}
                      {activeTab === "plus" && <PlusTab />}
                      {activeTab === "pools" && <WholesalePoolsTab />}
                      {activeTab === "budget" && <BudgetAdvisorTab />}
                      {activeTab === "jobs" && <JobsTab />}
                      {activeTab === "messages" && <MessagesTab />}
                      {activeTab === "coins" && <CoinsTab />}
                      {activeTab === "lacite" && <LaCiteView />}
                    </>
                  )}
                </Suspense>
              </div>
            </PageShell>
          </main>
        )}
      </div>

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

      {showSplash && (
        <div
          onClick={dismissSplash}
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-white"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Escape" && dismissSplash()}
          aria-label="Bienvenue sur Wasl"
        >
          <img src="/brand/animated/splash.gif" alt="Wasl" onLoad={startSplashTimer} className="h-44 w-auto sm:h-52" />
        </div>
      )}
    </div>
  );
}
