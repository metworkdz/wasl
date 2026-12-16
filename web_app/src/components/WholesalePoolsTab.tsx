import { useEffect, useMemo, useState } from "react";
import {
  Apple,
  ArrowRight,
  Check,
  Coffee,
  Droplet,
  Fish,
  MapPin,
  Minus,
  Package,
  Plus,
  QrCode,
  Sparkles,
  Users,
  Wheat,
  X,
  type LucideIcon,
} from "lucide-react";
import { fetchPoolRanking, rankWholesalePoolsLocal } from "../lib/api";
import { useWaslStore } from "../store/useWaslStore";
import type { RankedPoolScore, WholesaleCategory, WholesaleIconKey, WholesalePool } from "../types/wasl";
import { EmptyState, PageIntro, Portal, matchesQuery } from "./ui";

const ICON_MAP: Record<WholesaleIconKey, LucideIcon> = {
  wheat: Wheat,
  droplet: Droplet,
  fish: Fish,
  coffee: Coffee,
  apple: Apple,
  package: Package,
  sparkles: Sparkles,
};

const CATEGORY_STYLE: Record<
  WholesaleCategory,
  { label: string; chipBg: string; bar: string; cardBorder: string; iconColor: string }
> = {
  courses: {
    label: "Courses",
    chipBg: "bg-leaf-soft text-leaf-deep",
    bar: "bg-brand",
    cardBorder: "border-leaf/25",
    iconColor: "text-leaf-deep",
  },
  petit_dej: {
    label: "Petit-déj",
    chipBg: "bg-sun-soft text-gold-deep",
    bar: "bg-sun",
    cardBorder: "border-sun/35",
    iconColor: "text-gold-deep",
  },
  examens: {
    label: "Examens",
    chipBg: "bg-bnat-soft text-bnat",
    bar: "bg-bnat",
    cardBorder: "border-bnat/30",
    iconColor: "text-bnat",
  },
  hygiene: {
    label: "Hygiène",
    chipBg: "bg-navy-soft text-ink",
    bar: "bg-night",
    cardBorder: "border-ink/20",
    iconColor: "text-ink",
  },
};

const CATEGORY_PRESETS: Array<{ id: WholesaleCategory; label: string; defaultTitle: string; icon: LucideIcon }> = [
  { id: "courses", label: "Courses", defaultTitle: "Courses de base", icon: Wheat },
  { id: "petit_dej", label: "Petit-déj", defaultTitle: "Pack petit-déj & café", icon: Coffee },
  { id: "examens", label: "Examens", defaultTitle: "Pack révisions", icon: Apple },
  { id: "hygiene", label: "Hygiène", defaultTitle: "Pack résidence", icon: Sparkles },
];

const PICKUP_SPOTS = [
  "Résidence Belgaïd Bloc C",
  "USTO-MB Porte 1",
  "Bir El Djir · Cité U",
  "Es-Sénia · Campus",
];

const HERO_AMOUNTS = [2000, 3000, 4000, 5000];
const CREATE_SHARES = [1000, 1500, 2000, 3000, 4000, 5000];

function formatQty(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(".", ",");
}

export function WholesalePoolsTab({ embedded = false }: { embedded?: boolean }) {
  const wholesalePools = useWaslStore((s) => s.wholesalePools);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const personas = useWaslStore((s) => s.personas);
  const query = useWaslStore((s) => s.query);
  const joinWholesalePool = useWaslStore((s) => s.joinWholesalePool);
  const openPoolTicket = useWaslStore((s) => s.openPoolTicket);
  const createWholesalePool = useWaslStore((s) => s.createWholesalePool);

  const persona = personas[activePersonaId];
  const [filter, setFilter] = useState<"all" | "urgent" | "mine">("all");
  const [heroSize, setHeroSize] = useState<5 | 10>(10);
  const [heroAmountDa, setHeroAmountDa] = useState<number>(2000);
  const [selectedPool, setSelectedPool] = useState<WholesalePool | null>(null);
  const [joinParts, setJoinParts] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  const [category, setCategory] = useState<WholesaleCategory>("courses");
  const [title, setTitle] = useState("Courses de base");
  const [shareDa, setShareDa] = useState(2000);
  const [targetMembers, setTargetMembers] = useState<5 | 10>(10);
  const [pickupSpot, setPickupSpot] = useState(PICKUP_SPOTS[0]);

  const localRanked = useMemo(() => rankWholesalePoolsLocal(wholesalePools), [wholesalePools]);
  const [ranked, setRanked] = useState<RankedPoolScore[]>(localRanked);

  useEffect(() => {
    setRanked(localRanked);
    let mounted = true;
    fetchPoolRanking(wholesalePools).then((res) => {
      if (mounted) setRanked(res.data);
    });
    return () => {
      mounted = false;
    };
  }, [wholesalePools, localRanked]);

  useEffect(() => {
    setJoinParts(1);
  }, [selectedPool?.id]);

  const rankMap = useMemo(() => new Map(ranked.map((r, i) => [r.poolId, { ...r, order: i }])), [ranked]);

  const visiblePools = useMemo(() => {
    const filtered = wholesalePools.filter((pool) => {
      if (!matchesQuery(query, pool.title, pool.pickupSpot, pool.organizerName, pool.category)) return false;
      const isMine = pool.joinedBy.includes(activePersonaId);
      const spotsLeft = pool.targetMembers - pool.currentMembers;
      if (filter === "mine") return isMine;
      if (filter === "urgent") return spotsLeft > 0 && spotsLeft <= 2;
      return true;
    });
    return filtered.sort((a, b) => (rankMap.get(a.id)?.order ?? 99) - (rankMap.get(b.id)?.order ?? 99));
  }, [wholesalePools, query, filter, activePersonaId, rankMap]);

  const heroDiscount = heroSize === 10 ? 0.28 : 0.18;
  const heroValueDa = Math.round(heroAmountDa / (1 - heroDiscount) / 50) * 50;
  const heroBonusDa = heroValueDa - heroAmountDa;
  const heroSoloWidthPct = Math.round((heroAmountDa / Math.max(1, heroValueDa)) * 100);
  const heroScale = (heroAmountDa / 2000) * (heroSize === 10 ? 1 : 0.88);

  const heroHaulItems: Array<{ label: string; icon: WholesaleIconKey }> = [
    { label: `${Math.max(1, Math.round(3 * heroScale))} pâtes`, icon: "wheat" },
    { label: `${formatQty(2 * heroScale)} L huile`, icon: "droplet" },
    { label: `${Math.max(1, Math.round(4 * heroScale))} thons`, icon: "fish" },
    { label: `${formatQty(1.5 * heroScale)} kg lentilles`, icon: "package" },
  ];

  const previewDiscount = targetMembers === 10 ? 28 : 18;
  const previewValueDa = Math.round(shareDa / (1 - previewDiscount / 100) / 50) * 50;
  const previewGainDa = previewValueDa - shareDa;

  return (
    <div className="space-y-5">
      {!embedded && (
        <PageIntro brand="box" title="Wasl Box">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            disabled={persona?.isAdmin}
            className="w-btn w-btn-primary w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Ouvrir un groupe
          </button>
        </PageIntro>
      )}

      {/* Hero Deal Visualizer — Compact, Responsive & Visual */}
      <section className="rounded-3xl bg-night p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            {heroAmountDa.toLocaleString("fr-FR")} DA →{" "}
            <span className="text-brand">{heroValueDa.toLocaleString("fr-FR")} DA</span>
          </h2>

          <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-1">
            <button
              type="button"
              onClick={() => setHeroAmountDa((v) => Math.max(1000, v - 500))}
              disabled={heroAmountDa <= 1000}
              aria-label="Retirer 500 DA"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:opacity-35"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[74px] text-center text-xs font-bold tabular-nums">
              {heroAmountDa.toLocaleString("fr-FR")} DA
            </span>
            <button
              type="button"
              onClick={() => setHeroAmountDa((v) => Math.min(10000, v + 500))}
              disabled={heroAmountDa >= 10000}
              aria-label="Ajouter 500 DA"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:opacity-35"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Full-width responsive pills */}
        <div className="mt-3.5 grid grid-cols-4 gap-1.5">
          {HERO_AMOUNTS.map((amt) => {
            const active = heroAmountDa === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => setHeroAmountDa(amt)}
                className={`rounded-full py-1.5 text-center text-xs font-bold tabular-nums transition ${
                  active ? "bg-brand text-ink" : "bg-white/10 text-[#cbd5db] hover:bg-white/20"
                }`}
              >
                {amt.toLocaleString("fr-FR")}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 grid w-full grid-cols-2 rounded-full bg-white/10 p-1">
          {([5, 10] as const).map((size) => {
            const active = heroSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setHeroSize(size)}
                className={`rounded-full py-1.5 text-xs font-bold transition ${
                  active ? "bg-white text-ink" : "text-[#cbd5db] hover:text-white"
                }`}
              >
                {size} étudiants (−{size === 10 ? "28" : "18"} %)
              </button>
            );
          })}
        </div>

        {/* Clean 2-bar growth comparison */}
        <div className="mt-4 space-y-2">
          <div>
            <div className="mb-1 flex justify-between text-xs text-[#cbd5db]">
              <span>Seul</span>
              <span className="tabular-nums">{heroAmountDa.toLocaleString("fr-FR")} DA</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-white/45 transition-all duration-300"
                style={{ width: `${heroSoloWidthPct}%` }}
              />
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-white">En gros</span>
              <span className="font-bold tabular-nums text-brand">
                {heroValueDa.toLocaleString("fr-FR")} DA (+{heroBonusDa.toLocaleString("fr-FR")} DA)
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-full rounded-full bg-brand transition-all duration-300" />
            </div>
          </div>
        </div>

        {/* Scaled food icons row */}
        <div className="mt-3.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {heroHaulItems.map((item) => {
            const Icon = ICON_MAP[item.icon];
            return (
              <span
                key={item.label}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-brand" />
                {item.label}
              </span>
            );
          })}
        </div>
      </section>

      {/* Responsive full-width filter bar + CTA */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-3 gap-1.5 sm:w-auto">
          {[
            { id: "all" as const, label: "Tous" },
            { id: "urgent" as const, label: "Presque plein" },
            { id: "mine" as const, label: "Mes groupes" },
          ].map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-3 py-2 text-center text-xs font-bold transition ${
                  active ? "bg-night text-white" : "bg-sand text-ink hover:bg-sand-deep"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {embedded && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            disabled={persona?.isAdmin}
            className="w-btn w-btn-primary w-full py-2.5 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Ouvrir un groupe
          </button>
        )}
      </div>

      {/* Color-Coded Pools Feed */}
      {visiblePools.length === 0 ? (
        <EmptyState>Aucun groupe ici. Ouvre un groupe d’achat pour ta résidence.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visiblePools.map((pool) => {
            const style = CATEGORY_STYLE[pool.category] ?? CATEGORY_STYLE.courses;
            const joined = pool.joinedBy.includes(activePersonaId);
            const myContrib = pool.joinedContributions?.[activePersonaId] ?? pool.shareDa;
            const myParts = Math.max(1, Math.round(myContrib / Math.max(1, pool.shareDa)));
            const shownShare = joined ? myContrib : pool.shareDa;
            const shownValue = joined ? Math.round((pool.retailValueDa * myParts) / 50) * 50 : pool.retailValueDa;
            const full = pool.currentMembers >= pool.targetMembers;
            const fillPct = Math.min(100, Math.round((pool.currentMembers / Math.max(1, pool.targetMembers)) * 100));
            const savedDa = Math.max(0, shownValue - shownShare);
            const urgencyTag = rankMap.get(pool.id)?.urgencyTag;

            return (
              <article
                key={pool.id}
                className={`w-card flex flex-col justify-between gap-3.5 border ${style.cardBorder} p-4 sm:p-5`}
              >
                <div className="space-y-3">
                  {/* Category color pill + Urgency + Location */}
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.chipBg}`}>
                      {style.label}
                    </span>
                    {urgencyTag ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          full ? "bg-leaf-soft text-leaf-deep" : "bg-sun-soft text-gold-deep"
                        }`}
                      >
                        {urgencyTag}
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-ink">{pool.title}</h3>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                      <MapPin className={`h-3.5 w-3.5 ${style.iconColor}`} />
                      {pool.pickupSpot} · {pool.organizerName}
                    </p>
                  </div>

                  {/* Compact colored item icons */}
                  <div className="flex flex-wrap gap-1.5">
                    {pool.items.slice(0, 3).map((it) => {
                      const Icon = ICON_MAP[it.iconKey];
                      return (
                        <span
                          key={it.name}
                          className="inline-flex items-center gap-1 rounded-full bg-sand px-2.5 py-1 text-[11px] font-medium text-body"
                        >
                          <Icon className={`h-3 w-3 ${style.iconColor}`} />
                          {it.name}
                        </span>
                      );
                    })}
                  </div>

                  {/* Squad Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 font-bold text-ink">
                        <Users className={`h-3.5 w-3.5 ${style.iconColor}`} />
                        {pool.currentMembers}/{pool.targetMembers}
                      </span>
                      <span className="font-bold text-leaf-deep">−{pool.discountPct} % gros</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand-deep">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Clean Deal Strip */}
                  <div className="flex items-center justify-between rounded-2xl bg-sand px-3.5 py-2.5">
                    <span className="text-sm font-bold tabular-nums text-ink">
                      {shownShare.toLocaleString("fr-FR")} DA
                    </span>
                    <ArrowRight className={`h-4 w-4 ${style.iconColor}`} />
                    <span className="text-sm font-bold tabular-nums text-leaf-deep">
                      {shownValue.toLocaleString("fr-FR")} DA{" "}
                      <span className="ml-1 rounded-full bg-leaf-soft px-2 py-0.5 text-[11px]">
                        +{savedDa} DA
                      </span>
                    </span>
                  </div>
                </div>

                {/* Clean 2-Button Footer */}
                <div className="flex items-center gap-2">
                  {joined ? (
                    <button
                      type="button"
                      onClick={() => openPoolTicket(pool.id)}
                      className="w-btn flex-1 bg-leaf-soft py-2.5 text-leaf-deep hover:bg-leaf-soft/80"
                    >
                      {full ? <QrCode className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                      {full ? "Mon bon gros" : "Dans le groupe"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={full || persona?.isAdmin}
                      onClick={() => joinWholesalePool(pool.id)}
                      className="w-btn w-btn-primary flex-1 py-2.5 disabled:opacity-45"
                    >
                      {full ? "Complet" : `Rejoindre · ${pool.shareDa.toLocaleString("fr-FR")} DA`}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedPool(pool)}
                    className="w-btn border border-line bg-white py-2.5 text-ink hover:bg-sand"
                  >
                    Détail
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Deal Detail Sheet */}
      {selectedPool && (() => {
        const style = CATEGORY_STYLE[selectedPool.category] ?? CATEGORY_STYLE.courses;
        const alreadyJoined = selectedPool.joinedBy.includes(activePersonaId);
        const remainingSpots = Math.max(0, selectedPool.targetMembers - selectedPool.currentMembers);
        const maxParts = Math.min(3, Math.max(1, remainingSpots));
        const activeParts = alreadyJoined
          ? Math.max(1, Math.round((selectedPool.joinedContributions?.[activePersonaId] ?? selectedPool.shareDa) / Math.max(1, selectedPool.shareDa)))
          : Math.min(joinParts, maxParts);
        const totalShareDa = selectedPool.shareDa * activeParts;
        const totalValueDa = Math.round((selectedPool.retailValueDa * activeParts) / 50) * 50;
        const totalBonusDa = Math.max(0, totalValueDa - totalShareDa);

        return (
          <Portal>
            <div
              className="fixed inset-0 z-[1300] flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
              onClick={() => setSelectedPool(null)}
              role="dialog"
              aria-modal="true"
              aria-label={selectedPool.title}
            >
              <div
                className="max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.chipBg}`}>
                      {style.label} · −{selectedPool.discountPct} %
                    </span>
                    <h2 className="mt-2 text-xl font-bold text-ink">{selectedPool.title}</h2>
                    <p className="text-xs text-muted">
                      {selectedPool.pickupSpot} · {selectedPool.organizerName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPool(null)}
                    aria-label="Fermer"
                    className="rounded-full p-1.5 text-muted hover:bg-sand hover:text-ink"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {!alreadyJoined && remainingSpots >= 2 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold text-muted">Ta mise</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {Array.from({ length: maxParts }, (_, i) => i + 1).map((parts) => {
                        const active = activeParts === parts;
                        const amt = selectedPool.shareDa * parts;
                        return (
                          <button
                            key={parts}
                            type="button"
                            onClick={() => setJoinParts(parts)}
                            className={`rounded-2xl border px-2 py-2 text-center text-xs font-bold tabular-nums transition ${
                              active
                                ? "border-leaf bg-leaf-soft text-leaf-deep"
                                : "border-line bg-sand text-ink hover:bg-sand-deep"
                            }`}
                          >
                            {amt.toLocaleString("fr-FR")} DA
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-4 rounded-2xl bg-night p-4 text-white">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span>{totalShareDa.toLocaleString("fr-FR")} DA</span>
                    <ArrowRight className="h-4 w-4 text-brand" />
                    <span className="text-brand">
                      {totalValueDa.toLocaleString("fr-FR")} DA (+{totalBonusDa.toLocaleString("fr-FR")} DA)
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {selectedPool.items.map((it) => {
                    const Icon = ICON_MAP[it.iconKey];
                    return (
                      <div key={it.name} className="flex items-center justify-between gap-3 rounded-2xl bg-sand px-3.5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className={`flex h-8 w-8 items-center justify-center rounded-xl bg-white ${style.iconColor}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-xs font-bold text-ink">{it.name}</p>
                            <p className="text-[11px] text-muted">
                              Seul : {it.soloQty} → <strong className="text-ink">{it.poolQty}</strong>
                              {activeParts > 1 && <span className="ml-1 font-bold text-leaf-deep">×{activeParts}</span>}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-leaf-soft px-2.5 py-0.5 text-[11px] font-bold text-leaf-deep">
                          {it.bonusLabel}{activeParts > 1 ? ` ×${activeParts}` : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5">
                  {alreadyJoined ? (
                    <button
                      type="button"
                      onClick={() => {
                        openPoolTicket(selectedPool.id);
                        setSelectedPool(null);
                      }}
                      className="w-btn w-btn-primary w-full py-3"
                    >
                      <QrCode className="h-4 w-4" />
                      Mon bon de retrait
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={remainingSpots <= 0 || persona?.isAdmin}
                      onClick={() => {
                        joinWholesalePool(selectedPool.id, totalShareDa);
                        setSelectedPool(null);
                      }}
                      className="w-btn w-btn-primary w-full py-3 disabled:opacity-45"
                    >
                      Rejoindre · {totalShareDa.toLocaleString("fr-FR")} DA
                    </button>
                  )}
                </div>
              </div>
            </div>
          </Portal>
        );
      })()}

      {/* Create Pool Sheet */}
      {createOpen && (
        <Portal>
          <div
            className="fixed inset-0 z-[1300] flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
            onClick={() => setCreateOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Ouvrir un groupe d’achat"
          >
            <div
              className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-ink">Ouvrir un groupe</h2>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  aria-label="Fermer"
                  className="rounded-full p-1.5 text-muted hover:bg-sand hover:text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORY_PRESETS.map((cat) => {
                    const Icon = cat.icon;
                    const st = CATEGORY_STYLE[cat.id];
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setCategory(cat.id);
                          setTitle(cat.defaultTitle);
                        }}
                        className={`flex items-center gap-2 rounded-2xl border p-3 text-left text-xs font-bold transition ${
                          active ? `border-ink ${st.chipBg}` : "border-line bg-sand text-ink hover:bg-sand-deep"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  aria-label="Nom du groupe"
                  className="w-full rounded-xl border border-line bg-sand px-3.5 py-2.5 text-sm font-medium text-ink focus:border-leaf focus:outline-none"
                />

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted">Part par personne</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShareDa((v) => Math.max(1000, v - 500))}
                        disabled={shareDa <= 1000}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-line bg-sand text-ink disabled:opacity-40"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[68px] text-center text-xs font-bold tabular-nums text-ink">
                        {shareDa.toLocaleString("fr-FR")} DA
                      </span>
                      <button
                        type="button"
                        onClick={() => setShareDa((v) => Math.min(10000, v + 500))}
                        disabled={shareDa >= 10000}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-line bg-sand text-ink disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {CREATE_SHARES.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setShareDa(amt)}
                        className={`rounded-full py-1.5 text-xs font-bold tabular-nums transition ${
                          shareDa === amt ? "bg-night text-white" : "bg-sand text-ink hover:bg-sand-deep"
                        }`}
                      >
                        {amt.toLocaleString("fr-FR")} DA
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {([5, 10] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setTargetMembers(sz)}
                      className={`rounded-full py-2 text-xs font-bold transition ${
                        targetMembers === sz ? "bg-night text-white" : "bg-sand text-ink hover:bg-sand-deep"
                      }`}
                    >
                      {sz} places (−{sz === 10 ? "28" : "18"} %)
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PICKUP_SPOTS.map((spot) => (
                    <button
                      key={spot}
                      type="button"
                      onClick={() => setPickupSpot(spot)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        pickupSpot === spot ? "bg-leaf-soft text-leaf-deep ring-1 ring-leaf/35" : "bg-sand text-body hover:bg-sand-deep"
                      }`}
                    >
                      {spot}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl bg-leaf-soft p-3.5 text-xs text-leaf-deep">
                  <strong>
                    {shareDa.toLocaleString("fr-FR")} DA → {previewValueDa.toLocaleString("fr-FR")} DA
                  </strong>{" "}
                  (+{previewGainDa.toLocaleString("fr-FR")} DA · groupe {(shareDa * targetMembers).toLocaleString("fr-FR")} DA)
                </div>

                <button
                  type="button"
                  onClick={() => {
                    createWholesalePool({
                      title,
                      category,
                      shareDa,
                      targetMembers,
                      pickupSpot,
                    });
                    setCreateOpen(false);
                  }}
                  className="w-btn w-btn-primary w-full py-3"
                >
                  Publier le groupe
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
