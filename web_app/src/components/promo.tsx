import { useEffect, useRef, useState } from "react";
import { ArrowRight, Crown } from "lucide-react";
import { SPONSOR_SLIDES } from "../data/catalog";
import { useWaslStore } from "../store/useWaslStore";
import type { TabKey } from "../types/wasl";
import { Illustration, type Scene, type Tone } from "./Illustration";

/** Sponsor and pack slides: one wide slide at a time, swipeable, advances every 6 s. */
export function SponsorSlides() {
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const reduceMotion = useWaslStore((s) => s.settings.reduceMotion);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
  };

  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = window.setInterval(() => goTo((index + 1) % SPONSOR_SLIDES.length), 6000);
    return () => window.clearInterval(t);
  });

  return (
    <section aria-label="Sponsors et packs" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto rounded-3xl [scrollbar-width:none]"
      >
        {SPONSOR_SLIDES.map((s) => (
          <article
            key={s.id}
            className={`flex w-full shrink-0 snap-start items-center gap-4 p-5 sm:p-6 ${
              s.kind === "plus" ? "w-plus-card" : s.kind === "pack" ? "bg-sun-soft" : "bg-leaf-soft"
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className={`text-xs font-bold ${s.kind === "plus" ? "text-plus" : s.kind === "pack" ? "text-gold" : "text-leaf-deep"}`}>
                {s.kind === "plus" && <Crown className="mr-1 inline h-3.5 w-3.5" />}
                {s.eyebrow}
              </p>
              <h3 className={`mt-1 text-lg leading-tight font-bold sm:text-xl ${s.kind === "plus" ? "text-white" : "text-ink"}`}>{s.title}</h3>
              <p className={`mt-1 text-sm ${s.kind === "plus" ? "text-[#cfdbe1]" : "text-body"}`}>{s.text}</p>
              <button
                type="button"
                onClick={() => setActiveTab(s.tab as TabKey)}
                className={`mt-3 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                  s.kind === "plus" ? "bg-plus text-ink" : "bg-white text-ink"
                }`}
              >
                {s.cta} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {s.logo ? (
              <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl bg-white p-2.5 shadow-xs sm:h-24 sm:w-28">
                <img src={s.logo} alt={s.eyebrow} className="max-h-full max-w-full rounded-lg object-contain" />
              </div>
            ) : (
              <Illustration scene={s.scene as Scene} tone={s.tone as Tone} className="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28" />
            )}
          </article>
        ))}
      </div>
      <div className="mt-2.5 flex justify-center gap-1.5">
        {SPONSOR_SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Diapositive ${i + 1}`}
            aria-current={i === index}
            className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-ink" : "w-1.5 bg-sand-deep"}`}
          />
        ))}
      </div>
    </section>
  );
}
