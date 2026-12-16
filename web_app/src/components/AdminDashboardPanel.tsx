import { Suspense, lazy, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { fetchCoach } from "../lib/api";
import { useWaslStore } from "../store/useWaslStore";
import type { CoachResponse } from "../types/wasl";
const OranMap = lazy(() => import("./OranMap").then((m) => ({ default: m.OranMap })));
import { JobForm } from "./JobForm";
import { PageIntro } from "./ui";

export function AdminDashboardPanel() {
  const laCiteAlerts = useWaslStore((s) => s.laCiteAlerts);
  const corridorStops = useWaslStore((s) => s.corridorStops);
  const studentsRedirectedToday = useWaslStore((s) => s.studentsRedirectedToday);
  const wastePreventedDaToday = useWaslStore((s) => s.wastePreventedDaToday);

  const [digest, setDigest] = useState<CoachResponse | null>(null);
  const [publishingJob, setPublishingJob] = useState(false);
  const allJobs = useWaslStore((s) => s.jobs);
  const waslJobs = allJobs.filter((j) => j.publishedBy === "wasl");

  const verifiedAlerts = laCiteAlerts.filter((a) => a.status === "VERIFIED");
  const redStops = corridorStops.filter((s) => s.status === "red");

  useEffect(() => {
    let mounted = true;
    fetchCoach("admin_digest", "default", {
      saturated_stops: redStops.length,
      waste_dzd: wastePreventedDaToday,
      verified_issues: verifiedAlerts.length,
    }).then((res) => {
      if (mounted) setDigest(res.data);
    });
    return () => {
      mounted = false;
    };
  }, [redStops.length, wastePreventedDaToday, verifiedAlerts.length]);

  const kpis = [
    { label: "Étudiants réorientés aujourd’hui", value: studentsRedirectedToday.toLocaleString("fr-FR") },
    { label: "Nourriture sauvée aujourd’hui", value: `${wastePreventedDaToday.toLocaleString("fr-FR")} DA` },
    { label: "Problèmes confirmés", value: String(verifiedAlerts.length) },
  ];

  return (
    <div className="space-y-8">
      <PageIntro
        title="Tableau de bord"
        subtitle="Pour la direction des résidences et de l’université. Données agrégées et anonymes, en lecture seule."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-3xl bg-sand p-6">
            <p className="text-sm text-muted">{k.label}</p>
            <p className="mt-2 text-4xl font-bold tabular-nums text-ink">{k.value}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Suspense fallback={<div className="h-[340px] rounded-3xl bg-sand" aria-busy="true" />}>
          <OranMap heightClass="h-[340px]" showRushTrigger />
        </Suspense>

        <div className="rounded-3xl bg-night p-6 text-white">
          <p className="text-sm text-[#a3b3bb]">Résumé du jour</p>
          <h2 className="mt-1 text-xl font-bold">{digest?.title ?? "Priorités des dernières 24 h"}</h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#e5e5e5]">
            {(digest?.bullets ?? []).map((b, i) => (
              <li key={b} className="flex gap-3 rounded-2xl bg-white/10 p-3.5">
                <span className="font-bold text-[#6ee7b7]">{i + 1}</span>
                <span>{b.replace(/^\d+\.\s*/, "")}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold text-ink">À traiter</h2>
        <div className="w-card divide-y divide-line">
          {verifiedAlerts.length === 0 && <p className="px-5 py-4 text-sm text-muted">Rien à traiter pour l’instant.</p>}
          {verifiedAlerts.map((alert) => (
            <div key={alert.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
                <div>
                  <div className="text-[15px] font-bold text-ink">
                    {alert.category} · {alert.location}
                  </div>
                  <p className="text-sm text-muted">{alert.description}</p>
                </div>
              </div>
              <span className="rounded-full bg-leaf-soft px-3 py-1 text-xs font-bold tabular-nums text-leaf-deep">
                Confirmé par {alert.confirmations} étudiants
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-line p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-ink">Offres publiées pour des entreprises</h2>
            <p className="mt-0.5 text-sm text-muted">Une entreprise sans compte nous envoie son offre : Wasl la publie à sa place, service facturé.</p>
          </div>
          <button type="button" onClick={() => setPublishingJob(true)} className="w-btn w-btn-dark">
            Publier une offre
          </button>
        </div>
        <ul className="mt-3 divide-y divide-line text-sm">
          {waslJobs.map((j) => (
            <li key={j.id} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0 truncate font-semibold text-ink">{j.title}</span>
              <span className="shrink-0 text-muted">{j.employerName}{j.open ? "" : " · clôturée"}</span>
            </li>
          ))}
        </ul>
      </section>
      {publishingJob && <JobForm onBehalf onClose={() => setPublishingJob(false)} />}
    </div>
  );
}
