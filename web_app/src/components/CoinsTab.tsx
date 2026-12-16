import { useState, type ReactNode } from "react";
import { BedDouble, Car, Check, ChevronRight, Crown, Megaphone, Trophy, UtensilsCrossed } from "lucide-react";
import { PLUS_PARTNERS } from "../data/catalog";
import { computeTrustStatus, useWaslStore } from "../store/useWaslStore";
import type { TabKey } from "../types/wasl";
import { WaslCoinIcon } from "./Brand";
import { PackCard, PerkCard } from "./cards";
import { EmptyState, PageIntro, RailSection, matchesQuery } from "./ui";

// The Coins page: balance, progress to the next level, how to earn coins (each with a button to the
// page where it happens), weekly challenges and the partner rewards coins can buy.
const DAILY_CAP = 60;
const WEEKLY_CAP = 250;

const SHELVES = [
  { id: 0, label: "Tout" },
  { id: 1, label: "Petit plaisir" },
  { id: 2, label: "Utile" },
  { id: 3, label: "Gros avantage" },
  { id: 4, label: "Carrière" },
  { id: -1, label: "Conducteurs et hôtes" },
];

const EARN: Array<{ icon: typeof Car; title: string; reward: string; text: string; cta: string; tab: TabKey }> = [
  { icon: Car, title: "Partage un trajet", reward: "+10 pièces", text: "Passager : +10. Conducteur : +25. Un QR scanné valide le trajet.", cta: "Voir les trajets", tab: "waslgo" },
  { icon: UtensilsCrossed, title: "Sauve un panier anti-gaspi", reward: "+12 pièces", text: "Réserve un panier ce soir et récupère-le au comptoir avec ton code.", cta: "Réserver un panier", tab: "waslbox" },
  { icon: Megaphone, title: "Confirme un problème du campus", reward: "+10 pièces", text: "Quand 3 étudiants confirment un signalement, la résidence est prévenue.", cta: "Voir les signalements", tab: "lacite" },
  { icon: BedDouble, title: "Sois un bon invité ou un bon hôte", reward: "+80 pièces", text: "Un séjour noté 4 ★ ou plus rapporte 80 pièces, sans limite hebdomadaire.", cta: "Voir les séjours", tab: "waslstay" },
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Meter({ label, value, max, tone = "bg-sun" }: { label: string; value: number; max: number; tone?: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-[#a3b3bb]">
        <span>{label}</span>
        <span className="tabular-nums">
          {value}/{max}
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      </div>
    </div>
  );
}

export function CoinsTab() {
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const challenges = useWaslStore((s) => s.challenges);
  const marketplace = useWaslStore((s) => s.marketplace);
  const packs = useWaslStore((s) => s.packs);
  const query = useWaslStore((s) => s.query);
  const claimChallengeReward = useWaslStore((s) => s.claimChallengeReward);
  const redeemMarketplaceReward = useWaslStore((s) => s.redeemMarketplaceReward);
  const redeemPack = useWaslStore((s) => s.redeemPack);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);

  const [shelf, setShelf] = useState(0);
  const persona = personas[activePersonaId];
  const trust = computeTrustStatus(persona);

  const rankPct = trust.nextRankXp ? Math.min(100, Math.round((persona.xp / trust.nextRankXp) * 100)) : 100;
  const pointsLeft = trust.nextRankXp ? Math.max(0, trust.nextRankXp - persona.xp) : 0;
  const stayPointsLeft = Math.max(0, 100 - persona.xp);
  const nextReward = [...marketplace, ...packs.map((p) => ({ id: p.id, title: p.title, coinCost: p.coinCost }))]
    .filter((r) => r.coinCost > persona.coins)
    .sort((a, b) => a.coinCost - b.coinCost)[0];

  const perks = marketplace.filter(
    (m) => (shelf === 0 || (shelf === -1 ? m.driverHostOnly : m.tier === shelf)) && matchesQuery(query, m.title, m.sponsor, m.tierLabel),
  );
  const shownPacks = packs.filter((p) => matchesQuery(query, p.title, p.sponsor, ...p.items));
  const gains = persona.xpLedger.filter((e) => e.coinsDelta !== 0).slice(0, 6);

  return (
    <div className="space-y-10">
      <PageIntro brand="win" title="Mes pièces" subtitle="Gagne des pièces en vivant ton campus, puis échange-les contre des avantages chez nos partenaires." />

      {/* Balance + level */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="w-raise rounded-3xl bg-night p-6 text-white">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <WaslCoinIcon size={38} />
            </span>
            <div>
              <p className="text-4xl leading-none font-bold tabular-nums">{persona.coins}</p>
              <p className="mt-1 text-sm text-[#a3b3bb]">pièces dans ton porte-monnaie</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <Meter label="Gagné aujourd’hui" value={persona.dailyCoinsEarned} max={DAILY_CAP} />
            <Meter label="Gagné cette semaine" value={persona.weeklyCoinsEarned} max={WEEKLY_CAP} />
          </div>
          {nextReward ? (
            <div className="mt-5 rounded-2xl bg-white/10 p-4">
              <p className="text-sm font-semibold">
                Encore <span className="text-sun tabular-nums">{nextReward.coinCost - persona.coins} pièces</span> pour « {nextReward.title} »
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-sun" style={{ width: `${Math.min(100, (persona.coins / nextReward.coinCost) * 100)}%` }} />
              </div>
            </div>
          ) : (
            <p className="mt-5 rounded-2xl bg-white/10 p-4 text-sm font-semibold">Tu peux tout t’offrir. Choisis une récompense plus bas.</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => scrollTo("gagner")} className="rounded-full bg-sun px-4 py-2 text-sm font-bold text-ink">
              Gagner des pièces
            </button>
            <button type="button" onClick={() => scrollTo("recompenses")} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
              Voir les récompenses
            </button>
          </div>
        </div>

        <div className="w-card flex flex-col p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-muted">Ton niveau</p>
            <span className="rounded-full bg-night px-2.5 py-1 text-xs font-bold text-white">Niveau {trust.tier}</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-ink">{trust.rankLabel}</p>
          <p className="text-sm text-muted tabular-nums">{persona.xp} points de confiance</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-sand-deep">
            <div className="h-full rounded-full bg-leaf" style={{ width: `${rankPct}%` }} />
          </div>
          <p className="mt-2 text-sm font-semibold text-ink">
            {trust.frozen
              ? "Compte suspendu : les points sont gelés le temps de la vérification."
              : trust.nextRankLabel
              ? `Encore ${pointsLeft} points pour devenir ${trust.nextRankLabel}.`
              : "Tu as atteint le niveau maximum."}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full ${trust.canRequestWaslStay ? "bg-leaf-deep text-white" : "bg-sand-deep text-muted"}`}>
                <Check className="h-3 w-3" />
              </span>
              <span className={trust.canRequestWaslStay ? "text-ink" : "text-muted"}>
                {trust.canRequestWaslStay ? "Séjours débloqués" : `Séjours : encore ${stayPointsLeft} points et 2 étudiants rencontrés`}
              </span>
            </li>
          </ul>
          <p className="mt-4 text-xs text-muted">Les points mesurent ta fiabilité et ne se dépensent pas. Les pièces, elles, s’échangent contre des avantages.</p>
          <button type="button" onClick={() => setActiveTab("progress")} className="mt-auto inline-flex items-center gap-1 self-start pt-4 text-sm font-semibold text-ink underline underline-offset-4">
            Voir ma progression et mes badges <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* How to earn */}
      <section id="gagner" className="scroll-mt-24">
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">Comment gagner des pièces</h2>
        <p className="mt-0.5 mb-4 text-sm text-muted">Chaque action vérifiée rapporte des pièces. Limite : {DAILY_CAP} par jour et {WEEKLY_CAP} par semaine.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {EARN.map((e) => (
            <article key={e.title} className="w-card flex items-start gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-leaf-soft">
                <e.icon className="h-5 w-5 text-leaf-deep" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[15px] font-bold text-ink">{e.title}</h3>
                  <span className="shrink-0 rounded-full bg-sun-soft px-2.5 py-1 text-xs font-bold tabular-nums text-gold">{e.reward}</span>
                </div>
                <p className="mt-0.5 text-sm text-muted">{e.text}</p>
                <button type="button" onClick={() => setActiveTab(e.tab)} className="w-btn w-btn-dark mt-3 px-4 py-2 text-sm">
                  {e.cta}
                </button>
              </div>
            </article>
          ))}
          <article className="w-card flex items-start gap-4 p-5 sm:col-span-2">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sun-soft">
              <Trophy className="h-5 w-5 text-gold" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-bold text-ink">Termine les défis de la semaine</h3>
              <p className="mt-0.5 text-sm text-muted">Trois trajets, deux paniers, un signalement : chaque défi terminé rapporte un bonus de pièces et un badge.</p>
              <button type="button" onClick={() => scrollTo("defis")} className="w-btn w-btn-dark mt-3 px-4 py-2 text-sm">
                Voir les défis
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Challenges */}
      <section id="defis" className="scroll-mt-24">
        <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-[22px]">Défis de la semaine</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {challenges.map((ch) => {
            const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
            const complete = ch.progress >= ch.target;
            return (
              <article key={ch.id} className="w-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-muted">{ch.track}</p>
                    <h3 className="mt-0.5 text-[15px] font-bold text-ink">{ch.title}</h3>
                    <p className="mt-0.5 text-sm text-muted">{ch.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-sun-soft px-2.5 py-1 text-xs font-bold tabular-nums text-gold">+{ch.rewardCoins} pièces</span>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="w-bar flex-1">
                    <span className="bg-sun!" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-ink">
                    {ch.progress}/{ch.target}
                  </span>
                  {ch.claimed ? (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-leaf-deep">
                      <Check className="h-4 w-4" /> Reçu
                    </span>
                  ) : complete ? (
                    <button type="button" onClick={() => claimChallengeReward(ch.id)} className="w-btn w-btn-gold px-3.5 py-1.5">
                      Récupérer
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Offres sponsors avec logos */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">Offres partenaires</h2>
            <p className="text-sm text-muted">Réductions étudiantes financées par nos sponsors officiels</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("plus")}
            className="shrink-0 whitespace-nowrap text-sm font-semibold text-ink underline underline-offset-4"
          >
            Tout voir
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PLUS_PARTNERS.filter((p) => p.logo).map((partner) => (
            <button
              key={partner.id}
              type="button"
              onClick={() => setActiveTab("plus")}
              className="w-card flex items-center gap-3.5 p-3.5 text-left transition hover:-translate-y-0.5"
            >
              <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-2xl border border-line bg-white p-1.5">
                <img src={partner.logo} alt={partner.name} className="max-h-full max-w-full rounded-lg object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-muted">{partner.category}</p>
                <p className="truncate text-sm font-bold text-ink">{partner.name}</p>
                <p className="line-clamp-1 text-xs text-body">{partner.detail}</p>
              </div>
              <span className="shrink-0 rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-bold text-leaf-deep">
                {partner.discount}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Rewards */}
      <section id="recompenses" className="scroll-mt-24 space-y-8">
        {shownPacks.length > 0 && (
          <RailSection title="Packs" subtitle="Plusieurs avantages d’un coup, moins chers qu’à l’unité">
            {shownPacks.map((pack) => (
              <PackCard key={pack.id} pack={pack} coins={persona.coins} onGet={() => redeemPack(pack.id)} />
            ))}
          </RailSection>
        )}

        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">Dépenser mes pièces</h2>
            <p className="text-sm text-muted">Bons plans financés par les partenaires (cafés, impression, formations). Tes points de confiance ne bougent pas.</p>
          </div>
          <div className="w-tag-row">
            {SHELVES.map((s) => (
              <button key={s.id} type="button" onClick={() => setShelf(s.id)} aria-pressed={shelf === s.id} className="w-chip">
                {s.label}
              </button>
            ))}
          </div>
          {perks.length === 0 ? (
            <EmptyState>Aucun bon plan ici pour l’instant.</EmptyState>
          ) : (
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {perks.map((perk) => (
                <PerkCard
                  key={perk.id}
                  perk={perk}
                  coins={persona.coins}
                  action={
                    <button
                      type="button"
                      disabled={persona.coins < perk.coinCost || perk.stockLeft <= 0}
                      onClick={() => redeemMarketplaceReward(perk.id)}
                      className="w-btn w-btn-gold px-3.5 py-1.5"
                    >
                      {perk.stockLeft <= 0 ? "Épuisé" : "Obtenir"}
                    </button>
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <PlusBanner />

      {/* Recent gains */}
      <section>
        <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-[22px]">Derniers gains</h2>
        {gains.length === 0 ? (
          <EmptyState>Aucun gain pour le moment. Réserve un trajet ou un panier pour commencer.</EmptyState>
        ) : (
          <div className="w-card divide-y divide-line">
            {gains.map((e) => (
              <Row key={e.id} left={e.label} sub={new Date(e.timestamp).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}>
                <span className={`text-sm font-semibold tabular-nums ${e.coinsDelta > 0 ? "text-gold" : "text-alert"}`}>
                  {e.coinsDelta > 0 ? "+" : ""}
                  {e.coinsDelta} pièces
                </span>
              </Row>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Row({ left, sub, children }: { left: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3.5">
      <div>
        <div className="text-sm font-semibold text-ink">{left}</div>
        <div className="text-xs text-muted">{sub}</div>
      </div>
      {children}
    </div>
  );
}

function PlusBanner() {
  const persona = useWaslStore((s) => s.personas[s.activePersonaId]);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  return (
    <button type="button" onClick={() => setActiveTab("plus")} className="w-plus-card w-raise flex w-full items-center gap-4 rounded-3xl p-5 text-left">
      <Crown className="h-8 w-8 shrink-0 text-plus" />
      <span className="flex-1">
        <span className="block font-bold">{persona.plus ? "Tes réductions Wasl Plus" : "Wasl Plus · 1 900 DA / mois"}</span>
        <span className="block text-sm text-[#cfdbe1]">−15 % chez Yassir, −10 % chez Volz, hôtels et restaurants partenaires.</span>
      </span>
      <span className="w-plus-badge">{persona.plus ? "Ouvrir" : "Découvrir"}</span>
    </button>
  );
}
