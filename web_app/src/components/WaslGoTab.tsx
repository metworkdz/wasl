import { Suspense, lazy, useState } from "react";
import { Bus, Car, Check, Info, MapPin, Plus, Users } from "lucide-react";
import { computeLaw0113Cap, useWaslStore } from "../store/useWaslStore";
import type { SafePod } from "../types/wasl";
import { RideCard } from "./cards";
import { ProposeRide } from "./ProposeRide";
import { TaxiRequestSheet, TaxiShareView } from "./TaxiShare";
const OranMap = lazy(() => import("./OranMap").then((m) => ({ default: m.OranMap })));
const BusView = lazy(() => import("./BusView").then((m) => ({ default: m.BusView })));
import { EmptyState, FlipPanel, ModeSwitch, PageIntro, matchesQuery } from "./ui";

type GoMode = "rides" | "taxi" | "bus";

// Universal filters (no place names: Wasl works in any city).
const FILTERS: Array<{ id: string; label: string; test: (p: SafePod, me: string) => boolean }> = [
  { id: "ALL", label: "Tous les trajets", test: () => true },
  { id: "free", label: "Places libres", test: (p) => p.seatsFilled < p.seatsTotal },
  { id: "mine", label: "Mes trajets", test: (p, me) => p.driverId === me },
  { id: "bus", label: "Navette", test: (p) => p.mode === "minibus" },
  { id: "bnat", label: "Bnat-Safe", test: (p) => p.bnatSafe },
];

export function WaslGoTab() {
  const safePods = useWaslStore((s) => s.safePods);
  const bnatSafeMode = useWaslStore((s) => s.bnatSafeMode);
  const query = useWaslStore((s) => s.query);
  const joinSafePod = useWaslStore((s) => s.joinSafePod);
  const reportNoShow = useWaslStore((s) => s.reportNoShow);
  const cancelSafePod = useWaslStore((s) => s.cancelSafePod);
  const removeMyRide = useWaslStore((s) => s.removeMyRide);
  const me = useWaslStore((s) => s.activePersonaId);

  const [zone, setZone] = useState("ALL");
  const [goMode, setGoMode] = useState<GoMode>("rides");
  const [proposing, setProposing] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const visible = safePods
    .filter(
      (p) =>
        p.mode !== "taxi_split" && // shared taxis have their own tab
        (!bnatSafeMode || p.bnatSafe) &&
        (FILTERS.find((f) => f.id === zone)?.test(p, me) ?? true) &&
        matchesQuery(query, p.title, p.driverName, p.destinationZone),
    )
    .sort((a, b) => a.departureTime.localeCompare(b.departureTime));

  return (
    <div className="space-y-8">
      <PageIntro
        brand="go"
        title="Trajets"
        subtitle="Propose ta voiture, partage un taxi ou prends le bus : à chaque étudiant son trajet le moins cher."
      >
        {goMode === "rides" && (
          <button type="button" onClick={() => setProposing(true)} className="w-btn w-btn-dark">
            <Plus className="h-4 w-4" /> Proposer un trajet
          </button>
        )}
      </PageIntro>

      <ModeSwitch<GoMode>
        label="Choisir le type de trajet"
        value={goMode}
        onChange={setGoMode}
        options={[
          { key: "rides", label: "Covoiturage", icon: Car },
          { key: "taxi", label: "Taxi partagé", icon: Users },
          { key: "bus", label: "Bus & tram", icon: Bus },
        ]}
      />

      <FlipPanel modeKey={goMode}>
        {goMode === "bus" ? (
          <Suspense fallback={<div className="h-[300px] rounded-3xl bg-sand" aria-busy="true" />}>
            <BusView />
          </Suspense>
        ) : goMode === "taxi" ? (
          <TaxiShareView onRequest={() => setRequesting(true)} />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="w-tag-row min-w-0 flex-1">
                {FILTERS.map((z) => (
                  <button key={z.id} type="button" onClick={() => setZone(z.id)} aria-pressed={zone === z.id} className="w-chip">
                    {z.label}
                  </button>
                ))}
              </div>
              <span className="text-sm font-medium text-muted tabular-nums">
                {visible.length} {visible.length > 1 ? "trajets" : "trajet"}
              </span>
            </div>

            {visible.length === 0 ? (
              <EmptyState>Aucun trajet pour l’instant. Choisis « Tous les trajets ».</EmptyState>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {visible.map((pod) => {
                  const full = pod.seatsFilled >= pod.seatsTotal;
                  return (
                    <RideCard
                      key={pod.id}
                      pod={pod}
                      action={
                        pod.driverId === me ? (
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <span className="rounded-full bg-go-soft px-3 py-1.5 text-xs font-bold text-go-deep">Ton trajet</span>
                            <button type="button" onClick={() => removeMyRide(pod.id)} className="w-btn w-btn-ghost px-3 py-1.5">
                              Retirer
                            </button>
                          </div>
                        ) : pod.noShow ? (
                          <span className="rounded-full bg-alert-soft px-3 py-1.5 text-xs font-bold text-alert">Absent · −15 points</span>
                        ) : (
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            {pod.joined && (
                              <button type="button" onClick={() => cancelSafePod(pod.id)} className="w-btn w-btn-ghost px-3 py-1.5">
                                Annuler
                              </button>
                            )}
                            {pod.joined && (
                              <button
                                type="button"
                                onClick={() => reportNoShow(pod.id)}
                                title="Pour la démo : simule une absence au départ"
                                className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-alert"
                              >
                                Démo : absent
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={Boolean(pod.joined) || full}
                              onClick={() => joinSafePod(pod.id, false)}
                              className={`w-btn px-3.5 py-1.5 ${pod.joined ? "bg-go-soft! text-go-deep!" : "w-btn-go"}`}
                            >
                              {pod.joined ? (
                                <>
                                  <Check className="h-4 w-4" /> Réservé
                                </>
                              ) : full ? (
                                "Complet"
                              ) : (
                                "Réserver"
                              )}
                            </button>
                          </div>
                        )
                      }
                    />
                  );
                })}
              </div>
            )}

            <p className="flex items-start gap-2 text-sm text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              Les frais d’essence sont partagés entre tous, conducteur compris (par exemple{" "}
              {computeLaw0113Cap(9.5, 42, 4)} DA chacun pour USTO → Belgaïd). Personne ne fait de bénéfice : c’est ce qui rend le covoiturage légal (loi 01-13).
            </p>

            <section className="space-y-2.5 pt-1">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-go-deep" />
                <h2 className="text-sm font-bold text-ink">Carte en direct · Oran</h2>
              </div>
              <Suspense fallback={<div className="h-[260px] rounded-3xl bg-sand lg:h-[320px]" aria-busy="true" />}>
                <OranMap heightClass="h-[260px] lg:h-[320px]" showRushTrigger />
              </Suspense>
            </section>
          </div>
        )}
      </FlipPanel>

      {proposing && <ProposeRide onClose={() => setProposing(false)} />}
      {requesting && <TaxiRequestSheet onClose={() => setRequesting(false)} />}
    </div>
  );
}
