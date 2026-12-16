import { ArrowRight, Briefcase, Calculator, Car, MapPin, Megaphone, PlusCircle, Trophy, Users } from "lucide-react";
import { computeTrustStatus, useWaslStore } from "../store/useWaslStore";
import { MARK_W } from "./brandPaths";
import { SponsorSlides } from "./promo";
import { BoxCard, RideCard, StayCard } from "./cards";
import { ItemCard } from "./ItemCard";
import { EmptyState, RailSection, SectionHeader, matchesQuery } from "./ui";

// Time-aware greeting.
const hour = new Date().getHours();
const hello = hour < 18 ? "Bonjour" : "Bonsoir";

const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

export function HomeTab() {
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const bnatSafeMode = useWaslStore((s) => s.bnatSafeMode);
  const query = useWaslStore((s) => s.query);
  const waslStays = useWaslStore((s) => s.waslStays);
  const safePods = useWaslStore((s) => s.safePods);
  const waslBoxes = useWaslStore((s) => s.waslBoxes);
  const marketItems = useWaslStore((s) => s.marketItems);
  const laCiteAlerts = useWaslStore((s) => s.laCiteAlerts);
  const jobs = useWaslStore((s) => s.jobs);
  const wholesalePools = useWaslStore((s) => s.wholesalePools);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const openStay = useWaslStore((s) => s.openStay);
  const openWholesalePools = useWaslStore((s) => s.openWholesalePools);

  const persona = personas[activePersonaId];
  const trust = computeTrustStatus(persona);
  const firstName = persona.name.split(" ")[0];

  const stays = waslStays.filter(
    (s) => !s.paused && s.ownerId !== activePersonaId && (!bnatSafeMode || s.bnatSafeVerified) && matchesQuery(query, s.title, s.hostName, ...s.purposeTags),
  );
  const pods = safePods.filter(
    (p) => (!bnatSafeMode || p.bnatSafe) && matchesQuery(query, p.title, p.driverName, p.destinationZone),
  );
  const boxes = waslBoxes.filter((b) => matchesQuery(query, b.vendorName, b.itemSummary));
  const pools = wholesalePools.filter((p) => matchesQuery(query, p.title, p.pickupSpot, p.organizerName, p.category));
  const items = marketItems
    .filter((m) => !m.sold && m.ownerId !== activePersonaId && matchesQuery(query, m.title, m.category, m.sellerName))
    .slice(0, 8);
  const nothingFound = query && !stays.length && !pods.length && !boxes.length && !pools.length && !items.length;

  const openJobs = jobs.filter((j) => j.open);
  const openAlerts = laCiteAlerts.filter((a) => a.status === "PENDING");

  return (
    <div className="space-y-10">
      {/* Greeting: small and compact. Level and savings are two small chips. */}
      <section className="w-raise relative isolate overflow-hidden rounded-3xl bg-night px-5 py-5 text-white sm:px-7">
        <svg viewBox="0 0 461 461" aria-hidden="true" className="absolute -right-10 -bottom-20 -z-10 h-56 w-56 opacity-[0.14]">
          <path fill="#10B981" d={MARK_W} />
        </svg>
        <p className="text-xs text-[#a3b3bb] first-letter:uppercase">{today}</p>
        <h1 className="mt-1 text-2xl leading-tight font-bold tracking-tight sm:text-[28px]">
          {hello} {firstName}
          <span className="text-sun">.</span>
        </h1>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("progress")}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold tabular-nums hover:bg-white/15"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            {trust.frozen ? "Compte suspendu" : `Niveau ${trust.tier} · ${trust.rankLabel} · ${persona.xp} pts`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("coins")}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/15"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-sun" />
            Nouveau pack pour toi
          </button>
        </div>
      </section>

      {/* Mobile-first Quick Access Circle Row (3 visible max per phone viewport, swipe for more) */}
      {!query && (
        <section aria-label="Accès rapide">
          <div className="grid grid-flow-col auto-cols-[calc((100%-24px)/3)] gap-3 overflow-x-auto pb-1 [scrollbar-width:none] sm:grid-flow-row sm:grid-cols-6 sm:auto-cols-auto">
            {[
              {
                label: "Budget IA",
                icon: Calculator,
                circleClass: "bg-leaf-soft text-leaf-deep",
                onClick: () => setActiveTab("budget"),
              },
              {
                label: "Emplois",
                icon: Briefcase,
                circleClass: "bg-navy-soft text-ink",
                onClick: () => setActiveTab("jobs"),
              },
              {
                label: "Défi semaine",
                icon: Trophy,
                circleClass: "bg-sun-soft text-gold-deep",
                onClick: () => setActiveTab("coins"),
              },
              {
                label: "En gros",
                icon: Users,
                circleClass: "bg-leaf-soft text-leaf-deep",
                onClick: openWholesalePools,
              },
              {
                label: "Vendre",
                icon: PlusCircle,
                circleClass: "bg-navy-soft text-ink",
                onClick: () => setActiveTab("market"),
              },
              {
                label: "Trajet",
                icon: Car,
                circleClass: "bg-bnat-soft text-bnat",
                onClick: () => setActiveTab("waslgo"),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="group flex flex-col items-center gap-1.5 text-center"
                >
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-full shadow-xs ring-1 ring-black/5 transition group-hover:-translate-y-0.5 group-active:scale-95 ${item.circleClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold leading-tight text-ink">{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {!query && <SponsorSlides />}

      {!query && openJobs.length > 0 && (
        <section aria-label="Emplois et stages">
          <button
            type="button"
            onClick={() => setActiveTab("jobs")}
            className="w-card group flex w-full items-center gap-4 p-4 text-left transition hover:-translate-y-0.5 sm:p-5"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-night text-white">
              <Briefcase className="h-6 w-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold text-leaf-deep tabular-nums">
                {openJobs.length} offres ouvertes · stages, emplois, bourses
              </span>
              <span className="mt-0.5 block text-base font-bold text-ink sm:text-lg">Trouve ton stage ou ton job étudiant</span>
              <span className="mt-0.5 block truncate text-sm text-muted">{openJobs.slice(0, 3).map((j) => j.title).join(" · ")}</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 text-muted transition group-hover:translate-x-0.5" />
          </button>
        </section>
      )}

      {nothingFound && <EmptyState>Rien ne correspond à « {query} ». Essaie « Belgaïd » ou « stage ».</EmptyState>}

      {pools.length > 0 && (
        <RailSection
          title="Achats groupés près de toi"
          subtitle="Mets 2 000 DA ou plus avec d’autres étudiants pour le prix grossiste"
          extra={
            <button
              type="button"
              onClick={openWholesalePools}
              className="shrink-0 whitespace-nowrap text-sm font-semibold text-ink underline underline-offset-4"
            >
              Tout voir
            </button>
          }
        >
          {pools.map((pool) => {
            const spotsLeft = Math.max(0, pool.targetMembers - pool.currentMembers);
            const fillPct = Math.min(100, Math.round((pool.currentMembers / Math.max(1, pool.targetMembers)) * 100));
            const bonus = Math.max(0, pool.retailValueDa - pool.shareDa);
            return (
              <button
                key={pool.id}
                type="button"
                onClick={openWholesalePools}
                className="w-card flex w-full min-w-0 flex-col justify-between gap-3 p-3.5 text-left transition hover:-translate-y-0.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 truncate text-[11px] font-medium text-muted">
                      <MapPin className="h-3 w-3 shrink-0 text-leaf" />
                      <span className="truncate">{pool.pickupSpot}</span>
                    </span>
                    {spotsLeft === 1 ? (
                      <span className="shrink-0 rounded-full bg-sun-soft px-2 py-0.5 text-[10px] font-bold text-gold-deep">
                        1 place !
                      </span>
                    ) : spotsLeft === 0 ? (
                      <span className="shrink-0 rounded-full bg-leaf-soft px-2 py-0.5 text-[10px] font-bold text-leaf-deep">
                        Débloqué
                      </span>
                    ) : null}
                  </div>

                  <p className="line-clamp-1 text-sm font-bold text-ink">{pool.title}</p>

                  <div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1 font-semibold text-body">
                        <Users className="h-3 w-3 text-leaf" />
                        {pool.currentMembers}/{pool.targetMembers}
                      </span>
                      <span className="font-bold text-leaf-deep">−{pool.discountPct} %</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sand-deep">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${fillPct}%` }} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-sand px-3 py-2 text-xs">
                  <span className="font-bold tabular-nums text-ink">{pool.shareDa.toLocaleString("fr-FR")} DA</span>
                  <ArrowRight className="h-3.5 w-3.5 text-leaf-deep" />
                  <span className="font-bold tabular-nums text-leaf-deep">
                    {pool.retailValueDa.toLocaleString("fr-FR")} DA{" "}
                    <span className="font-semibold text-muted">(+{bonus})</span>
                  </span>
                </div>
              </button>
            );
          })}
        </RailSection>
      )}

      {stays.length > 0 && (
        <RailSection title="Séjours près de ton campus" subtitle="Pour les examens, un stage ou une urgence">
          {stays.map((stay) => (
            <StayCard key={stay.id} stay={stay} onOpen={() => openStay(stay.id)} />
          ))}
        </RailSection>
      )}

      {pods.length > 0 && (
        <section>
          <SectionHeader
            title="Trajets du jour"
            subtitle="Partage les frais, arrive à l’heure"
            action={
              <button type="button" onClick={() => setActiveTab("waslgo")} className="text-sm font-semibold text-ink underline underline-offset-4">
                Tout voir
              </button>
            }
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {pods.slice(0, 2).map((pod) => (
              <RideCard key={pod.id} pod={pod} />
            ))}
          </div>
        </section>
      )}

      {boxes.length > 0 && (
        <RailSection title="Paniers anti-gaspi ce soir" subtitle="Les invendus du jour, à petit prix">
          {boxes.map((box) => (
            <BoxCard key={box.id} box={box} />
          ))}
        </RailSection>
      )}

      {items.length > 0 && (
        <RailSection
          title="Nouveau sur le Marketplace"
          subtitle="Des affaires d’étudiants, moins chères que le neuf"
          extra={
            <button type="button" onClick={() => setActiveTab("market")} className="text-sm font-semibold text-ink underline underline-offset-4">
              Tout voir
            </button>
          }
        >
          {items.map((item) => (
            <div key={item.id}>
              <ItemCard item={item} onOpen={() => setActiveTab("market")} />
            </div>
          ))}
        </RailSection>
      )}

      {!query && openAlerts.length > 0 && (
        <section className="flex flex-col gap-4 rounded-3xl bg-sand p-5 sm:flex-row sm:items-center sm:p-7">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white">
            <Megaphone className="h-5 w-5 text-alert" />
          </span>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-ink">
              {openAlerts.length} {openAlerts.length > 1 ? "problèmes attendent" : "problème attend"} ta confirmation
            </h2>
            <p className="text-sm text-muted">
              {openAlerts[0].category} · {openAlerts[0].location}. Trois confirmations et la résidence est prévenue.
            </p>
          </div>
          <button type="button" onClick={() => setActiveTab("lacite")} className="w-btn w-btn-dark">
            Voir les signalements
          </button>
        </section>
      )}
    </div>
  );
}
