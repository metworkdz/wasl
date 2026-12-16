import { Megaphone } from "lucide-react";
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
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const openStay = useWaslStore((s) => s.openStay);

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
  const items = marketItems
    .filter((m) => !m.sold && m.ownerId !== activePersonaId && matchesQuery(query, m.title, m.category, m.sellerName))
    .slice(0, 8);
  const nothingFound = query && !stays.length && !pods.length && !boxes.length && !items.length;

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
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/15"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            {trust.frozen ? "Compte suspendu" : `Niveau ${trust.tier} · ${trust.rankLabel}`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("waslwallet")}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold tabular-nums hover:bg-white/15"
          >
            {persona.bourseSavedDa.toLocaleString("fr-FR")} DA économisés
          </button>
        </div>
      </section>

      {!query && <SponsorSlides />}

      {nothingFound && <EmptyState>Rien ne correspond à « {query} ». Essaie « Belgaïd » ou « stage ».</EmptyState>}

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
