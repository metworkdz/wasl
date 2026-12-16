import type { ReactNode } from "react";

/** Content frame shared by every page: demo banner, centred column, footer. Sits inside a scrolling container. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="bg-night px-4 py-1.5 text-center text-xs text-white">
        Prototype Bootcamp 1.0 Campus Reboot. <span className="text-[#6ee7b7]">Toutes les données sont des exemples.</span>
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-36 lg:px-6 lg:pt-8">
        {children}
        <footer className="mt-16 flex flex-wrap justify-between gap-2 border-t border-line pt-6 text-xs text-muted">
          <span>Wasl est un prototype réalisé pendant le Bootcamp 1.0 Campus Reboot, USTO-MB.</span>
          <span>Oran, 2026</span>
        </footer>
      </div>
    </>
  );
}
