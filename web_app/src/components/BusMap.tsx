import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Layers } from "lucide-react";
import {
  BUS_LINES,
  ORAN_MAP,
  pointAlong,
  stopsForDir,
  type Journey,
  type LiveBus,
} from "../data/busNetwork";

interface BusMapProps {
  buses: LiveBus[];
  /** When set, the map shows only this trip's legs and fits to them. */
  journey: Journey | null;
  heightClass?: string;
}

export function BusMap({ buses, journey, heightClass = "h-[300px]" }: BusMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const busLayerRef = useRef<L.LayerGroup | null>(null);
  const [schematic, setSchematic] = useState(false);

  const journeyLineIds = journey ? journey.legs.map((l) => l.lineId) : null;

  useEffect(() => {
    if (schematic || !containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [ORAN_MAP.lat, ORAN_MAP.lng],
      zoom: ORAN_MAP.zoom,
      zoomControl: true,
      scrollWheelZoom: false,
    });
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 18,
      className: "wasl-map-tiles",
    });
    tiles.on("tileerror", () => setSchematic(true));
    tiles.addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    busLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      routeLayerRef.current = null;
      busLayerRef.current = null;
    };
  }, [schematic]);

  // routes + endpoints
  useEffect(() => {
    const group = routeLayerRef.current;
    const map = mapRef.current;
    if (!group || !map || schematic) return;
    group.clearLayers();

    if (journey) {
      journey.legs.forEach((leg) => {
        L.polyline(
          leg.stops.map((s) => [s.lat, s.lng] as [number, number]),
          { color: leg.color, weight: 6, opacity: 1, lineCap: "round", lineJoin: "round" },
        ).addTo(group);
        // transfer dot between legs
        if (leg !== journey.legs[journey.legs.length - 1]) {
          const end = leg.stops[leg.stops.length - 1];
          L.marker([end.lat, end.lng], {
            icon: L.divIcon({
              className: "wasl-pin-wrapper",
              html: `<div style="width:12px;height:12px;border-radius:9999px;background:#fff;border:3px solid #00293b;"></div>`,
              iconSize: [12, 12],
              iconAnchor: [6, 6],
            }),
            zIndexOffset: 450,
          }).addTo(group);
        }
      });
      const first = journey.legs[0].stops[0];
      const last = journey.legs[journey.legs.length - 1].stops.at(-1)!;
      const endMarker = (lat: number, lng: number, label: string, bg: string) =>
        L.marker([lat, lng], {
          icon: L.divIcon({
            className: "wasl-pin-wrapper",
            html: `<div class="wasl-pin-pill is-selected" style="background:${bg};border-color:${bg};"><span>${label}</span></div>`,
            iconSize: [80, 24],
            iconAnchor: [10, 12],
          }),
          zIndexOffset: 600,
        }).addTo(group);
      endMarker(first.lat, first.lng, "Départ", "#10b981");
      endMarker(last.lat, last.lng, "Arrivée", "#00293b");

      const pts = journey.legs.flatMap((l) => l.stops.map((s) => [s.lat, s.lng] as [number, number]));
      map.fitBounds(L.latLngBounds(pts), { padding: [44, 48], maxZoom: 14 });
    } else {
      // overview: every line faint
      BUS_LINES.forEach((line) => {
        L.polyline(
          line.stops.map((s) => [s.lat, s.lng] as [number, number]),
          { color: line.color, weight: 3, opacity: 0.5, lineCap: "round", lineJoin: "round" },
        ).addTo(group);
      });
      map.setView([ORAN_MAP.lat, ORAN_MAP.lng], ORAN_MAP.zoom);
    }
  }, [journey, schematic]);

  // live buses
  useEffect(() => {
    const group = busLayerRef.current;
    if (!group || schematic) return;
    group.clearLayers();
    const shown = journeyLineIds ? buses.filter((b) => journeyLineIds.includes(b.lineId)) : buses;
    shown.forEach((bus) => {
      const line = BUS_LINES.find((l) => l.id === bus.lineId);
      if (!line) return;
      const p = pointAlong(stopsForDir(line, bus.dir), bus.t);
      const icon = L.divIcon({
        className: "wasl-bus-wrapper",
        html: `<div class="wasl-bus-dot" style="background:${line.color};"><span>${line.code}</span></div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });
      L.marker([p.lat, p.lng], { icon, zIndexOffset: 400 }).addTo(group);
    });
  }, [buses, schematic, journeyLineIds]);

  return (
    <section className="w-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-ink">
            {journey ? "Ton trajet sur la carte" : "Bus en direct · Oran"}
          </h2>
          <p className="text-sm text-muted">
            {journey
              ? journey.legs.map((l) => l.lineCode).join(" → ")
              : "Toutes les lignes · positions en direct"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSchematic((v) => !v)}
          className="w-btn w-btn-ghost"
          aria-label={schematic ? "Afficher la carte" : "Afficher la liste des lignes"}
        >
          <Layers className="h-4 w-4 text-muted" />
          <span>{schematic ? "Carte" : "Lignes"}</span>
        </button>
      </div>

      <div className={`relative isolate z-0 w-full bg-sand ${heightClass}`}>
        {!schematic ? (
          <div ref={containerRef} className="h-full w-full" />
        ) : (
          <div className="grid h-full auto-rows-min grid-cols-1 gap-2 overflow-auto p-4 sm:grid-cols-2">
            {BUS_LINES.map((line) => (
              <div key={line.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-black text-white"
                  style={{ background: line.color }}
                >
                  {line.code}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-ink">{line.name}</span>
                  <span className="block text-xs text-muted">{line.fareDa} DA</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
