// Oran public-transport network for Wasl Trajets → mode "Bus & tram".
//
// Reverse-engineered from the TrakiBus Android app (com.trakibus.app 1.0.19):
// its bundled config centres the map on Oran (lat 35.641234, lng -0.634432) and
// listens to real-time buses for the city "oran". The REST + socket contract it
// uses is documented in session.md. We cannot hold TrakiBus's authenticated
// WebSocket from a browser demo, so the live positions here are SIMULATED by
// interpolating along each line's stop geometry — the same shape the real
// `/topic/bus/positions` frames carry ({ lat, lng, heading, speed, ... }).
//
// The lines/fares below are realistic Oran corridors that matter to students
// (USTO, université d'Es-Sénia, résidences de Belgaïd), authored for the demo —
// not a scrape of TrakiBus data.

export type BusOperator = "Tram" | "ETO" | "Privé";

export interface BusNetStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /** Student poles get a short tag shown on the map pill. */
  tag?: "campus" | "résidence" | "centre";
}

export interface BusLine {
  id: string;
  /** Short code shown in the badge: "T", "11", "O2"… */
  code: string;
  name: string;
  operator: BusOperator;
  color: string;
  /** Flat fare in DA (student reality: far below a ride share). */
  fareDa: number;
  /** Rough service window + headway, for the timetable panel. */
  firstDeparture: string;
  lastDeparture: string;
  headwayMin: number;
  /** Ordered stops (aller). The retour direction is the reverse. */
  stops: BusNetStop[];
  /** Human labels for the two directions. */
  headsignAller: string;
  headsignRetour: string;
}

// --- Oran landmark coordinates (approximate, internally consistent) ---------
const C = {
  centre: { lat: 35.6971, lng: -0.6309 }, // Place du 1er Novembre
  gare: { lat: 35.6929, lng: -0.624 }, // Gare d'Oran
  mdina: { lat: 35.6889, lng: -0.626 }, // M'dina Jdida
  chu: { lat: 35.696, lng: -0.618 }, // CHU Oran
  maraval: { lat: 35.69, lng: -0.609 }, // Maraval
  pointdujour: { lat: 35.68, lng: -0.615 }, // Point du Jour
  haisabah: { lat: 35.699, lng: -0.58 }, // Hai Sabah
  usto: { lat: 35.6487, lng: -0.5905 }, // Université USTO
  sidimaarouf: { lat: 35.66, lng: -0.57 }, // Sidi Maârouf
  essenia_u: { lat: 35.6447, lng: -0.6236 }, // Université d'Es-Sénia
  essenia_v: { lat: 35.648, lng: -0.631 }, // Es-Sénia ville
  aeroport: { lat: 35.6249, lng: -0.6213 }, // Aéroport Es-Sénia
  birdjir: { lat: 35.7158, lng: -0.5447 }, // Bir El Djir
  belgaid: { lat: 35.723, lng: -0.533 }, // Pôle universitaire Belgaïd
  dar: { lat: 35.71, lng: -0.558 }, // Dar El Beida
};

export const BUS_LINES: BusLine[] = [
  {
    id: "tram-t",
    code: "T",
    name: "Tramway d'Oran",
    operator: "Tram",
    color: "#2563eb",
    fareDa: 40,
    firstDeparture: "05:30",
    lastDeparture: "23:00",
    headwayMin: 8,
    headsignAller: "Es-Sénia",
    headsignRetour: "Sidi Maârouf",
    stops: [
      { id: "t-sidimaarouf", name: "Sidi Maârouf", ...C.sidimaarouf },
      { id: "t-usto", name: "USTO", ...C.usto, tag: "campus" },
      { id: "t-haisabah", name: "Hai Sabah", ...C.haisabah },
      { id: "t-chu", name: "CHU Oran", ...C.chu },
      { id: "t-centre", name: "Place du 1er Novembre", ...C.centre, tag: "centre" },
      { id: "t-mdina", name: "M'dina Jdida", ...C.mdina },
      { id: "t-esseniav", name: "Es-Sénia ville", ...C.essenia_v },
      { id: "t-esseniau", name: "Université d'Es-Sénia", ...C.essenia_u, tag: "campus" },
    ],
  },
  {
    id: "bus-11",
    code: "11",
    name: "USTO – Centre-ville",
    operator: "ETO",
    color: "#10b981",
    fareDa: 30,
    firstDeparture: "06:00",
    lastDeparture: "21:30",
    headwayMin: 12,
    headsignAller: "Centre-ville",
    headsignRetour: "USTO",
    stops: [
      { id: "b11-usto", name: "USTO (porte principale)", ...C.usto, tag: "campus" },
      { id: "b11-haisabah", name: "Hai Sabah", ...C.haisabah },
      { id: "b11-maraval", name: "Maraval", ...C.maraval },
      { id: "b11-chu", name: "CHU Oran", ...C.chu },
      { id: "b11-gare", name: "Gare d'Oran", ...C.gare },
      { id: "b11-centre", name: "Place du 1er Novembre", ...C.centre, tag: "centre" },
    ],
  },
  {
    id: "bus-23",
    code: "23",
    name: "Belgaïd – Centre-ville",
    operator: "ETO",
    color: "#ec9a29",
    fareDa: 30,
    firstDeparture: "05:45",
    lastDeparture: "22:00",
    headwayMin: 15,
    headsignAller: "Centre-ville",
    headsignRetour: "Belgaïd",
    stops: [
      { id: "b23-belgaid", name: "Pôle universitaire Belgaïd", ...C.belgaid, tag: "résidence" },
      { id: "b23-birdjir", name: "Bir El Djir", ...C.birdjir },
      { id: "b23-dar", name: "Dar El Beida", ...C.dar },
      { id: "b23-haisabah", name: "Hai Sabah", ...C.haisabah },
      { id: "b23-chu", name: "CHU Oran", ...C.chu },
      { id: "b23-centre", name: "Place du 1er Novembre", ...C.centre, tag: "centre" },
    ],
  },
  {
    id: "bus-31",
    code: "31",
    name: "Es-Sénia – Centre-ville",
    operator: "ETO",
    color: "#8b5cf6",
    fareDa: 30,
    firstDeparture: "06:00",
    lastDeparture: "21:00",
    headwayMin: 18,
    headsignAller: "Centre-ville",
    headsignRetour: "Aéroport",
    stops: [
      { id: "b31-aeroport", name: "Aéroport Es-Sénia", ...C.aeroport },
      { id: "b31-esseniau", name: "Université d'Es-Sénia", ...C.essenia_u, tag: "campus" },
      { id: "b31-esseniav", name: "Es-Sénia ville", ...C.essenia_v },
      { id: "b31-pointdujour", name: "Point du Jour", ...C.pointdujour },
      { id: "b31-gare", name: "Gare d'Oran", ...C.gare },
      { id: "b31-centre", name: "Place du 1er Novembre", ...C.centre, tag: "centre" },
    ],
  },
  {
    id: "bus-o2",
    code: "O2",
    name: "M'dina Jdida – Belgaïd",
    operator: "Privé",
    color: "#0ea5e9",
    fareDa: 25,
    firstDeparture: "06:15",
    lastDeparture: "20:30",
    headwayMin: 20,
    headsignAller: "Belgaïd",
    headsignRetour: "M'dina Jdida",
    stops: [
      { id: "o2-mdina", name: "M'dina Jdida", ...C.mdina },
      { id: "o2-centre", name: "Place du 1er Novembre", ...C.centre, tag: "centre" },
      { id: "o2-usto", name: "USTO", ...C.usto, tag: "campus" },
      { id: "o2-dar", name: "Dar El Beida", ...C.dar },
      { id: "o2-belgaid", name: "Pôle universitaire Belgaïd", ...C.belgaid, tag: "résidence" },
    ],
  },
  {
    id: "bus-14",
    code: "14",
    name: "USTO – Université d'Es-Sénia",
    operator: "ETO",
    color: "#e11d48",
    fareDa: 30,
    firstDeparture: "06:30",
    lastDeparture: "20:00",
    headwayMin: 20,
    headsignAller: "Es-Sénia (université)",
    headsignRetour: "USTO",
    stops: [
      { id: "b14-usto", name: "USTO", ...C.usto, tag: "campus" },
      { id: "b14-haisabah", name: "Hai Sabah", ...C.haisabah },
      { id: "b14-pointdujour", name: "Point du Jour", ...C.pointdujour },
      { id: "b14-esseniav", name: "Es-Sénia ville", ...C.essenia_v },
      { id: "b14-esseniau", name: "Université d'Es-Sénia", ...C.essenia_u, tag: "campus" },
    ],
  },
  {
    id: "bus-27",
    code: "27",
    name: "Centre-ville – Bir El Djir",
    operator: "ETO",
    color: "#0d9488",
    fareDa: 30,
    firstDeparture: "06:00",
    lastDeparture: "21:00",
    headwayMin: 15,
    headsignAller: "Bir El Djir",
    headsignRetour: "Centre-ville",
    stops: [
      { id: "b27-centre", name: "Place du 1er Novembre", ...C.centre, tag: "centre" },
      { id: "b27-chu", name: "CHU Oran", ...C.chu },
      { id: "b27-haisabah", name: "Hai Sabah", ...C.haisabah },
      { id: "b27-dar", name: "Dar El Beida", ...C.dar },
      { id: "b27-birdjir", name: "Bir El Djir", ...C.birdjir },
    ],
  },
];

// Map centre taken from TrakiBus's own app_config.json.
export const ORAN_MAP = { lat: 35.641234, lng: -0.634432, zoom: 11.6 };

// --- geometry ---------------------------------------------------------------
export function haversineM(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Cumulative segment lengths of a line's stop polyline (metres). */
export function lineSegments(stops: BusNetStop[]) {
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    const d = haversineM(stops[i], stops[i + 1]);
    segs.push(d);
    total += d;
  }
  return { segs, total };
}

export interface LivePoint {
  lat: number;
  lng: number;
  heading: number; // degrees, 0 = north
  /** Index of the stop the bus is heading toward (in travel order). */
  nextStopIndex: number;
  /** Metres still to cover before reaching that stop. */
  metresToNext: number;
}

/**
 * Position along the polyline at fraction t ∈ [0,1] of the TOTAL length,
 * travelling in `stops` order. Mirrors the {lat,lng,heading} a real bus frame
 * would carry.
 */
export function pointAlong(stops: BusNetStop[], t: number): LivePoint {
  const { segs, total } = lineSegments(stops);
  const target = Math.max(0, Math.min(1, t)) * total;
  let acc = 0;
  for (let i = 0; i < segs.length; i++) {
    if (acc + segs[i] >= target || i === segs.length - 1) {
      const into = segs[i] === 0 ? 0 : (target - acc) / segs[i];
      const a = stops[i];
      const b = stops[i + 1];
      const lat = a.lat + (b.lat - a.lat) * into;
      const lng = a.lng + (b.lng - a.lng) * into;
      const heading = (Math.atan2(b.lng - a.lng, b.lat - a.lat) * 180) / Math.PI;
      return {
        lat,
        lng,
        heading: (heading + 360) % 360,
        nextStopIndex: i + 1,
        metresToNext: segs[i] * (1 - into),
      };
    }
    acc += segs[i];
  }
  const last = stops[stops.length - 1];
  return { lat: last.lat, lng: last.lng, heading: 0, nextStopIndex: stops.length - 1, metresToNext: 0 };
}

export interface LiveBus {
  id: string;
  lineId: string;
  /** "aller" follows stops as listed; "retour" follows them reversed. */
  dir: "aller" | "retour";
  plate: string;
  /** 0..1 along the direction's polyline. */
  t: number;
  /** metres/second along the line (demo speed). */
  speed: number;
  occupancy: "low" | "mid" | "high";
}

const PLATES = ["08422-114-31", "41039-109-31", "22810-118-31", "90271-112-31", "15640-121-31", "33927-116-31"];

/** Seed 1–2 buses per line, spread along the route in both directions. */
export function seedLiveBuses(): LiveBus[] {
  const buses: LiveBus[] = [];
  let p = 0;
  BUS_LINES.forEach((line, li) => {
    const count = line.operator === "Tram" ? 3 : 2;
    for (let i = 0; i < count; i++) {
      buses.push({
        id: `${line.id}-v${i + 1}`,
        lineId: line.id,
        dir: i % 2 === 0 ? "aller" : "retour",
        plate: PLATES[p % PLATES.length],
        t: ((i + 1) / (count + 1) + li * 0.17) % 1,
        speed: line.operator === "Tram" ? 9 : 7, // m/s ≈ 25–32 km/h
        occupancy: (["low", "mid", "high"] as const)[(li + i) % 3],
      });
    }
    p += count;
  });
  return buses;
}

export function stopsForDir(line: BusLine, dir: "aller" | "retour") {
  return dir === "aller" ? line.stops : [...line.stops].reverse();
}

/** Minutes until a bus travelling at `speed` reaches the stop at index `idx`. */
export function etaMinutes(line: BusLine, bus: LiveBus): { stopIndex: number; min: number } {
  const stops = stopsForDir(line, bus.dir);
  const live = pointAlong(stops, bus.dir === "aller" ? bus.t : bus.t);
  const seconds = bus.speed > 0 ? live.metresToNext / bus.speed : 0;
  return { stopIndex: live.nextStopIndex, min: Math.max(1, Math.round(seconds / 60)) };
}

export interface NearbyStopEta {
  lineId: string;
  lineCode: string;
  color: string;
  stopId: string;
  stopName: string;
  distanceM: number;
  headsign: string;
  etaMin: number;
  fareDa: number;
}

/**
 * Nearest stops to a position with the next-bus ETA on each — mirrors
 * TrakiBus `/stops/nearby/grouped-by-bus` + the `/topic/eta/` stream.
 */
export function nearbyStopEtas(
  origin: { lat: number; lng: number },
  buses: LiveBus[],
  limit = 6,
): NearbyStopEta[] {
  const rows: NearbyStopEta[] = [];
  BUS_LINES.forEach((line) => {
    line.stops.forEach((stop) => {
      const distanceM = haversineM(origin, stop);
      if (distanceM > 2500) return;
      // best (soonest) bus of this line that still reaches this stop
      let best: { etaMin: number; headsign: string } | null = null;
      buses
        .filter((b) => b.lineId === line.id)
        .forEach((b) => {
          const dirStops = stopsForDir(line, b.dir);
          const idx = dirStops.findIndex((s) => s.id === stop.id);
          if (idx < 0) return;
          const live = pointAlong(dirStops, b.t);
          if (live.nextStopIndex > idx) return; // already passed
          // distance from bus to this stop along the line
          const { segs } = lineSegments(dirStops);
          let metres = live.metresToNext;
          for (let k = live.nextStopIndex; k < idx; k++) metres += segs[k];
          const etaMin = Math.max(1, Math.round(metres / b.speed / 60));
          const headsign = b.dir === "aller" ? line.headsignAller : line.headsignRetour;
          if (!best || etaMin < best.etaMin) best = { etaMin, headsign };
        });
      if (!best) return;
      const chosen: { etaMin: number; headsign: string } = best;
      rows.push({
        lineId: line.id,
        lineCode: line.code,
        color: line.color,
        stopId: stop.id,
        stopName: stop.name,
        distanceM: Math.round(distanceM),
        headsign: chosen.headsign,
        etaMin: chosen.etaMin,
        fareDa: line.fareDa,
      });
    });
  });
  return rows.sort((a, b) => a.distanceM - b.distanceM || a.etaMin - b.etaMin).slice(0, limit);
}

// --- Stations + A→B journey planner -----------------------------------------
// Several lines stop at the same physical place under slightly different stop
// ids (USTO, CHU Oran, Hai Sabah…). We cluster stops within ~200 m into a
// "station" so the planner can let a rider board any line there and transfer.

export interface StationMember {
  lineId: string;
  stopId: string;
  index: number; // position in the line's `stops` (aller order)
}

export interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  tag?: BusNetStop["tag"];
  members: StationMember[];
}

function buildStations(): Station[] {
  const stations: Station[] = [];
  BUS_LINES.forEach((line) => {
    line.stops.forEach((stop, index) => {
      const hit = stations.find((st) => haversineM(st, stop) < 200);
      if (hit) {
        hit.members.push({ lineId: line.id, stopId: stop.id, index });
        if (stop.tag && !hit.tag) hit.tag = stop.tag;
        // keep the shortest display name (e.g. "USTO" over "USTO (porte principale)")
        if (stop.name.length < hit.name.length) hit.name = stop.name;
      } else {
        stations.push({
          id: `stn-${stations.length}`,
          name: stop.name,
          lat: stop.lat,
          lng: stop.lng,
          tag: stop.tag,
          members: [{ lineId: line.id, stopId: stop.id, index }],
        });
      }
    });
  });
  return stations;
}

export const STATIONS: Station[] = buildStations();

/** Station options for the Départ / Arrivée selects, sorted by name. */
export const STATION_OPTIONS = STATIONS.map((s) => ({ id: s.id, name: s.name, tag: s.tag })).sort(
  (a, b) => a.name.localeCompare(b.name, "fr"),
);

export function stationById(id: string): Station | undefined {
  return STATIONS.find((s) => s.id === id);
}

function lineById(id: string): BusLine | undefined {
  return BUS_LINES.find((l) => l.id === id);
}

/** Minutes to ride a line between two of its stop indices (either direction). */
function rideMinutes(line: BusLine, idxA: number, idxB: number): number {
  const lo = Math.min(idxA, idxB);
  const hi = Math.max(idxA, idxB);
  let metres = 0;
  for (let i = lo; i < hi; i++) metres += haversineM(line.stops[i], line.stops[i + 1]);
  const speed = line.operator === "Tram" ? 9 : 7; // m/s
  return metres / speed / 60;
}

function segmentStops(line: BusLine, idxA: number, idxB: number): BusNetStop[] {
  const lo = Math.min(idxA, idxB);
  const hi = Math.max(idxA, idxB);
  const slice = line.stops.slice(lo, hi + 1);
  return idxA <= idxB ? slice : slice.reverse();
}

export interface JourneyLeg {
  lineId: string;
  lineCode: string;
  color: string;
  operator: BusOperator;
  fromName: string;
  toName: string;
  headsign: string;
  stops: BusNetStop[];
  rideMin: number;
  fareDa: number;
  headwayMin: number;
}

export interface Journey {
  id: string;
  legs: JourneyLeg[];
  transfers: number;
  totalMin: number;
  fareDa: number;
}

const TRANSFER_PENALTY_MIN = 4;

function buildLeg(line: BusLine, idxFrom: number, idxTo: number): JourneyLeg {
  const stops = segmentStops(line, idxFrom, idxTo);
  const headsign = idxFrom <= idxTo ? line.headsignAller : line.headsignRetour;
  return {
    lineId: line.id,
    lineCode: line.code,
    color: line.color,
    operator: line.operator,
    fromName: line.stops[idxFrom].name,
    toName: line.stops[idxTo].name,
    headsign,
    stops,
    rideMin: Math.max(1, Math.round(rideMinutes(line, idxFrom, idxTo) + line.headwayMin / 2)),
    fareDa: line.fareDa,
    headwayMin: line.headwayMin,
  };
}

/**
 * Plan trips from one station to another: direct lines first, then single
 * transfers. Mirrors what TrakiBus's `/transport/options/from-position-toPosition`
 * returns, computed locally on the Oran network.
 */
export function planJourneys(fromStationId: string, toStationId: string): Journey[] {
  const from = stationById(fromStationId);
  const to = stationById(toStationId);
  if (!from || !to || from.id === to.id) return [];

  const journeys: Journey[] = [];
  const seen = new Set<string>();

  // 1) Direct: a single line serves both stations.
  from.members.forEach((fm) => {
    const tm = to.members.find((m) => m.lineId === fm.lineId);
    if (!tm) return;
    const line = lineById(fm.lineId);
    if (!line || fm.index === tm.index) return;
    const leg = buildLeg(line, fm.index, tm.index);
    const key = `D:${line.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    journeys.push({ id: key, legs: [leg], transfers: 0, totalMin: leg.rideMin, fareDa: leg.fareDa });
  });

  // 2) One transfer: line A from origin to a shared station X, line B from X to dest.
  from.members.forEach((fm) => {
    const lineA = lineById(fm.lineId);
    if (!lineA) return;
    to.members.forEach((tm) => {
      if (tm.lineId === fm.lineId) return; // that's a direct trip
      const lineB = lineById(tm.lineId);
      if (!lineB) return;
      // transfer stations served by both A and B
      STATIONS.forEach((x) => {
        if (x.id === from.id || x.id === to.id) return;
        const xa = x.members.find((m) => m.lineId === lineA.id);
        const xb = x.members.find((m) => m.lineId === lineB.id);
        if (!xa || !xb) return;
        if (xa.index === fm.index || xb.index === tm.index) return;
        const key = `T:${lineA.id}>${x.id}>${lineB.id}`;
        if (seen.has(key)) return;
        const legA = buildLeg(lineA, fm.index, xa.index);
        const legB = buildLeg(lineB, xb.index, tm.index);
        seen.add(key);
        journeys.push({
          id: key,
          legs: [legA, legB],
          transfers: 1,
          totalMin: legA.rideMin + legB.rideMin + TRANSFER_PENALTY_MIN,
          fareDa: legA.fareDa + legB.fareDa,
        });
      });
    });
  });

  return journeys
    .sort((a, b) => a.transfers - b.transfers || a.totalMin - b.totalMin)
    .slice(0, 5);
}
