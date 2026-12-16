// Host mode: the choices offered in the publish wizard, and the demo data for Amira's listing.
import type { HostListing, Persona, StayRequest, WaslStayHost } from "../types/wasl";

export const HOST_TYPES: Array<{ label: string; legal: string; hint: string }> = [
  { label: "Chambre en colocation", legal: "Colocation étudiante, déclarée", hint: "Une chambre dans un appartement partagé" },
  { label: "Studio ou appartement", legal: "Location meublée, déclarée", hint: "Un logement indépendant" },
  { label: "Chez l’habitant", legal: "Chez l’habitant, déclaré", hint: "Une chambre dans une famille" },
  { label: "Résidence universitaire", legal: "Résidence universitaire, accord requis", hint: "Accord écrit de la direction obligatoire" },
];

export const HOST_ZONES = ["USTO-MB", "Belgaïd", "Bir El Djir", "Es-Sénia", "Centre-ville"];

export const HOST_WALK: Array<{ label: string; minutes: number }> = [
  { label: "Moins de 5 min", minutes: 3 },
  { label: "5 à 10 min", minutes: 8 },
  { label: "10 à 20 min", minutes: 15 },
  { label: "Plus de 20 min", minutes: 25 },
];

export const HOST_BEDS = ["Lit simple", "Lit double", "Canapé-lit"];

/** Search tags a host can claim (ids from STAY_FEATURES). Bnat-Safe and "verified" are computed, not chosen. */
export const HOST_AMENITIES = ["wifi", "kitchen", "private", "quiet", "transport", "accessible"];

export const HOST_RULES = ["Non-fumeur", "Calme après 22 h", "Pas d’animaux", "Pas de visites"];

const ZONE_COORDS: Record<string, [number, number]> = {
  "USTO-MB": [35.7091, -0.581],
  Belgaïd: [35.7106, -0.5612],
  "Bir El Djir": [35.7195, -0.5575],
  "Es-Sénia": [35.6475, -0.6205],
  "Centre-ville": [35.6971, -0.6308],
};

/** "Amira Benali" -> "Amira B." (how hosts are named on stay cards). */
export const hostDisplayName = (full: string) => {
  const [first, ...rest] = full.trim().split(/\s+/);
  return rest.length ? `${first} ${rest[rest.length - 1][0].toUpperCase()}.` : first;
};

/** Turns a host listing into the stay shown in the guest feed. */
export function buildHostStay(listing: HostListing, host: Pick<Persona, "id" | "name" | "gender">, rating: { stars: number; reviews: number }): WaslStayHost {
  const type = HOST_TYPES.find((t) => t.label === listing.type) ?? HOST_TYPES[0];
  const [lat, lng] = ZONE_COORDS[listing.zone] ?? ZONE_COORDS["USTO-MB"];
  const bnat = host.gender === "F" && listing.audience === "women";
  const walk = HOST_WALK.find((w) => w.label === listing.walk)?.minutes ?? 8;
  const features = ["verified", ...listing.amenities, ...(bnat ? ["bnat"] : []), ...(rating.stars >= 4.8 && rating.reviews >= 5 ? ["toprated"] : [])];
  return {
    id: listing.stayId,
    title: listing.title.trim(),
    hostName: hostDisplayName(host.name),
    legalCategory: type.legal,
    pricePerNightDa: 0,
    hotelBaselineDa: 6000,
    bnatSafeVerified: bnat,
    walkMinutesToTram: walk,
    purposeTags: ["Examens", "Stage"],
    hostRating: rating.stars,
    hostReviews: rating.reviews,
    safetyChecklist: [
      "Pièce d’identité vérifiée",
      listing.rules.length ? `Règles de la maison : ${listing.rules.join(", ").toLowerCase()}` : "Règles de la maison partagées avant l’arrivée",
      type.label === "Résidence universitaire" ? "Accord écrit de la direction de la résidence requis" : "Contrat de séjour numérique, déclaration prête",
    ],
    lat,
    lng,
    features,
    description: listing.description.trim(),
    rooms: `${listing.beds.toLowerCase()} · jusqu’à ${listing.maxNights} nuits`,
    art: [["bed", "green"]],
    photos: listing.photos.length ? listing.photos : undefined,
    ownerId: host.id,
    paused: !listing.live,
  };
}

export const HOST_SEED: Record<string, HostListing> = {
  amira: {
    stayId: "stay-amira",
    type: "Chambre en colocation",
    zone: "USTO-MB",
    walk: "5 à 10 min",
    beds: "Lit simple",
    audience: "all",
    maxNights: 5,
    amenities: ["wifi", "quiet", "kitchen", "transport"],
    rules: ["Non-fumeur", "Calme après 22 h"],
    photos: [],
    title: "Ma chambre calme près du tramway",
    description: "Chambre individuelle avec bureau dans un appartement de deux étudiantes. Idéale pour réviser, thé et café à volonté.",
    live: true,
    blockedDays: [2, 3],
  },
};

export const HOST_SEED_RATING: Record<string, { stars: number; reviews: number }> = { amira: { stars: 4.9, reviews: 12 } };

export const STAY_REQUEST_SEED: StayRequest[] = [
  { id: "sr-1", stayId: "stay-amira", hostId: "amira", guestName: "Rania", nights: 3, startInDays: 5, purpose: "Examens à l’USTO", note: "Étudiante à Tlemcen, elle passe ses examens de janvier à l’USTO.", status: "pending", at: Date.now() - 40 * 60_000 },
  { id: "sr-2", stayId: "stay-amira", hostId: "amira", guestName: "Lina", nights: 2, startInDays: 9, purpose: "Entretien de stage", note: "Entretien d’embauche à Es-Sénia, a besoin d’un endroit calme la veille.", status: "pending", at: Date.now() - 5 * 3_600_000 },
];
