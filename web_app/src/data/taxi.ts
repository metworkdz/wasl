// Seed shared-taxi groups (demo data). Names and times are examples.
import type { TaxiGroup } from "../types/wasl";
import { routeKm, taxiFareDa } from "./routes";

function group(
  id: string,
  organizerId: string,
  organizerName: string,
  organizerGender: "F" | "M",
  originZone: string,
  destinationZone: string,
  departureTime: string,
  others: string[],
  bnatSafe = false,
): TaxiGroup {
  const km = routeKm(originZone, destinationZone);
  return {
    id,
    organizerId,
    organizerName,
    organizerGender,
    originZone,
    destinationZone,
    distanceKm: km,
    departureTime,
    seatsTotal: 4,
    members: [{ id: organizerId, name: organizerName }, ...others.map((n, i) => ({ id: `${id}-m${i}`, name: n }))],
    bnatSafe,
    fareDa: taxiFareDa(km),
    status: "open",
  };
}

export const TAXI_SEED: TaxiGroup[] = [
  group("tx-1", "karim_22", "Karim Z.", "M", "USTO-MB", "Belgaïd", "16:15", ["Yanis B."]),
  group("tx-2", "sara_04", "Sara M.", "F", "USTO-MB", "Belgaïd", "16:10", ["Lina H.", "Nour A."], true),
  group("tx-3", "meriem_b", "Meriem B.", "F", "USTO-MB", "Es-Sénia", "08:05", ["Hind K.", "Asma R.", "Dounia S."], true),
  group("tx-4", "adel_k", "Adel K.", "M", "Bir El Djir", "Centre-ville", "09:00", []),
  group("tx-5", "rachid_t", "Rachid T.", "M", "Belgaïd", "USTO-MB", "07:40", ["Walid M."]),
];
