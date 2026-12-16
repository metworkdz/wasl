// Where the demo pictures live. Every picture is a local file in public/photos, so the demo works
// with Wi-Fi off; components fall back to the flat illustrations when a file is missing.
import type { WaslStayHost } from "../types/wasl";

const pad = (n: number) => String(n).padStart(2, "0");

/** Eleven photos of student rooms in Algeria (dorms, shared flats, studios, student shared flats). */
export const STAY_POOL_SIZE = 11;
const stayShot = (i: number) => `/photos/stays/r${pad((((i % STAY_POOL_SIZE) + STAY_POOL_SIZE) % STAY_POOL_SIZE) + 1)}.jpg`;

// Pool order: r01 student room, r02 balcony room, r03 desk by the window, r04 alumni annex, r05 women’s dorm,
// r06 dorm room, r07 Es-Sénia studio, r08 Belgaïd residence, r09 shared room, r10 evening lamp, r11 three-bed dorm. New file names (r..) so the one-year browser cache never serves the old photos.
const SEED_STAY_SHOTS: Record<string, number[]> = {
  "stay-301": [1, 2, 3], // Chambre en colocation étudiante
  "stay-302": [4, 5, 6], // Chambre solidaire d’ancienne
  "stay-303": [7, 8, 9], // Studio indépendant
  "stay-304": [10, 3, 7], // Chambre calme pour réviser
  "stay-amira": [9, 2, 10], // Ma chambre calme près du tramway
};
const shotFile = (n: number) => `/photos/stays/r${pad(n)}.jpg`;

/** Three pictures per stay, stable for a given stay id. */
export function stayPhotos(stay: Pick<WaslStayHost, "id"> & { photos?: string[] }): string[] {
  if (stay.photos?.length) return stay.photos;
  const seed = SEED_STAY_SHOTS[stay.id];
  if (seed) return seed.map(shotFile);
  const n = Number(stay.id.replace(/\D/g, "")) * 3;
  return [stayShot(n), stayShot(n + 1), stayShot(n + 2)];
}

/** One picture per basket (bakery, pastry, Resto U). */
export const BOX_PHOTOS: Record<string, string> = {
  "box-201": "/photos/food/bread.jpg",
  "box-202": "/photos/food/plate.jpg",
  "box-203": "/photos/food/croissant.jpg",
  "box-204": "/photos/food/pastry.jpg",
};

/** Flat illustration used when a Marketplace picture is missing, by category. */
export const MARKET_FALLBACK: Record<string, [string, string]> = {
  Ordinateurs: ["laptop", "blue"],
  Téléphones: ["laptop", "lavender"],
  Chaussures: ["basket", "peach"],
  Vêtements: ["basket", "yellow"],
  Literie: ["bed", "green"],
  Électroménager: ["coffee", "mint"],
  Mobilier: ["desk", "lavender"],
  "Livres et cours": ["books", "yellow"],
  Mobilité: ["car", "mint"],
  Accessoires: ["briefcase", "blue"],
};
