import type { ReactNode } from "react";

/** Content frame shared by every page: centred column and clean footer. Sits inside a scrolling container. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-5 pb-10 sm:pb-36 lg:px-6 lg:pt-8">
      {children}
      <footer className="mt-16 flex flex-wrap justify-between gap-2 border-t border-line pt-6 text-xs text-muted">
        <span>Wasl · وصل — La vie étudiante connectée</span>
        <span>Oran, 2026</span>
      </footer>
    </div>
  );
}
