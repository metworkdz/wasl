// Where the demo pictures live. Every picture is a local file in public/photos, so the demo works
// with Wi-Fi off; components fall back to the flat illustrations when a file is missing.
import type { WaslStayHost } from "../types/wasl";

const pad = (n: number) => String(n).padStart(2, "0");

/** Interiors used for stays: bedrooms, studio, living room, desk room, building. */
export const STAY_POOL_SIZE = 10;
const stayShot = (i: number) => `/photos/stays/s${pad((((i % STAY_POOL_SIZE) + STAY_POOL_SIZE) % STAY_POOL_SIZE) + 1)}.jpg`;

const SEED_STAY_START: Record<string, number> = {
  "stay-301": 0,
  "stay-302": 3,
  "stay-303": 6,
  "stay-304": 8,
  "stay-amira": 4,
};

/** Three pictures per stay, stable for a given stay id. */
export function stayPhotos(stay: Pick<WaslStayHost, "id"> & { photos?: string[] }): string[] {
  if (stay.photos?.length) return stay.photos;
  const seedStart = SEED_STAY_START[stay.id];
  const n = seedStart ?? Number(stay.id.replace(/\D/g, "")) * 3;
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
