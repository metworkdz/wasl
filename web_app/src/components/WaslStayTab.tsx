import { useCallback, useEffect, useRef, useState } from "react";
import {
  Accessibility,
  BadgeCheck,
  BedDouble,
  BookOpen,
  Bus,
  Check,
  ChefHat,
  DoorClosed,
  FileCheck2,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  UserCheck,
  Users,
  Wifi,
  X,
} from "lucide-react";
import { STAY_FEATURES } from "../data/catalog";
import { checkStayReasonLocal, fetchStayReasonCheck } from "../lib/api";
import { computeTrustStatus, useWaslStore } from "../store/useWaslStore";
import type { StayReasonCategory, StayReasonCheckResult, WaslStayHost } from "../types/wasl";
import { StayCard } from "./cards";
import { displayFirstName } from "../data/people";
import { stayPhotos } from "../data/photos";
import { Avatar } from "./AppHeader";
import { Illustration, STAY_ART, type Scene, type Tone } from "./Illustration";
import { Photo } from "./Photo";
import { SubBrandLogo } from "./Brand";
import { HostMode } from "./HostMode";
import { EmptyState, FlipPanel, ModeSwitch, Portal, matchesQuery } from "./ui";

const FEATURE_ICON: Record<string, typeof Wifi> = {
  bnat: ShieldCheck,
  verified: BadgeCheck,
  private: DoorClosed,
  transport: Bus,
  quiet: BookOpen,
  family: Users,
  wifi: Wifi,
  kitchen: ChefHat,
  accessible: Accessibility,
  toprated: Star,
};

const featureLabel = (id: string) =>
  STAY_FEATURES.find((f) => f.id === id)?.label ?? id;

const WHERE_SUGGESTIONS = [
  { label: "À proximité", hint: "Autour de toi", icon: Navigation },
  { label: "Près de mon campus", hint: "Moins de 15 min", icon: MapPin },
  {
    label: "Près de mon lieu de stage",
    hint: "Pratique pour un stage",
    icon: MapPin,
  },
];

export function WaslStayTab() {
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const waslStays = useWaslStore((s) => s.waslStays);
  const bnatSafeMode = useWaslStore((s) => s.bnatSafeMode);
  const toggleBnatSafe = useWaslStore((s) => s.toggleBnatSafe);
  const query = useWaslStore((s) => s.query);
  const unlockMobilityVouch = useWaslStore((s) => s.unlockMobilityVouch);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const loadMoreStays = useWaslStore((s) => s.loadMoreStays);
  const openStayId = useWaslStore((s) => s.openStayId);
  const clearOpenStay = useWaslStore((s) => s.openStay);

  const [tags, setTags] = useState<string[]>([]);
  const [where, setWhere] = useState("");
  const [nights, setNights] = useState(4);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openStay, setOpenStay] = useState<WaslStayHost | null>(null);
  const [mode, setMode] = useState<"guest" | "host">("guest");
  const hostListings = useWaslStore((s) => s.hostListings);
  const pendingRequests = useWaslStore((s) => s.stayRequests.filter((r) => r.hostId === s.activePersonaId && r.status === "pending").length);
  const io = useRef<IntersectionObserver | null>(null);

  const persona = personas[activePersonaId];
  const trust = computeTrustStatus(persona);
  const womenOnlyBlock = (stay: WaslStayHost) => Boolean(stay.ownerId && hostListings[stay.ownerId]?.audience === "women" && persona.gender !== "F");

  // A stay picked on another page (home, favourites) opens its detail sheet here.
  useEffect(() => {
    if (!openStayId) return;
    setOpenStay(waslStays.find((s) => s.id === openStayId) ?? null);
    clearOpenStay(null);
  }, [openStayId, waslStays, clearOpenStay]);

  // Endless feed: load the next page when the end of the list comes into view.
  // A callback ref, because the list is unmounted and mounted again when the mode switch flips.
  const sentinel = useCallback(
    (el: HTMLDivElement | null) => {
      io.current?.disconnect();
      io.current = null;
      if (!el) return;
      io.current = new IntersectionObserver((entries) => entries[0].isIntersecting && loadMoreStays(), { root: el.closest<HTMLElement>("[data-scroll]"), rootMargin: "600px" });
      io.current.observe(el);
    },
    [loadMoreStays],
  );

  const toggleTag = (id: string) => {
    // With Bnat-Safe mode on (profile setting), the chip switches the mode itself.
    if (id === "bnat" && bnatSafeMode) {
      toggleBnatSafe();
      setTags((t) => t.filter((x) => x !== "bnat"));
      return;
    }
    setTags((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  };
  const activeTags =
    bnatSafeMode && !tags.includes("bnat") ? [...tags, "bnat"] : tags;

  const visible = waslStays.filter((s) => {
    if (s.paused || s.ownerId === activePersonaId) return false;
    const features = s.features ?? [];
    return (
      activeTags.every((t) =>
        t === "bnat" ? s.bnatSafeVerified : features.includes(t),
      ) && matchesQuery(query, s.title, s.hostName, s.description ?? "")
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <SubBrandLogo brand="stay" className="h-8" />
        {mode === "host" && <span className="rounded-full bg-night px-3 py-1 text-xs font-semibold text-white">Mode hôte</span>}
      </div>

      {!persona.isAdmin && (
        <ModeSwitch
          label="Mode Séjours"
          value={mode}
          onChange={setMode}
          options={[
            { key: "guest", label: "Voyageur", icon: Search },
            { key: "host", label: "Hôte", icon: BedDouble, badge: pendingRequests },
          ]}
        />
      )}

      <FlipPanel modeKey={mode}>
        {mode === "host" ? (
          <HostMode onPreview={(id) => setOpenStay(waslStays.find((x) => x.id === id) ?? null)} />
        ) : (
          <div className="space-y-6">
      {/* Search tool: the only place where tags appear. */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="w-card flex w-full items-center gap-3 rounded-full! py-2.5 pr-2.5 pl-5 text-left"
        >
          <Search className="h-5 w-5 shrink-0 text-ink" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-ink">
              {where || "Où veux-tu dormir ?"}
            </span>
            <span className="block truncate text-xs text-muted">
              {nights} nuits
              {activeTags.length
                ? ` · ${activeTags.length} filtre${activeTags.length > 1 ? "s" : ""}`
                : " · tous les logements"}
            </span>
          </span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line">
            <SlidersHorizontal className="h-4 w-4 text-ink" />
          </span>
        </button>

        <div className="w-tag-row" role="group" aria-label="Filtres">
          {STAY_FEATURES.map((f) => {
            const Icon = FEATURE_ICON[f.id] ?? Check;
            const on = activeTags.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleTag(f.id)}
                aria-pressed={on}
                className={`w-chip inline-flex items-center gap-1.5 ${f.id === "bnat" && on ? "bg-bnat! text-white! border-bnat!" : ""}`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" /> {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {trust.frozen && !persona.isAdmin && (
        <section className="flex flex-col gap-3 rounded-3xl bg-alert-soft p-5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <h2 className="text-base font-bold text-ink">
              Séjours bloqués pendant une vérification
            </h2>
            <p className="mt-0.5 text-sm text-body">
              Un hôte a mal noté ton dernier séjour. L’équipe vérifie avant de
              rouvrir les demandes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className="w-btn w-btn-ghost"
          >
            Voir mon profil
          </button>
        </section>
      )}

      {!trust.canRequestWaslStay && !trust.frozen && !persona.isAdmin && (
        <section className="rounded-3xl bg-sand p-5">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
            <div className="flex-1">
              <h2 className="text-base font-bold text-ink">
                Les demandes s’ouvrent au niveau 2
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Il te manque : {trust.lockReasons.join(" · ")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => unlockMobilityVouch("convocation")}
                  className="w-btn w-btn-dark"
                >
                  <FileCheck2 className="h-4 w-4" /> Envoyer ma convocation
                </button>
                <button
                  type="button"
                  onClick={() => unlockMobilityVouch("peer_vouch")}
                  className="w-btn w-btn-ghost"
                >
                  <UserCheck className="h-4 w-4" /> Demander une recommandation
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <p className="text-sm font-semibold text-ink">
        {visible.length > 30
          ? "Des centaines de logements"
          : `${visible.length} logement${visible.length > 1 ? "s" : ""}`}
        <span className="font-normal text-muted">
          {" "}
          chez des hôtes vérifiés, tous gratuits
        </span>
      </p>

      {visible.length === 0 ? (
        <EmptyState>
          Aucun logement avec tous ces filtres. Retire un filtre pour en voir
          plus.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((stay) => (
            <StayCard
              key={stay.id}
              stay={stay}
              onOpen={() => setOpenStay(stay)}
            />
          ))}
        </div>
      )}
      <div ref={sentinel} aria-hidden="true" className="h-1" />
          </div>
        )}
      </FlipPanel>

      {searchOpen && (
        <SearchSheet
          where={where}
          nights={nights}
          tags={activeTags}
          onApply={(w, n, t) => {
            setWhere(w);
            setNights(n);
            setTags(t);
            setSearchOpen(false);
          }}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {openStay && (
        <StaySheet
          stay={openStay}
          initialNights={nights}
          canBook={trust.canRequestWaslStay && openStay.ownerId !== activePersonaId && !womenOnlyBlock(openStay)}
          lockedLabel={openStay.ownerId === activePersonaId ? "Aperçu de ton annonce" : womenOnlyBlock(openStay) ? "Réservé aux étudiantes" : trust.frozen ? "Compte suspendu" : "Niveau 2 requis"}
          onClose={() => setOpenStay(null)}
        />
      )}
    </div>
  );
}

function Stepper({
  value,
  min,
  max,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`${label} : moins`}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white disabled:opacity-40"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-6 text-center font-bold tabular-nums">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`${label} : plus`}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white disabled:opacity-40"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Step-by-step search: where, how long, filters. */
function SearchSheet({
  where: initialWhere,
  nights: initialNights,
  tags: initialTags,
  onApply,
  onClose,
}: {
  where: string;
  nights: number;
  tags: string[];
  onApply: (where: string, nights: number, tags: string[]) => void;
  onClose: () => void;
}) {
  const [where, setWhere] = useState(initialWhere);
  const [nights, setNights] = useState(initialNights);
  const [tags, setTags] = useState(initialTags);
  const toggle = (id: string) =>
    setTags((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Rechercher un séjour"
      >
        <div
          className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-sand sm:rounded-3xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-end p-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-3 overflow-y-auto px-4 pb-4">
            <section className="w-card p-5">
              <h2 className="text-xl font-bold text-ink">Où ?</h2>
              <label className="mt-3 flex items-center gap-2 rounded-2xl border border-line px-4 py-3">
                <Search className="h-4 w-4 text-muted" />
                <input
                  value={where}
                  onChange={(e) => setWhere(e.target.value)}
                  placeholder="Quartier, campus ou lieu de stage"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </label>
              <ul className="mt-3 space-y-1">
                {WHERE_SUGGESTIONS.map(({ label, hint, icon: Icon }) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => setWhere(label)}
                      className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-sand"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sand">
                        <Icon className="h-4 w-4 text-ink" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-ink">
                          {label}
                        </span>
                        <span className="block text-xs text-muted">{hint}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section className="w-card flex items-center justify-between p-5">
              <div>
                <h2 className="text-base font-bold text-ink">
                  Combien de nuits ?
                </h2>
                <p className="text-xs text-muted">Entre 2 et 14</p>
              </div>
              <Stepper
                value={nights}
                min={2}
                max={14}
                onChange={setNights}
                label="Nuits"
              />
            </section>
            <section className="w-card p-5">
              <h2 className="text-base font-bold text-ink">Filtres</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {STAY_FEATURES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggle(f.id)}
                    aria-pressed={tags.includes(f.id)}
                    className="w-chip"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
          <div className="flex items-center justify-between border-t border-line bg-white px-5 py-3">
            <button
              type="button"
              onClick={() => {
                setWhere("");
                setTags([]);
                setNights(4);
              }}
              className="text-sm font-semibold text-ink underline underline-offset-4"
            >
              Tout effacer
            </button>
            <button
              type="button"
              onClick={() => onApply(where, nights, tags)}
              className="w-btn w-btn-primary px-6 py-3"
            >
              <Search className="h-4 w-4" /> Rechercher
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

const REASON_OPTIONS: Array<{ id: StayReasonCategory; label: string; sample: string }> = [
  { id: "examens", label: "Examens", sample: "Examen L3 à USTO-MB du 4 au 7" },
  { id: "stage", label: "Stage / PFE", sample: "Stage PFE à Es-Sénia cette semaine" },
  { id: "soutenance", label: "Soutenance", sample: "Soutenance Master à Belgaïd" },
  { id: "urgence", label: "Urgence", sample: "Problème de logement temporaire" },
];

function StaySheet({
  stay,
  initialNights,
  canBook,
  lockedLabel,
  onClose,
}: {
  stay: WaslStayHost;
  initialNights: number;
  canBook: boolean;
  lockedLabel: string;
  onClose: () => void;
}) {
  const bookWaslStay = useWaslStore((s) => s.bookWaslStay);
  const [nights, setNights] = useState(initialNights);
  const [copied, setCopied] = useState(false);
  const [index, setIndex] = useState(0);
  const [reasonCategory, setReasonCategory] = useState<StayReasonCategory>("examens");
  const [reasonText, setReasonText] = useState("");
  const [hasProof, setHasProof] = useState(true);
  const [checkingReason, setCheckingReason] = useState(false);
  const [reasonCheck, setReasonCheck] = useState<StayReasonCheckResult | null>(null);
  const art = (stay.art ?? [STAY_ART[stay.id] ?? ["bed", "green"]]) as Array<
    [Scene, Tone]
  >;
  const features = stay.features ?? [];
  const photos = stayPhotos(stay);
  const startThread = useWaslStore((s) => s.startThread);

  useEffect(() => {
    if (!reasonText.trim()) {
      setReasonCheck(null);
      setCheckingReason(false);
      return;
    }
    setCheckingReason(true);
    let active = true;
    const timer = window.setTimeout(() => {
      const local = checkStayReasonLocal(reasonCategory, reasonText, nights, hasProof);
      if (active) setReasonCheck(local);
      fetchStayReasonCheck(reasonCategory, reasonText, nights, hasProof).then((res) => {
        if (!active) return;
        setReasonCheck(res.data);
        setCheckingReason(false);
      });
    }, 220);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [reasonCategory, reasonText, nights, hasProof]);

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={stay.title}
      >
        <div
          className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="overflow-y-auto">
            <div className="relative">
              <div
                onScroll={(e) =>
                  setIndex(
                    Math.round(
                      e.currentTarget.scrollLeft / e.currentTarget.clientWidth,
                    ),
                  )
                }
                className="flex aspect-[16/10] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
              >
                {photos.map((src, i) => {
                  const [scene, tone] = art[i % art.length];
                  return (
                    <div key={i} className="h-full w-full shrink-0 snap-start bg-sand">
                      <Photo src={src} alt={stay.title} className="h-full w-full" fallback={<Illustration scene={scene} tone={tone} className="h-full w-full" />} />
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="absolute right-3 bottom-3 rounded-full bg-night/80 px-2.5 py-1 text-xs font-semibold text-white">
                {index + 1} / {photos.length}
              </span>
            </div>

            <div className="space-y-6 p-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-ink">{stay.title}</h2>
                <p className="mt-1 text-sm text-muted">
                  {stay.rooms ?? "1 lit"} · {stay.walkMinutesToTram} min des
                  transports
                </p>
                <p className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-ink">
                  <Star className="h-4 w-4 fill-ink" />{" "}
                  {stay.hostRating.toFixed(2).replace(".", ",")}
                  <span className="font-normal text-muted">
                    · {stay.hostReviews} avis
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3 border-y border-line py-4">
                <Avatar name={stay.hostName} size={48} />
                <div className="flex-1">
                  <p className="text-[15px] font-bold text-ink">
                    Chez {stay.hostName}
                  </p>
                  <p className="text-sm text-muted">
                    {stay.legalCategory} · identité vérifiée
                  </p>
                </div>
                {stay.bnatSafeVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-bnat-soft px-2.5 py-1 text-xs font-semibold text-bnat">
                    <ShieldCheck className="h-3 w-3" /> Bnat-Safe
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    startThread(displayFirstName(stay.hostName), { kind: "stay", title: stay.title, refId: stay.id }, `Bonjour ${displayFirstName(stay.hostName)}, ton logement est-il libre prochainement ?`);
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Écrire
                </button>
              </div>

              {stay.description && (
                <p className="text-[15px] leading-relaxed text-body">
                  {stay.description}
                </p>
              )}

              {features.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-ink">
                    Ce que propose ce logement
                  </h3>
                  <ul className="mt-3 grid grid-cols-2 gap-2.5">
                    {features.map((id) => {
                      const Icon = FEATURE_ICON[id] ?? Check;
                      return (
                        <li
                          key={id}
                          className="flex items-center gap-2 text-sm text-body"
                        >
                          <Icon className="h-4 w-4 shrink-0 text-ink" />{" "}
                          {featureLabel(id)}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="text-base font-bold text-ink">
                  Ce qui a été vérifié
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {stay.safetyChecklist.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-body"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf-deep" />{" "}
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  // No public page per stay yet, so the sheet is copied as plain text for the parents.
                  const sheet = [`Fiche de sécurité Wasl : ${stay.title}`, `Hôte : ${stay.hostName} (${stay.legalCategory})`, ...stay.safetyChecklist.map((c) => `- ${c}`), "Séjour gratuit, hôte vérifié."].join("\n");
                  navigator.clipboard?.writeText(sheet).catch(() => {});
                  setCopied(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line py-3 text-sm font-semibold text-ink hover:border-[#cfccc4]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-leaf" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
                {copied
                  ? "Fiche copiée, envoie-la à tes parents"
                  : "Partager la fiche avec mes parents"}
              </button>

              {/* Required Estidafa Reason + AI Verification */}
              <div className="rounded-2xl border border-line bg-sand p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink">Motif de la demande (obligatoire)</h3>
                  {checkingReason && (
                    <img src="/brand/animated/loading-icon.gif" alt="" className="h-5 w-5" />
                  )}
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {REASON_OPTIONS.map((opt) => {
                    const active = reasonCategory === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setReasonCategory(opt.id);
                          if (!reasonText.trim()) setReasonText(opt.sample);
                        }}
                        className={`rounded-full px-2.5 py-1.5 text-xs font-bold transition ${
                          active ? "bg-night text-white" : "bg-white text-ink hover:bg-sand-deep"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={reasonText}
                  onChange={(e) => setReasonText(e.target.value)}
                  placeholder="Ex. Examen L3 à USTO-MB du 4 au 7"
                  aria-label="Motif du séjour"
                  className="mt-2.5 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:border-leaf focus:outline-none"
                />

                <label className="mt-2.5 flex items-center gap-2 text-xs font-medium text-body">
                  <input
                    type="checkbox"
                    checked={hasProof}
                    onChange={(e) => setHasProof(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#059669]"
                  />
                  Convocation ou convention prête
                </label>

                {reasonCheck && (
                  <div
                    className={`mt-2.5 rounded-xl px-3 py-2 text-xs font-semibold ${
                      reasonCheck.approved
                        ? "bg-leaf-soft text-leaf-deep"
                        : "bg-alert-soft text-alert"
                    }`}
                  >
                    {reasonCheck.feedback}
                    {reasonCheck.approved && reasonCheck.hostSummary && (
                      <span className="mt-0.5 block font-normal text-body">
                        Résumé pour l’hôte : {reasonCheck.hostSummary}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
            <div>
              <p className="text-sm font-bold text-ink">Nuits</p>
              <Stepper
                value={nights}
                min={2}
                max={14}
                onChange={setNights}
                label="Nuits"
              />
            </div>
            <button
              type="button"
              disabled={!canBook || checkingReason || !reasonCheck?.approved}
              onClick={() => {
                const catLabel = REASON_OPTIONS.find((r) => r.id === reasonCategory)?.label ?? reasonCategory;
                bookWaslStay(stay.id, `${catLabel} — ${reasonText.trim()}`, nights);
                onClose();
              }}
              className="w-btn w-btn-primary px-6 py-3 text-sm disabled:opacity-45"
            >
              {!canBook ? (
                <>
                  <Lock className="h-4 w-4" /> {lockedLabel}
                </>
              ) : !reasonCheck?.approved ? (
                "Motif requis"
              ) : (
                "Envoyer la demande"
              )}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
