import { createPortal } from "react-dom";
import { SubBrandLogo, type SubBrand } from "./Brand";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { useWaslStore } from "../store/useWaslStore";

export const formatDa = (n: number) => (n === 0 ? "Gratuit" : `${n.toLocaleString("fr-FR")} DA`);

export function matchesQuery(query: string, ...fields: Array<string | undefined>) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => f?.toLowerCase().includes(q));
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** A titled horizontal rail with previous/next buttons, like the reference home page. */
export function RailSection({
  title,
  subtitle,
  children,
  extra,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  extra?: ReactNode;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = railRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section>
      <SectionHeader
        title={title}
        subtitle={subtitle}
        action={
          <div className="flex items-center gap-2">
            {extra}
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scroll(-1)}
                aria-label="Précédent"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink hover:border-[#cfccc4]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scroll(1)}
                aria-label="Suivant"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink hover:border-[#cfccc4]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        }
      />
      <div ref={railRef} className="w-rail">
        {children}
      </div>
    </section>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl bg-sand px-6 py-10 text-center text-sm text-muted">{children}</div>;
}

export function PageIntro({
  title,
  subtitle,
  brand,
  tag,
  children,
}: {
  title: string;
  subtitle?: string;
  brand?: SubBrand;
  /** Small label next to the title, for example "Mode vendeur". */
  tag?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {brand ? (
          <div className="flex flex-wrap items-center gap-3">
            <SubBrandLogo brand={brand} className="h-8 sm:h-9" />
            <h1 className="sr-only">{title}</h1>
            {tag && <span className="rounded-full bg-night px-3 py-1 text-xs font-semibold tracking-normal text-white">{tag}</span>}
          </div>
        ) : (
          <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-3xl font-bold tracking-tight text-ink">
            {title}
            {tag && <span className="rounded-full bg-night px-3 py-1 text-xs font-semibold tracking-normal text-white">{tag}</span>}
          </h1>
        )}
        {subtitle && <p className="mt-1.5 max-w-xl text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

/** Overlays render into <body>: the animated page wrapper would otherwise trap `position: fixed`. */
export function Portal({ children }: { children: ReactNode }) {
  return createPortal(children, document.body);
}

export interface ModeOption<T extends string> {
  key: T;
  label: string;
  icon?: LucideIcon;
  /** Small counter shown after the label (for example the number of active listings). */
  badge?: number;
}

/** Two or three options in a pill: a dark thumb slides under the active one (same motion as the reference artifact). */
export function ModeSwitch<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<ModeOption<T>>;
  value: T;
  onChange: (key: T) => void;
  label: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const index = Math.max(0, options.findIndex((o) => o.key === value));

  const move = (to: number) => {
    const next = (to + options.length) % options.length;
    onChange(options[next].key);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); move(index + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); move(index - 1); }
      }}
      className="relative grid w-full rounded-full border border-line bg-white p-1 shadow-[0_2px_10px_rgba(0,41,59,0.08)] sm:w-auto sm:min-w-[340px] sm:max-w-[420px]"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="w-switch-thumb pointer-events-none absolute top-1 bottom-1 left-1 rounded-full bg-night"
        style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o, i) => {
        const on = i === index;
        const Icon = o.icon;
        return (
          <button
            key={o.key}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.key)}
            className={`relative z-10 flex min-w-0 items-center justify-center rounded-full py-2.5 font-semibold whitespace-nowrap transition-colors duration-200 ${options.length > 2 ? "gap-1.5 px-1.5 text-[13px] sm:gap-2 sm:px-3 sm:text-[15px]" : "gap-2 px-4 text-[15px]"} ${on ? "text-white" : "text-body hover:text-ink"}`}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]" />}
            {o.label}
            {o.badge ? <span className={`rounded-full px-1.5 text-xs tabular-nums ${on ? "bg-white/20" : "bg-sand-deep"}`}>{o.badge}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Wraps the content of a mode. When `modeKey` changes, the old content flips away around its
 * vertical axis (200 ms), then the new content flips in (300 ms). With reduced motion, it swaps at once.
 */
export function FlipPanel({ modeKey, children }: { modeKey: string; children: ReactNode }) {
  const reduceSetting = useWaslStore((s) => s.settings.reduceMotion);
  const reduce = reduceSetting || (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [shown, setShown] = useState(modeKey);
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const latest = useRef<ReactNode>(children);
  const timers = useRef<number[]>([]);

  // While the panel shows the current mode, remember its content so it can still be drawn during the flip-out.
  if (shown === modeKey) latest.current = children;

  useEffect(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    if (shown === modeKey) {
      setPhase("idle");
      return;
    }
    if (reduce) {
      setShown(modeKey);
      setPhase("idle");
      return;
    }
    setPhase("out");
    timers.current.push(
      window.setTimeout(() => {
        setShown(modeKey);
        setPhase("in");
        timers.current.push(window.setTimeout(() => setPhase("idle"), 300));
      }, 200),
    );
    return () => timers.current.forEach(window.clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeKey]);

  return (
    <div className="overflow-x-clip">
      <div role="tabpanel" className={phase === "out" ? "w-flip-out" : phase === "in" ? "w-flip-in" : undefined}>
        {shown === modeKey ? children : latest.current}
      </div>
    </div>
  );
}
