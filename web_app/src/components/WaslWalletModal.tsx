import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { fetchCoach } from "../lib/api";
import { useWaslStore } from "../store/useWaslStore";
import type { CoachResponse } from "../types/wasl";
import { PageIntro } from "./ui";

export function WaslWalletView() {
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);

  const [coach, setCoach] = useState<CoachResponse | null>(null);

  const persona = personas[activePersonaId];
  const multiplier = 1 + persona.bourseSavedDa / 9000;
  const effectiveDa = Math.round(2000 * multiplier);

  useEffect(() => {
    if (persona.isAdmin) return;
    let mounted = true;
    fetchCoach("student_coach", persona.id, {
      vtc_spend_da: persona.vtcSpendMonthDa,
      saved_da: persona.bourseSavedDa,
      days_since_bourse: persona.daysSinceBourse,
    }).then((res) => {
      if (mounted) setCoach(res.data);
    });
    return () => {
      mounted = false;
    };
  }, [persona.id, persona.vtcSpendMonthDa, persona.bourseSavedDa, persona.daysSinceBourse, persona.isAdmin]);

  const rows = [
    { label: "Taxis et VTC seul", value: persona.vtcSpendMonthDa, color: "bg-alert", max: 4000 },
    { label: "Snacks autour du campus", value: persona.snacksSpendMonthDa, color: "bg-sun", max: 4000 },
    { label: "Courses", value: persona.grocerySpendMonthDa, color: "bg-[#9fb6c4]", max: 4000 },
  ];

  return (
    <div className="space-y-8">
      <PageIntro
        brand="wallet"
        title="Portefeuille"
        subtitle="Ce que Wasl t’a fait économiser, calculé automatiquement. Tu n’as rien à noter."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-night p-6 text-white">
          <p className="text-sm text-[#a3b3bb]">Économisé depuis septembre</p>
          <p className="mt-2 text-4xl font-bold tabular-nums">{persona.bourseSavedDa.toLocaleString("fr-FR")} DA</p>
        </div>
        <div className="rounded-3xl bg-sand p-6">
          <p className="text-sm text-muted">Pouvoir d’achat</p>
          <p className="mt-2 text-4xl font-bold tabular-nums text-ink">×{multiplier.toFixed(2).replace(".", ",")}</p>
          <p className="mt-1 text-sm text-muted">
            Tes 2 000 DA de bourse valent {effectiveDa.toLocaleString("fr-FR")} DA
          </p>
        </div>
        <div className="rounded-3xl bg-sand p-6">
          <p className="text-sm text-muted">Depuis la dernière bourse</p>
          <p className="mt-2 text-4xl font-bold tabular-nums text-ink">{persona.daysSinceBourse} jours</p>
        </div>
      </section>

      <section className="w-card p-6">
        <h2 className="text-lg font-bold text-ink">Où part ton argent chaque mois</h2>
        <p className="text-sm text-muted">Ce que tu dépenserais seul, sans trajets ni paniers partagés</p>
        <div className="mt-5 space-y-4">
          {rows.map((r) => (
            <div key={r.label}>
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-ink">{r.label}</span>
                <span className="tabular-nums text-body">{r.value.toLocaleString("fr-FR")} DA</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand-deep">
                <div className={`h-full rounded-full ${r.color}`} style={{ width: `${Math.min(100, (r.value / r.max) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-sand p-6">
        <p className="text-sm font-semibold text-leaf-deep">Le conseil de la semaine</p>
        {coach ? (
          <>
            <p className="font-arabic mt-3 text-lg leading-relaxed font-bold text-ink" dir="rtl">
              {coach.headline}
            </p>
            <p className="font-arabic mt-2 text-[15px] leading-relaxed text-body" dir="rtl">
              {coach.nudge}
            </p>
            {coach.cta_tab && (
              <button type="button" onClick={() => setActiveTab(coach.cta_tab!)} className="w-btn w-btn-primary mt-4">
                {coach.cta_label ?? "Y aller"} <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </>
        ) : (
          <p className="mt-3 text-sm text-muted">Chargement…</p>
        )}
        <p className="mt-4 text-xs text-muted">
          Calculé à partir de tes totaux seulement, sans ton nom.
        </p>
      </section>
    </div>
  );
}
