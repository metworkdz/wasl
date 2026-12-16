import { useState, type ReactNode } from "react";
import {
  Accessibility,
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  Crown,
  Heart,
  HelpCircle,
  RotateCcw,
  Megaphone,
  Settings,
  ShieldAlert,
  Star,
  Trophy,
  Users,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import { evaluateBadges } from "../lib/badges";
import { computeTrustStatus, useWaslStore } from "../store/useWaslStore";
import type { AppSettings } from "../types/wasl";
import { Avatar } from "./AppHeader";
import { BadgeMedal } from "./BadgeMedal";
import { WaslCoinIcon } from "./Brand";
import { BOX_PHOTOS, MARKET_FALLBACK, stayPhotos } from "../data/photos";
import { BOX_ART, Illustration, STAY_ART, type Scene, type Tone } from "./Illustration";
import { Photo } from "./Photo";
import { PlusPass } from "./PlusTab";

const FAQ = [
  {
    q: "Les séjours sont-ils vraiment gratuits ?",
    a: "Oui. Wasl ne fait jamais payer les séjours. Les hôtes sont vérifiés et gagnent des points et des avantages.",
  },
  {
    q: "Quelle différence entre points et pièces ?",
    a: "Les points mesurent ta fiabilité et ne se dépensent jamais. Les pièces s’échangent contre des avantages partenaires (page Pièces).",
  },
  {
    q: "Comment annuler un trajet ?",
    a: "Dans Trajets, touche « Annuler » sur ton trajet réservé. Sans pénalité si tu préviens avant le départ.",
  },
  {
    q: "Qu’est-ce que Bnat-Safe ?",
    a: "Un filtre qui ne montre que des conductrices et des hôtesses vérifiées.",
  },
];

function Toggle({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onChange} className="flex w-full items-center justify-between gap-3 py-3 text-left">
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-leaf-deep" : "bg-sand-deep"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

function Group({ icon: Icon, title, children }: { icon: typeof Settings; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line last:border-b-0">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-3 px-5 py-4 text-left">
        <Icon className="h-5 w-5 shrink-0 text-ink" />
        <span className="flex-1 text-[15px] font-semibold text-ink">{title}</span>
        <ChevronDown className={`h-4 w-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="divide-y divide-line px-5 pb-3">{children}</div>}
    </div>
  );
}

function LinkRow({ icon: Icon, label, onClick }: { icon: typeof Settings; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 border-b border-line px-5 py-4 text-left last:border-b-0">
      <Icon className="h-5 w-5 shrink-0 text-ink" />
      <span className="flex-1 text-[15px] font-semibold text-ink">{label}</span>
      <ChevronRight className="h-4 w-4 text-muted" />
    </button>
  );
}

/** Demo data lives in this browser only. One button forgets it all (asks twice, so it is never an accident). */
function ResetDemo() {
  const resetDemo = useWaslStore((s) => s.resetDemo);
  const [sure, setSure] = useState(false);
  return (
    <div className="space-y-3 py-3 text-sm text-body">
      <p>
        Tout ce que tu fais dans cette démo (offres, messages, annonces, favoris) est gardé dans ton navigateur uniquement. Rien n’est envoyé sur un serveur.
      </p>
      {sure ? (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={resetDemo} className="w-btn w-btn-dark px-4 py-2 text-sm">
            Oui, tout effacer
          </button>
          <button type="button" onClick={() => setSure(false)} className="w-btn w-btn-ghost px-4 py-2 text-sm">
            Annuler
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setSure(true)} className="w-btn w-btn-ghost px-4 py-2 text-sm">
          <RotateCcw className="h-4 w-4" /> Réinitialiser la démo
        </button>
      )}
    </div>
  );
}

export function ProfileTab() {
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const bnatSafeMode = useWaslStore((s) => s.bnatSafeMode);
  const toggleBnatSafe = useWaslStore((s) => s.toggleBnatSafe);
  const rateStay = useWaslStore((s) => s.rateStay);
  const liftSuspension = useWaslStore((s) => s.liftSuspension);
  const favorites = useWaslStore((s) => s.favorites);
  const waslStays = useWaslStore((s) => s.waslStays);
  const waslBoxes = useWaslStore((s) => s.waslBoxes);
  const marketItems = useWaslStore((s) => s.marketItems);
  const openStay = useWaslStore((s) => s.openStay);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const openWholesalePools = useWaslStore((s) => s.openWholesalePools);
  const challenges = useWaslStore((s) => s.challenges);
  const claimChallengeReward = useWaslStore((s) => s.claimChallengeReward);
  const settings = useWaslStore((s) => s.settings);
  const setSetting = useWaslStore((s) => s.setSetting);
  const [passOpen, setPassOpen] = useState(false);

  const persona = personas[activePersonaId];
  const trust = computeTrustStatus(persona);
  const allBadges = evaluateBadges(persona);
  const displayBadges = [...allBadges.filter((b) => b.tier), ...allBadges.filter((b) => !b.tier)].slice(0, 4);
  const streakDays = Math.max(3, persona.xpLedger.length + 7);
  const ratedIds = new Set(persona.xpLedger.map((e) => e.peerId));
  const staysToRate = persona.xpLedger.filter((e) => e.action === "waslstay_request" && !ratedIds.has(e.id));
  const favs = [
    ...waslStays
      .filter((s) => favorites.includes(s.id))
      .map((s) => ({ id: s.id, title: s.title, hint: `Chez ${s.hostName}`, photo: stayPhotos(s)[0], art: (s.art?.[0] ?? STAY_ART[s.id] ?? ["bed", "green"]) as [Scene, Tone], open: () => openStay(s.id) })),
    ...waslBoxes
      .filter((b) => favorites.includes(b.id))
      .map((b) => ({ id: b.id, title: b.vendorName, hint: "Panier anti-gaspi", photo: BOX_PHOTOS[b.id], art: (BOX_ART[b.id] ?? ["bread", "yellow"]) as [Scene, Tone], open: () => setActiveTab("waslbox") })),
    ...marketItems
      .filter((m) => favorites.includes(m.id))
      .map((m) => ({ id: m.id, title: m.title, hint: `Marketplace · ${m.priceDa.toLocaleString("fr-FR")} DA`, photo: m.photos[0], art: (MARKET_FALLBACK[m.category] ?? ["basket", "sand"]) as [Scene, Tone], open: () => setActiveTab("market") })),
  ];
  const flip = (key: keyof AppSettings) => setSetting(key, !settings[key]);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Gamified centered Profile hero matching Wasl palette */}
      <section className="w-raise rounded-3xl bg-night p-5 text-white sm:p-6">
        <div className="flex flex-col items-center text-center">
          <Avatar name={persona.name} size={78} plus={Boolean(persona.plus)} />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <h1 className="text-xl font-bold tracking-tight">{persona.name}</h1>
            {persona.verifiedId && <BadgeCheck className="h-5 w-5 text-brand" aria-label="Vérifié" />}
            {persona.plus && (
              <span className="w-plus-badge ml-1">
                <Crown className="h-3 w-3" /> Plus
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs font-semibold tracking-wider text-[#a3b3bb] uppercase">
            Niveau {trust.tier} · {trust.rankLabel}
          </p>
        </div>

        {/* 3-stat row (Streak, Rank Points, Wasl Coins) */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-white/15 bg-white/5 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#a3b3bb]">
              <Zap className="h-3.5 w-3.5 text-sun" />
              Série
            </div>
            <p className="mt-1 text-base font-bold tabular-nums text-white">{streakDays} j</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("progress")}
            className="rounded-2xl border border-white/15 bg-white/5 px-3 py-2.5 text-left transition hover:bg-white/10"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#a3b3bb]">
              <Star className="h-3.5 w-3.5 text-brand" />
              Points
            </div>
            <p className="mt-1 text-base font-bold tabular-nums text-white">{persona.xp}</p>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("coins")}
            className="rounded-2xl border border-white/15 bg-white/5 px-3 py-2.5 text-left transition hover:bg-white/10"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#a3b3bb]">
              <WaslCoinIcon size={14} />
              Pièces
            </div>
            <p className="mt-1 text-base font-bold tabular-nums text-white">{persona.coins}</p>
          </button>
        </div>
      </section>

      {/* Badges row */}
      <section className="w-card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Badges</h2>
          <button
            type="button"
            onClick={() => setActiveTab("progress")}
            className="text-xs font-bold text-leaf-deep hover:underline"
          >
            Tout voir
          </button>
        </div>
        <div className="mt-4 grid grid-cols-4 justify-items-center gap-2">
          {displayBadges.map((b) => (
            <button
              key={b.def.id}
              type="button"
              onClick={() => setActiveTab("progress")}
              className="flex flex-col items-center gap-1.5 text-center transition hover:scale-105"
            >
              <BadgeMedal badge={b} size="sm" />
              <span className="line-clamp-1 text-[11px] font-semibold text-body">{b.def.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Succès & Défis (Progress bars matching screenshot layout) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-ink">Succès</h2>
          <button
            type="button"
            onClick={() => setActiveTab("coins")}
            className="text-xs font-bold text-leaf-deep hover:underline"
          >
            Défis
          </button>
        </div>
        {challenges.slice(0, 3).map((ch, idx) => {
          const pct = Math.min(100, Math.round((ch.progress / Math.max(1, ch.target)) * 100));
          const complete = ch.progress >= ch.target;
          const barClass = idx === 0 ? "bg-brand" : idx === 1 ? "bg-sun" : "bg-bnat";
          const iconBg = idx === 0 ? "bg-leaf-soft text-leaf-deep" : idx === 1 ? "bg-sun-soft text-gold-deep" : "bg-bnat-soft text-bnat";
          return (
            <article key={ch.id} className="w-card flex items-center gap-3.5 p-4">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconBg}`}>
                <Trophy className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold text-ink">{ch.title}</p>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-muted">
                    {ch.progress}/{ch.target}
                  </span>
                </div>
                <p className="truncate text-xs text-muted">{ch.description}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-deep">
                  <div className={`h-full rounded-full transition-all duration-300 ${barClass}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
              {complete && !ch.claimed && (
                <button
                  type="button"
                  onClick={() => claimChallengeReward(ch.id)}
                  className="w-btn w-btn-gold shrink-0 px-3 py-1.5 text-xs"
                >
                  +{ch.rewardCoins}
                </button>
              )}
            </article>
          );
        })}
      </section>

      {persona.safetyStrikes > 0 && (
        <section className="flex flex-col gap-3 rounded-3xl bg-alert-soft p-5 sm:flex-row sm:items-center">
          <ShieldAlert className="h-7 w-7 shrink-0 text-alert" />
          <div className="flex-1">
            <h2 className="text-base font-bold text-ink">Compte suspendu</h2>
            <p className="text-sm text-body">Un hôte a mal noté ton séjour. Les séjours sont bloqués le temps de la vérification.</p>
          </div>
          <button type="button" onClick={liftSuspension} className="w-btn w-btn-ghost">
            Démo : lever la suspension
          </button>
        </section>
      )}

      {/* Wasl Plus */}
      {persona.plus ? (
        <section className="w-plus-card w-raise flex flex-wrap items-center gap-4 rounded-3xl p-5">
          <Crown className="h-8 w-8 shrink-0 text-plus" />
          <div className="min-w-0 flex-1">
            <p className="font-bold">Membre Wasl Plus</p>
            <p className="text-sm text-[#cfdbe1]">Tes réductions chez Yassir, Volz, les hôtels et restaurants partenaires.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPassOpen(true)} className="rounded-full bg-plus px-4 py-2 text-sm font-bold text-ink">
              Mon pass QR
            </button>
            <button type="button" onClick={() => setActiveTab("plus")} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">
              Mes réductions
            </button>
          </div>
        </section>
      ) : (
        <button type="button" onClick={() => setActiveTab("plus")} className="w-plus-card w-raise flex w-full items-center gap-4 rounded-3xl p-5 text-left">
          <Crown className="h-8 w-8 shrink-0 text-plus" />
          <span className="flex-1">
            <span className="block font-bold">Passe à Wasl Plus</span>
            <span className="block text-sm text-[#cfdbe1]">1 500 DA / mois · annonces illimitées, réductions partenaires et pass QR</span>
          </span>
          <span className="w-plus-badge">Découvrir</span>
        </button>
      )}

      {staysToRate.length > 0 && (
        <section className="w-card p-5">
          <h2 className="text-base font-bold text-ink">Séjours en attente de la note de l’hôte</h2>
          <p className="text-sm text-muted">4 ★ ou plus : +30 points et +80 pièces. Moins de 3 ★ : −40 points et suspension.</p>
          <ul className="mt-3 divide-y divide-line">
            {staysToRate.map((req) => (
              <li key={req.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="text-sm font-semibold text-ink">{req.label.replace("Séjour demandé : ", "")}</span>
                <span className="flex items-center gap-1.5">
                  <span className="text-xs text-muted">Démo :</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => rateStay(req.id, n)}
                      aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-xs font-bold text-ink hover:border-ink"
                    >
                      {n}
                      <Star className="ml-0.5 h-2.5 w-2.5 fill-ink" />
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Favourites card */}
      <section id="favoris" className="w-card p-5">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 fill-cite text-cite" />
          <h2 className="flex-1 text-base font-bold text-ink">Mes favoris</h2>
          <span className="text-sm text-muted tabular-nums">{favs.length}</span>
        </div>
        {favs.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Touche le cœur d’un séjour, d’un panier ou d’une annonce pour le retrouver ici.</p>
        ) : (
          <ul className="mt-3 space-y-1">
            {favs.map((f) => (
              <li key={f.id}>
                <button type="button" onClick={f.open} className="flex w-full items-center gap-3 rounded-xl p-1.5 text-left hover:bg-sand">
                  <Photo src={f.photo} alt="" className="h-12 w-12 shrink-0 rounded-xl" fallback={<Illustration scene={f.art[0]} tone={f.art[1]} className="h-12 w-12 shrink-0 rounded-xl" />} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{f.title}</span>
                    <span className="block text-xs text-muted">{f.hint}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Account shortcuts */}
      <section className="w-card overflow-hidden">
        <LinkRow icon={Users} label="Achats groupés (en gros)" onClick={openWholesalePools} />
        <LinkRow icon={Megaphone} label="Signaler un problème" onClick={() => setActiveTab("lacite")} />
      </section>

      {/* Settings */}
      <section className="w-card overflow-hidden">
        <Group icon={Settings} title="Paramètres">
          <Toggle label="Notifications" hint="Réponses des hôtes, départs de trajets" on={settings.notifications} onChange={() => flip("notifications")} />
          {persona.gender === "F" && (
            <Toggle label="Bnat-Safe partout" hint="Seulement des conductrices et hôtesses vérifiées" on={bnatSafeMode} onChange={toggleBnatSafe} />
          )}
        </Group>
        <Group icon={UtensilsCrossed} title="Les Paniers">
          <Toggle
            label="Panier solidaire par défaut"
            hint="Un sponsor paie ton panier, même code au comptoir"
            on={settings.solidarityDefault}
            onChange={() => flip("solidarityDefault")}
          />
          <Toggle label="Rappel avant le retrait" hint="30 min avant la fin du créneau" on={settings.basketReminders} onChange={() => flip("basketReminders")} />
          <div className="py-3 text-sm text-body">
            <p className="font-semibold text-ink">Tes avantages</p>
            <ul className="mt-1 space-y-0.5 text-muted">
              <li>+12 pièces et +5 points par panier sauvé</li>
              <li>Badge Anti-gaspi, du bronze à l’or</li>
              <li>Avec Wasl Plus : accès aux paniers 15 min plus tôt</li>
            </ul>
          </div>
        </Group>
        <Group icon={Accessibility} title="Accessibilité">
          <Toggle label="Texte plus grand" on={settings.largeText} onChange={() => flip("largeText")} />
          <Toggle label="Contraste renforcé" hint="Textes gris plus foncés" on={settings.highContrast} onChange={() => flip("highContrast")} />
          <Toggle label="Réduire les animations" on={settings.reduceMotion} onChange={() => flip("reduceMotion")} />
        </Group>
        <Group icon={RotateCcw} title="Données de démonstration">
          <ResetDemo />
        </Group>
        <Group icon={HelpCircle} title="Aide">
          {FAQ.map((f) => (
            <details key={f.q} className="py-3">
              <summary className="cursor-pointer text-sm font-semibold text-ink">{f.q}</summary>
              <p className="mt-1.5 text-sm text-muted">{f.a}</p>
            </details>
          ))}
          <p className="py-3 text-sm text-muted">
            Besoin d’aide ? Écris à <span className="font-semibold text-ink">support@wasl.dz</span>
          </p>
          <p className="py-3 text-xs text-muted">
            Photos d’illustration : Unsplash (licence Unsplash) et randomuser.me. Les personnes et les annonces sont fictives.
          </p>
        </Group>
      </section>

      {passOpen && persona.plus && <PlusPass name={persona.name} code={persona.plus.passCode} personaId={persona.id} onClose={() => setPassOpen(false)} />}
    </div>
  );
}
