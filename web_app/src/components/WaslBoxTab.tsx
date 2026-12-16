import { useEffect, useState } from "react";
import { Check, ChevronDown, Info, ShoppingBag, Users } from "lucide-react";
import { fetchForecast, forecastLocal, type ForecastInput } from "../lib/api";
import { useWaslStore } from "../store/useWaslStore";
import type { ForecastResponse } from "../types/wasl";
import { BoxCard } from "./cards";
import { WholesalePoolsTab } from "./WholesalePoolsTab";
import { EmptyState, FlipPanel, ModeSwitch, PageIntro, matchesQuery } from "./ui";

function buildInput(thursday: boolean, exam: boolean, rain: number, bourseDay: number): ForecastInput {
  return {
    day_of_week: thursday ? 4 : 1,
    meal_slot: 1,
    is_thursday_exodus: thursday ? 1 : 0,
    is_exam_week: exam ? 1 : 0,
    days_since_bourse: bourseDay,
    rain_mm: rain,
    temp_c: 18,
    menu_palatability: 3,
    progres_reservations: 320,
    gate_checkins_30m: thursday ? 195 : 265,
    unit_cost_da: 380,
  };
}

export function WaslBoxTab() {
  const waslBoxes = useWaslStore((s) => s.waslBoxes);
  const query = useWaslStore((s) => s.query);
  const claimWaslBox = useWaslStore((s) => s.claimWaslBox);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const setBackendOnline = useWaslStore((s) => s.setBackendOnline);
  const boxMode = useWaslStore((s) => s.boxMode);
  const setBoxMode = useWaslStore((s) => s.setBoxMode);
  const wholesalePools = useWaslStore((s) => s.wholesalePools);

  const [thursday, setThursday] = useState(true);
  const [exam, setExam] = useState(false);
  const [rain, setRain] = useState(4.5);
  const [bourseDay, setBourseDay] = useState(19);
  // Profil → Les Paniers can make the solidarity basket the default.
  const [solidarity, setSolidarity] = useState(() => useWaslStore.getState().settings.solidarityDefault);
  const [forecast, setForecast] = useState<ForecastResponse>(() => forecastLocal(buildInput(true, false, 4.5, 19)));

  // The local estimate updates instantly while a slider moves; the server is asked only once
  // the student stops moving it for 300 ms, instead of on every tick.
  useEffect(() => {
    let active = true;
    const input = buildInput(thursday, exam, rain, bourseDay);
    setForecast(forecastLocal(input));
    const timer = window.setTimeout(() => {
      fetchForecast(input).then((res) => {
        if (!active) return;
        setForecast(res.data);
        setBackendOnline(res.online);
      });
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [thursday, exam, rain, bourseDay, setBackendOnline]);

  const visible = waslBoxes.filter((b) => matchesQuery(query, b.vendorName, b.itemSummary));
  const openPoolsCount = wholesalePools.filter((p) => p.currentMembers < p.targetMembers).length;

  return (
    <div className="space-y-8">
      <PageIntro
        brand="box"
        title={boxMode === "boxes" ? "Paniers" : "Achats groupés"}
        subtitle={
          boxMode === "boxes"
            ? "Invendus du soir à petit prix · retrait 19 h – 21 h 30."
            : undefined
        }
      />
      <ModeSwitch
        label="Choisir entre paniers du soir et achats groupés"
        value={boxMode}
        onChange={setBoxMode}
        options={[
          { key: "boxes", label: "Paniers", icon: ShoppingBag },
          { key: "pools", label: "En gros", icon: Users, badge: openPoolsCount },
        ]}
      />

      <FlipPanel modeKey={boxMode}>
        {boxMode === "pools" ? (
          <WholesalePoolsTab embedded />
        ) : (
          <div className="space-y-8">

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-3xl bg-night p-6 text-white">
          <p className="text-sm text-[#a3b3bb]">Ce soir au Resto U USTO</p>
          <p className="mt-2 text-[34px] leading-tight font-bold tracking-tight">
            Environ <span className="text-[#6ee7b7] tabular-nums">{forecast.p50}</span> repas risquent d’être jetés
          </p>
          <p className="mt-1 text-sm text-[#d4d4d4]">
            Entre {forecast.p10} et {forecast.p90} selon la soirée, soit{" "}
            {forecast.waste_dzd.toLocaleString("fr-FR")} DA de nourriture.
          </p>
          <ul className="mt-4 space-y-1.5 text-sm text-[#e5e5e5]">
            {forecast.xai_reasons.map((r) => (
              <li key={r}>· {r}</li>
            ))}
          </ul>

          <details className="group mt-5 rounded-2xl bg-white/10 px-4 py-3 text-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
              Changer la soirée
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-4 grid grid-cols-1 gap-4 text-[#d4d4d4] sm:grid-cols-2">
              <label className="flex items-center justify-between gap-2">
                C’est jeudi
                <input type="checkbox" checked={thursday} onChange={(e) => setThursday(e.target.checked)} className="h-4 w-4 accent-[#10b981]" />
              </label>
              <label className="flex items-center justify-between gap-2">
                Semaine d’examens
                <input type="checkbox" checked={exam} onChange={(e) => setExam(e.target.checked)} className="h-4 w-4 accent-[#10b981]" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="flex justify-between">
                  Pluie <span className="font-bold text-white tabular-nums">{rain.toFixed(1).replace(".", ",")} mm</span>
                </span>
                <input type="range" min={0} max={15} step={0.5} value={rain} onChange={(e) => setRain(Number(e.target.value))} className="accent-[#10b981]" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="flex justify-between">
                  Jours depuis la bourse <span className="font-bold text-white tabular-nums">{bourseDay}</span>
                </span>
                <input type="range" min={1} max={30} value={bourseDay} onChange={(e) => setBourseDay(Number(e.target.value))} className="accent-[#10b981]" />
              </label>
            </div>
          </details>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-sand p-6">
          <div>
            <h2 className="text-lg font-bold text-ink">Panier solidaire</h2>
            <p className="mt-1 text-sm text-muted">
              Si ta bourse ne suffit pas, nos partenaires paient ton panier. Au comptoir, ton code est exactement le même
              que celui des autres : personne ne voit la différence.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={solidarity}
            onClick={() => setSolidarity((v) => !v)}
            className="w-tile mt-5 flex items-center justify-between gap-3 p-4 text-left"
          >
            <span>
              <span className="block text-[15px] font-bold text-ink">J’en bénéficie</span>
              <span className="block text-sm text-muted">{solidarity ? "Un partenaire paie ton panier" : "Tu paies le prix réduit"}</span>
            </span>
            <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${solidarity ? "bg-leaf" : "bg-sand-deep"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${solidarity ? "left-[22px]" : "left-0.5"}`} />
            </span>
          </button>
        </div>
      </section>

      {visible.length === 0 ? (
        <EmptyState>Aucun panier ne correspond à ta recherche.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((box) => {
            const mine = Boolean(box.claimedBy?.includes(activePersonaId));
            return (
              <BoxCard
                key={box.id}
                box={solidarity ? { ...box, ecoPriceDa: box.csrPriceDa } : box}
                action={
                  <button
                    type="button"
                    disabled={mine || box.boxesLeft <= 0}
                    onClick={() => claimWaslBox(box.id, solidarity ? "csr" : "standard")}
                    className={`w-btn px-3.5 py-1.5 ${mine ? "bg-leaf-soft! text-leaf-deep! opacity-100!" : "w-btn-primary"}`}
                  >
                    {mine ? (
                      <>
                        <Check className="h-4 w-4" /> Réservé
                      </>
                    ) : box.boxesLeft > 0 ? (
                      "Réserver"
                    ) : (
                      "Épuisé"
                    )}
                  </button>
                }
              />
            );
          })}
        </div>
      )}

      <p className="flex items-start gap-2 text-sm text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        L’estimation du Resto U vient d’un modèle entraîné sur les présences passées, la météo et le calendrier.
      </p>
          </div>
        )}
      </FlipPanel>
    </div>
  );
}
