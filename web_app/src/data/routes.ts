// Route helpers for Wasl Go (carpooling and shared taxis). All distances and fares are estimates for the demo.

export const GO_ZONES = ["USTO-MB", "Belgaïd", "Bir El Djir", "Es-Sénia", "Centre-ville"] as const;
export type GoZone = (typeof GO_ZONES)[number];

/** Approximate centre of each zone (for the live map). */
export const ZONE_COORDS: Record<GoZone, { lat: number; lng: number }> = {
  "USTO-MB": { lat: 35.7068, lng: -0.5775 },
  "Belgaïd": { lat: 35.7185, lng: -0.5512 },
  "Bir El Djir": { lat: 35.7236, lng: -0.5337 },
  "Es-Sénia": { lat: 35.6516, lng: -0.6076 },
  "Centre-ville": { lat: 35.6969, lng: -0.6331 },
};

// Estimated road distance in km between zones (symmetric).
const KM: Record<string, number> = {
  "USTO-MB|Belgaïd": 9.5,
  "USTO-MB|Bir El Djir": 12,
  "USTO-MB|Es-Sénia": 14,
  "USTO-MB|Centre-ville": 11,
  "Belgaïd|Bir El Djir": 5,
  "Belgaïd|Es-Sénia": 19,
  "Belgaïd|Centre-ville": 13,
  "Bir El Djir|Es-Sénia": 21,
  "Bir El Djir|Centre-ville": 11,
  "Es-Sénia|Centre-ville": 9,
};

export function routeKm(a: string, b: string): number {
  return KM[`${a}|${b}`] ?? KM[`${b}|${a}`] ?? 8;
}

/** Estimated taxi or VTC fare for the whole car. It is the same for one passenger or four. */
export function taxiFareDa(km: number): number {
  return Math.round((100 + 52 * km) / 50) * 50;
}

export const FUEL_DA_PER_KM = 42;

/**
 * Fuel cost share per person on a carpool: the driver and the passengers split the fuel cost of the trip
 * (capped at 85 % of it, law 01-13), so nobody makes a profit.
 */
export function fuelSharePerPerson(km: number, passengerSeats: number): number {
  return Math.floor((km * FUEL_DA_PER_KM * 0.85) / (passengerSeats + 1));
}

/** What each member pays when `n` students share a taxi of `fareDa` (rounded up to 10 DA). */
export function taxiShareDa(fareDa: number, n: number): number {
  return Math.ceil(fareDa / Math.max(1, n) / 10) * 10;
}

/** Minutes since midnight for "HH:MM". */
export function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}
