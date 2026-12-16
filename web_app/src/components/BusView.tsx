import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpDown, Bus, Check, Clock, MapPin, QrCode, Repeat, Ticket, Wallet } from "lucide-react";
import { useWaslStore } from "../store/useWaslStore";
import {
  BUS_LINES,
  STATION_OPTIONS,
  planJourneys,
  seedLiveBuses,
  stationById,
  stopsForDir,
  type LiveBus,
} from "../data/busNetwork";

const BusMap = lazy(() => import("./BusMap").then((m) => ({ default: m.BusMap })));

function defaultStation(match: string, fallbackIndex: number): string {
  const hit = STATION_OPTIONS.find((s) => s.name.toLowerCase().includes(match));
  return hit?.id ?? STATION_OPTIONS[fallbackIndex]?.id ?? "";
}

const ETU_SLOTS = [
  { id: "0745", time: "07:45", baseSeats: 36, cap: 45, label: "Matin cours" },
  { id: "1145", time: "11:45", baseSeats: 41, cap: 45, label: "Sortie midi" },
  { id: "1605", time: "16:05", baseSeats: 43, cap: 45, label: "Heure de pointe" },
  { id: "1730", time: "17:30", baseSeats: 29, cap: 45, label: "Fin d’après-midi" },
];

export function BusView() {
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const etuBusReservations = useWaslStore((s) => s.etuBusReservations);
  const reserveEtuBus = useWaslStore((s) => s.reserveEtuBus);
  const [buses, setBuses] = useState<LiveBus[]>(() => seedLiveBuses());
  const [from, setFrom] = useState(() => defaultStation("belgaïd", 0));
  const [to, setTo] = useState(() => defaultStation("usto", 1));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const frame = useRef(0);

  // Simulated live tracking — replaced in production by a STOMP subscription to
  // wss://api.trakibus.com/ws-native (topic /topic/bus/positions, city "oran").
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      frame.current += 1;
      setBuses((prev) =>
        prev.map((b) => {
          const line = BUS_LINES.find((l) => l.id === b.lineId);
          if (!line) return b;
          const stops = stopsForDir(line, b.dir);
          let total = 0;
          for (let i = 0; i < stops.length - 1; i++) {
            const a = stops[i];
            const c = stops[i + 1];
            total += Math.hypot((c.lat - a.lat) * 111000, (c.lng - a.lng) * 90000);
          }
          const step = total > 0 ? (b.speed * 1.4) / total : 0;
          let t = b.t + step;
          let d = b.dir;
          if (t >= 1) {
            t = 0;
            d = b.dir === "aller" ? "retour" : "aller";
          }
          return { ...b, t, dir: d };
        }),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const journeys = useMemo(() => planJourneys(from, to), [from, to]);
  const selected = journeys.find((j) => j.id === selectedId) ?? journeys[0] ?? null;

  const swap = () => {
    setFrom(to);
    setTo(from);
    setSelectedId(null);
  };

  const liveOnSelected = selected
    ? buses.filter((b) => selected.legs.some((l) => l.lineId === b.lineId)).length
    : 0;

  return (
    <div className="space-y-5">
      {/* Réservili ETU Bus seat booking (Top priority) */}
      <section className="w-card space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-go-soft text-go-deep">
              <Ticket className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-ink">Réservili · Bus ETU</h2>
              <p className="truncate text-xs text-muted">
                {stationById(from)?.name} → {stationById(to)?.name}
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-bold tabular-nums text-leaf-deep">
            0 DA · Pass ONOU
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {ETU_SLOTS.map((slot) => {
            const slotKey = `${from}__${to}__${slot.id}`;
            const extraCount = (etuBusReservations[slotKey] ?? []).length;
            const joined = (etuBusReservations[slotKey] ?? []).includes(activePersonaId);
            const occupied = Math.min(slot.cap, slot.baseSeats + extraCount);
            const remaining = Math.max(0, slot.cap - occupied);
            const fillPct = Math.round((occupied / slot.cap) * 100);
            const nearlyFull = remaining > 0 && remaining <= 5;
            const routeName = `${stationById(from)?.name ?? "Départ"} → ${stationById(to)?.name ?? "Arrivée"}`;
            const lineTitle = selected?.legs[0] ? `Bus ETU · Ligne ${selected.legs[0].lineCode}` : "Navette ETU Campus";

            return (
              <div key={slot.id} className="rounded-2xl bg-sand p-3.5">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="text-base font-bold tabular-nums text-ink">
                      {slot.time}
                      <span className="ml-1.5 text-xs font-medium text-muted">· {slot.label}</span>
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
                      <span
                        className={
                          remaining === 0
                            ? "font-bold text-alert"
                            : nearlyFull
                              ? "font-bold text-gold-deep"
                              : "font-semibold text-body"
                        }
                      >
                        {remaining > 0 ? `${remaining} place${remaining > 1 ? "s" : ""} libre${remaining > 1 ? "s" : ""}` : "Complet"}
                      </span>
                      <span className="text-muted">· {occupied}/{slot.cap}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!joined && remaining === 0}
                    onClick={() => reserveEtuBus(slotKey, lineTitle, slot.time, routeName)}
                    className={`w-btn shrink-0 px-3.5 py-2 text-xs ${
                      joined ? "bg-leaf-soft text-leaf-deep" : "w-btn-primary"
                    }`}
                  >
                    {joined ? (
                      <>
                        <QrCode className="h-3.5 w-3.5" /> Pass prêt
                      </>
                    ) : remaining === 0 ? (
                      "Complet"
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" /> Réservili
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-sand-deep">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      remaining === 0 ? "bg-alert" : nearlyFull ? "bg-sun" : "bg-brand"
                    }`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trip planner */}
      <section className="w-card p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-go-deep" />
          <h3 className="text-base font-bold text-ink">D’où à où ?</h3>
        </div>

        <div className="flex items-stretch gap-2">
          <div className="min-w-0 flex-1 space-y-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-muted">Départ</span>
              <select
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setSelectedId(null);
                }}
                className="w-full rounded-2xl border border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink"
              >
                {STATION_OPTIONS.map((s) => (
                  <option key={s.id} value={s.id} disabled={s.id === to}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-muted">Arrivée</span>
              <select
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setSelectedId(null);
                }}
                className="w-full rounded-2xl border border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink"
              >
                {STATION_OPTIONS.map((s) => (
                  <option key={s.id} value={s.id} disabled={s.id === from}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="button"
            onClick={swap}
            aria-label="Inverser départ et arrivée"
            className="grid h-11 w-11 shrink-0 place-items-center self-center rounded-2xl border border-line bg-white text-body hover:text-ink"
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Results */}
      {journeys.length === 0 ? (
        <div className="w-card p-5 text-sm text-muted">
          Pas de ligne directe ni de correspondance entre ces deux arrêts pour l’instant. Essaie un arrêt proche.
        </div>
      ) : (
        <section className="space-y-3">
          <h3 className="text-sm font-bold tabular-nums text-muted">
            {journeys.length} trajet{journeys.length > 1 ? "s" : ""} ·{" "}
            {stationById(from)?.name} → {stationById(to)?.name}
          </h3>
          <ul className="space-y-3">
            {journeys.map((j) => {
              const active = selected?.id === j.id;
              return (
                <li key={j.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(j.id)}
                    aria-pressed={active}
                    className={`w-card w-full p-4 text-left transition-colors ${active ? "ring-2 ring-go" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        {j.legs.map((leg, i) => (
                          <span key={i} className="flex items-center gap-1.5">
                            {i > 0 && <span className="text-muted">→</span>}
                            <span
                              className="grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-xs font-black text-white"
                              style={{ background: leg.color }}
                            >
                              {leg.lineCode}
                            </span>
                          </span>
                        ))}
                        <span className="ml-1 text-xs font-semibold text-muted">
                          {j.transfers === 0 ? "Direct" : `${j.transfers} correspondance`}
                        </span>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <div className="inline-flex items-center gap-1 text-base font-black text-ink">
                          <Clock className="h-4 w-4 text-go-deep" />
                          {j.totalMin}
                          <span className="text-xs font-semibold text-muted">min</span>
                        </div>
                        <div className="text-xs font-semibold text-muted">{j.fareDa} DA</div>
                      </div>
                    </div>

                    {active && (
                      <ol className="mt-4 space-y-3 border-t border-line pt-4">
                        {j.legs.map((leg, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span
                              className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-black text-white"
                              style={{ background: leg.color }}
                            >
                              {leg.lineCode}
                            </span>
                            <div className="min-w-0 text-sm">
                              <div className="font-bold text-ink">
                                {leg.fromName} → {leg.toName}
                              </div>
                              <div className="text-xs tabular-nums text-muted">
                                {leg.operator} · {leg.stops.length - 1} arrêt{leg.stops.length - 1 > 1 ? "s" : ""} · ~
                                {leg.rideMin} min · toutes les {leg.headwayMin} min
                              </div>
                            </div>
                          </li>
                        ))}
                        {j.transfers > 0 && (
                          <li className="flex items-center gap-2 text-xs text-muted">
                            <Repeat className="h-3.5 w-3.5" />
                            Correspondance à {j.legs[0].toName}
                          </li>
                        )}
                      </ol>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Map of the chosen trip (live buses on its lines) — at bottom */}
      <Suspense fallback={<div className="h-[300px] rounded-3xl bg-sand" aria-busy="true" />}>
        <BusMap buses={buses} journey={selected} heightClass="h-[300px] lg:h-[340px]" />
      </Suspense>

      {/* Fare + live reassurance */}
      <div className="w-card flex items-start gap-3 p-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-go-soft text-go-deep">
          <Wallet className="h-5 w-5" />
        </span>
        <p className="text-sm tabular-nums text-body">
          {selected ? (
            <>
              Ce trajet te coûte <strong>{selected.fareDa} DA</strong> en bus — bien moins qu’un taxi.
              {liveOnSelected > 0 && (
                <>
                  {" "}
                  <span className="inline-flex items-center gap-1 font-semibold text-go-deep">
                    <Bus className="inline h-4 w-4" />
                    {liveOnSelected} véhicule{liveOnSelected > 1 ? "s" : ""} en direct
                  </span>{" "}
                  sur ta ligne.
                </>
              )}
            </>
          ) : (
            <>Le bus et le tram sont le moyen le moins cher d’aller en cours : 25 à 40 DA le trajet.</>
          )}
        </p>
      </div>
    </div>
  );
}
