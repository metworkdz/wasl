import { ArrowLeft, Check, Lock } from "lucide-react";
import { PENALTIES, POINT_RULES, computeStats, evaluateBadges } from "../lib/badges";
import { computeTrustStatus, useWaslStore } from "../store/useWaslStore";
import { BadgeMedal } from "./BadgeMedal";

const RANKS: Array<{ name: string; minXp: number }> = [
  { name: "Bour'oum", minXp: 0 },
  { name: "Djami'i", minXp: 50 },
  { name: "Délégué", minXp: 90 },
  { name: "Major de Promo", minXp: 120 },
  { name: "Ancien", minXp: 180 },
];

export function ProgressTab() {
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);

  const persona = personas[activePersonaId];
  const trust = computeTrustStatus(persona);
  const stats = computeStats(persona);
  const badges = evaluateBadges(persona);
  const rankProgress = trust.nextRankXp ? Math.min(100, Math.round((persona.xp / trust.nextRankXp) * 100)) : 100;

  const checks = [
    { label: "Carte étudiante vérifiée", ok: persona.verifiedId },
    { label: "Profil complété", ok: persona.xpLedger.some((e) => e.action === "profile_bio") },
    { label: "Au moins 2 étudiants rencontrés", ok: persona.distinctPeers >= 2 },
    { label: "Aucun signalement de sécurité", ok: persona.safetyStrikes === 0 },
  ];

  const numbers = [
    { label: "Trajets", value: stats.rides + stats.drives },
    { label: "Paniers sauvés", value: stats.baskets },
    { label: "Signalements", value: stats.reports },
    { label: "Économisés", value: `${persona.bourseSavedDa.toLocaleString("fr-FR")} DA` },
  ];

  return (
    <div className="space-y-10">
      <button type="button" onClick={() => setActiveTab("profile")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
        <ArrowLeft className="h-4 w-4" /> Profil
      </button>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Ma progression</h1>
      {/* Level */}
      <section>
        <div className="flex flex-col gap-4">
          <div className="w-raise rounded-3xl bg-night p-6 text-white">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#a3b3bb]">Niveau de confiance</p>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink">Niveau {trust.tier}</span>
            </div>
            <p className="mt-2 text-3xl font-bold">{trust.rankLabel}</p>
            <p className="text-sm text-[#d4d4d4]">
              {persona.xp} points
              {trust.frozen
                ? " · compte suspendu"
                : trust.nextRankLabel
                ? ` · encore ${(trust.nextRankXp ?? 0) - persona.xp} pour ${trust.nextRankLabel}`
                : " · niveau maximum"}
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-leaf" style={{ width: `${rankProgress}%` }} />
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {RANKS.map((r) => {
                const reached = persona.xp >= r.minXp;
                return (
                  <span
                    key={r.name}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      reached ? "bg-[#0e4a3c] text-[#6ee7b7]" : "bg-white/10 text-[#a3b3bb]"
                    }`}
                  >
                    {reached ? <Check className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    {r.name}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {numbers.map((n) => (
              <div key={n.label} className="rounded-2xl bg-sand p-4">
                <p className="whitespace-nowrap text-lg font-bold tabular-nums text-ink">{n.value}</p>
                <p className="text-xs text-muted">{n.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Badges */}
      <section>
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">Mes badges</h2>
        <p className="mt-0.5 mb-4 text-sm text-muted">Chaque badge a trois paliers : bronze, argent et or.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {badges.map((b) => (
            <BadgeMedal key={b.def.id} badge={b} />
          ))}
        </div>
      </section>

      {/* Points rules + trust checks */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="w-card p-6">
          <h2 className="text-lg font-bold text-ink">Comment gagner des points</h2>
          <p className="text-sm text-muted">
            Les points mesurent ta fiabilité et ne se dépensent jamais. Les pièces s’échangent contre des avantages.
          </p>
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="pb-2 font-semibold">Action</th>
                <th className="pb-2 text-right font-semibold">Points</th>
                <th className="pb-2 text-right font-semibold">Pièces</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {POINT_RULES.map((r) => (
                <tr key={r.action}>
                  <td className="py-2 text-ink">{r.action}</td>
                  <td className="py-2 text-right font-semibold tabular-nums text-leaf-deep">+{r.points}</td>
                  <td className="py-2 text-right tabular-nums text-body">{r.coins ? `+${r.coins}` : "–"}</td>
                </tr>
              ))}
              {PENALTIES.map((r) => (
                <tr key={r.action}>
                  <td className="py-2 text-ink">{r.action}</td>
                  <td className="py-2 text-right font-semibold tabular-nums text-alert">{r.points}</td>
                  <td className="py-2 text-right text-body">–</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted">
            Limites : 60 pièces par jour, 250 par semaine, et pas plus de 2 trajets récompensés par semaine avec la même personne.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="w-card p-6">
            <h2 className="text-lg font-bold text-ink">Ce que voient les hôtes</h2>
            <ul className="mt-3 space-y-2">
              {checks.map((c) => (
                <li key={c.label} className="flex items-center gap-2 text-sm">
                  {c.ok ? <Check className="h-4 w-4 text-leaf-deep" /> : <Lock className="h-4 w-4 text-muted" />}
                  <span className={c.ok ? "text-ink" : "text-muted"}>{c.label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">
              Taux de présence : <span className="font-semibold text-ink">{persona.showUpRate} %</span>
            </p>
          </div>

        </div>
      </section>

      {/* History */}
      <section>
        <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-[22px]">Historique</h2>
        <div className="w-card divide-y divide-line">
          {persona.xpLedger.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div>
                <div className="text-sm font-semibold text-ink">{entry.label}</div>
                <div className="text-xs text-muted">
                  {new Date(entry.timestamp).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
                </div>
              </div>
              <div className="text-right text-sm font-semibold tabular-nums">
                {entry.xpDelta > 0 && <span className="text-leaf-deep">+{entry.xpDelta} pts</span>}
                {entry.xpDelta < 0 && <span className="text-alert">{entry.xpDelta} pts</span>}
                {entry.coinsDelta > 0 && <span className="ml-2 text-muted">+{entry.coinsDelta} pièces</span>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
