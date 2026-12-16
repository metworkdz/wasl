import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { AlertTriangle, Layers, MapPin, Navigation } from "lucide-react";
import { useWaslStore } from "../store/useWaslStore";

interface OranMapProps {
  heightClass?: string;
  showRushTrigger?: boolean;
}

export function OranMap({ heightClass = "h-[280px]", showRushTrigger = false }: OranMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [schematicMode, setSchematicMode] = useState(false);
  const [rushing, setRushing] = useState(false);

  const corridorStops = useWaslStore((s) => s.corridorStops);
  const laCiteAlerts = useWaslStore((s) => s.laCiteAlerts);
  const viewMode = useWaslStore((s) => s.viewMode);
  const redirectBanner = useWaslStore((s) => s.redirectBanner);
  const selectedStopId = useWaslStore((s) => s.selectedStopId);
  const selectStop = useWaslStore((s) => s.selectStop);
  const simulateRushHour = useWaslStore((s) => s.simulateRushHour);

  useEffect(() => {
    if (schematicMode || !mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [35.7145, -0.556],
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 18,
      className: "wasl-map-tiles",
    });
    tiles.on("tileerror", () => setSchematicMode(true));
    tiles.addTo(map);

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, [schematicMode]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group || schematicMode) return;
    group.clearLayers();

    const backboneCoords: L.LatLngExpression[] = [
      [35.631, -0.618],
      [35.7091, -0.5832],
      [35.7058, -0.5798],
      [35.7204, -0.548],
      [35.7365, -0.531],
      [35.698, -0.451],
    ];
    L.polyline(backboneCoords, { color: "#00293b", weight: 2, opacity: 0.3, dashArray: "6 6" }).addTo(group);

    // Fit all 6 Oran corridor hubs cleanly inside viewport
    if (mapInstanceRef.current && corridorStops.length > 0) {
      const bounds = L.latLngBounds(corridorStops.map((s) => [s.lat, s.lng] as [number, number]));
      mapInstanceRef.current.fitBounds(bounds, { padding: [32, 54], maxZoom: 12 });
    }

    const SHORT_LABELS: Record<string, string> = {
      usto_gate_1: "USTO porte 1",
      tram_usto: "Tram USTO",
      belgaid_pole: "Belgaïd",
      bir_el_djir: "Bir El Djir",
      es_senia_zi: "Es-Sénia",
      hassi_ameur_zi: "Hassi Ameur",
    };

    const ANCHOR_OFFSETS: Record<string, [number, number]> = {
      usto_gate_1: [52, -6],
      tram_usto: [106, 20],
      bir_el_djir: [-6, 12],
    };

    // Clean Airbnb/Uber-style pill pins for key Oran stops (no overlapping circle pileups)
    corridorStops.forEach((stop) => {
      const dotColor =
        stop.status === "red" ? "#c2410c" : stop.status === "amber" ? "#e0a526" : "#10b981";
      const pillClass =
        stop.status === "red"
          ? "wasl-pin-pill is-red"
          : stop.id === selectedStopId
          ? "wasl-pin-pill is-selected"
          : "wasl-pin-pill";

      const shortName = SHORT_LABELS[stop.id] ?? stop.name;
      const anchor = ANCHOR_OFFSETS[stop.id] ?? [50, 13];
      const icon = L.divIcon({
        className: "wasl-pin-wrapper",
        html: `<div class="${pillClass}"><span style="width:7px;height:7px;border-radius:9999px;background:${dotColor};display:inline-block;"></span><span>${shortName}</span></div>`,
        iconSize: [104, 24],
        iconAnchor: anchor,
      });

      L.marker([stop.lat, stop.lng], { icon })
        .on("click", () => selectStop(stop.id))
        .addTo(group);

      if (stop.status === "red" && stop.redirectTo) {
        const dest = corridorStops.find((c) => c.id === stop.redirectTo);
        if (dest) {
          L.polyline(
            [
              [stop.lat, stop.lng],
              [dest.lat, dest.lng],
            ],
            { color: "#c2410c", weight: 3, dashArray: "7 5" }
          ).addTo(group);
        }
      }
    });

    // Verified Admin Alerts only shown in Admin View
    if (viewMode === "admin") {
      laCiteAlerts
        .filter((a) => a.status === "VERIFIED")
        .forEach((alert) => {
          const icon = L.divIcon({
            className: "wasl-pin-wrapper",
            html: `<div class="wasl-pin-pill is-red"><span>${alert.category}</span></div>`,
            iconSize: [140, 24],
            iconAnchor: [70, 12],
          });
          L.marker([alert.lat, alert.lng], { icon }).addTo(group);
        });
    }
  }, [schematicMode, corridorStops, laCiteAlerts, viewMode, selectedStopId, selectStop]);

  const handleRush = async () => {
    setRushing(true);
    await simulateRushHour("usto_gate_1");
    setRushing(false);
  };

  return (
    <section className="w-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-ink">Affluence aux arrêts</h2>
          <p className="text-sm text-muted">USTO, tram, Belgaïd, Es-Sénia et Hassi Ameur</p>
        </div>

        <div className="flex items-center gap-2">
          {showRushTrigger && (
            <button type="button" disabled={rushing} onClick={handleRush} className="w-btn w-btn-ghost">
              <AlertTriangle className="h-4 w-4 text-alert" />
              <span>{rushing ? "Simulation…" : "Simuler l’heure de pointe"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setSchematicMode((v) => !v)}
            className="w-btn w-btn-ghost"
            aria-label={schematicMode ? "Afficher la carte" : "Afficher la liste des arrêts"}
          >
            <Layers className="h-4 w-4 text-muted" />
            <span>{schematicMode ? "Carte" : "Liste"}</span>
          </button>
        </div>
      </div>

      {redirectBanner && (
        <div className="flex items-center gap-2 bg-alert-soft px-5 py-2.5 text-sm text-alert">
          <Navigation className="h-4 w-4 shrink-0" />
          <span>
            {redirectBanner.fromName} est plein à {Math.round(redirectBanner.saturation * 100)} %. Passe plutôt par{" "}
            <strong>{redirectBanner.toName}</strong>.
          </span>
        </div>
      )}

      <div className={`relative isolate z-0 w-full bg-sand ${heightClass}`}>
        {!schematicMode ? (
          <div ref={mapContainerRef} className="h-full w-full" />
        ) : (
          <div className="grid h-full auto-rows-fr grid-cols-2 gap-3 p-4 sm:grid-cols-3">
            {corridorStops.map((stop) => {
              const dot =
                stop.status === "red" ? "bg-alert" : stop.status === "amber" ? "bg-sun" : "bg-leaf";
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => selectStop(stop.id)}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-3 text-left transition-colors ${
                    stop.id === selectedStopId ? "border-ink" : "border-line hover:border-[#cfccc4]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <MapPin className="h-4 w-4 text-muted" />
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold tabular-nums text-body">
                      <span className={`h-2 w-2 rounded-full ${dot}`} />
                      {Math.round(stop.saturation * 100)} %
                    </span>
                  </div>
                  <div className="text-sm font-bold text-ink">{stop.name}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
