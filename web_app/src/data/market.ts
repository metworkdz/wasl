// Marketplace: students sell used goods to other students, cheaper than new, paid in cash hand to hand
// on campus. Pictures live in public/photos/market (see data/photos.ts for the category fallback).
import type { MarketItem, MarketOffer } from "../types/wasl";

export const MARKET_CATEGORIES = [
  "Ordinateurs",
  "Téléphones",
  "Chaussures",
  "Vêtements",
  "Literie",
  "Électroménager",
  "Mobilier",
  "Livres et cours",
  "Mobilité",
  "Accessoires",
] as const;

export const MARKET_CONDITIONS: MarketItem["condition"][] = ["Neuf", "Très bon état", "Bon état", "À réparer"];

export const MARKET_ZONES = ["USTO-MB", "Belgaïd", "Bir El Djir", "Es-Sénia", "Centre-ville"];

const img = (key: string) => `/photos/market/${key}.jpg`;

function item(
  id: string,
  title: string,
  category: string,
  priceDa: number,
  condition: MarketItem["condition"],
  sellerName: string,
  zone: string,
  postedLabel: string,
  description: string,
  photoKeys: string[],
  ownerId?: string,
): MarketItem {
  return { id, title, category, priceDa, condition, sellerName, zone, postedLabel, description, photos: photoKeys.map(img), ownerId };
}

const PLUS_SELLER_IDS = new Set(["mk-3", "mk-12", "mk-15"]);

export const MARKET_SEED: MarketItem[] = [
  item("mk-1", "Baskets bordeaux, pointure 42", "Chaussures", 4500, "Bon état", "Sofiane", "Bir El Djir", "il y a 2 h", "Portées quelques mois, semelles propres. Je change de pointure.", ["sneakers"]),
  item("mk-2", "Couvre-lit et couverture, lit 2 places", "Literie", 2500, "Très bon état", "Lamia", "Belgaïd", "il y a 4 h", "Lavés et prêts pour l’hiver. Épais, idéal pour la résidence.", ["blanket"]),
  item("mk-3", "MacBook Air 13 pouces, 8 Go / 256 Go", "Ordinateurs", 65000, "Bon état", "Mehdi", "USTO-MB", "il y a 5 h", "Marche très bien, batterie environ 6 h. Chargeur d’origine, idéal pour la programmation.", ["laptop"]),
  item("mk-4", "iPhone X, 64 Go", "Téléphones", 38000, "Bon état", "Rania", "Es-Sénia", "hier", "Écran sans rayure, coque offerte. Débloqué tous opérateurs.", ["phone"]),
  item("mk-5", "Vélo de ville 26 pouces", "Mobilité", 15000, "Bon état", "Yanis", "USTO-MB", "hier", "Idéal pour aller du campus au tramway. Freins révisés.", ["bike"]),
  item("mk-6", "Mini-four électrique 25 L", "Électroménager", 6500, "Très bon état", "Hocine", "Bir El Djir", "il y a 2 j", "Je quitte la résidence. Fonctionne parfaitement, grille et plateau inclus.", ["microwave"]),
  item("mk-7", "Lampadaire gris pour chambre", "Mobilier", 1800, "Très bon état", "Ikram", "Belgaïd", "il y a 2 j", "Éclairage chaud, tête orientable. Parfait à côté d’un bureau.", ["lamp"]),
  item("mk-8", "Lot de 7 livres de management et d’entrepreneuriat", "Livres et cours", 2800, "Très bon état", "Rym", "USTO-MB", "il y a 2 j", "Sans annotations. Utile pour les cours de gestion et les projets de fin d’études.", ["books"]),
  item("mk-9", "Calculatrice de bureau blanche", "Accessoires", 1200, "Très bon état", "Meriem", "USTO-MB", "il y a 3 j", "Grandes touches, fonctionne sur piles. Pratique pour la comptabilité.", ["calculator"]),
  item("mk-10", "Sac à dos 30 L, compartiment ordinateur", "Accessoires", 1200, "Bon état", "Anis", "Es-Sénia", "il y a 3 j", "Solide, fermetures en bon état.", ["backpack"]),
  item("mk-11", "Bouilloire en inox", "Électroménager", 1000, "Bon état", "Imane", "Belgaïd", "il y a 3 j", "Solide, idéale pour le thé. Convient à une plaque de cuisson.", ["kettle"]),
  item("mk-12", "Veste en cuir noire, taille M", "Vêtements", 6000, "Bon état", "Walid", "Centre-ville", "il y a 4 j", "Coupe ajustée, doublure intacte, portée un hiver.", ["jacket"]),
  item("mk-13", "Casque Bluetooth sans fil", "Accessoires", 3500, "Bon état", "Karim", "USTO-MB", "il y a 4 j", "Bonne autonomie, micro intégré pour les cours en ligne.", ["headphones"]),
  item("mk-14", "Bureau blanc avec étagère", "Mobilier", 8000, "Bon état", "Amine", "Es-Sénia", "il y a 5 j", "Plateau large, étagère basse pour les classeurs. Démonté facilement.", ["desk"]),
  item("mk-15", "Réfrigérateur rétro turquoise", "Électroménager", 25000, "Très bon état", "Adel", "Bir El Djir", "il y a 5 j", "Silencieux, dégivrage facile. À récupérer sur place.", ["fridge"]),
  item("mk-16", "iMac 21 pouces", "Ordinateurs", 55000, "Bon état", "Sofiane", "Bir El Djir", "il y a 6 j", "Écran net, clavier et souris inclus. Parfait pour travailler à la maison.", ["monitor"]),
  item("mk-17", "Fiches de révision biologie L3", "Livres et cours", 1500, "Bon état", "Amira", "USTO-MB", "il y a 1 j", "Fiches claires, tous les chapitres du semestre 5.", ["textbook"], "amira"),
  item("mk-18", "Lot de manuels de biologie et d’anatomie", "Livres et cours", 4000, "Très bon état", "Amira", "USTO-MB", "il y a 4 j", "Six manuels en bon état, planches en couleur.", ["shelf"], "amira"),
].map((m) => (PLUS_SELLER_IDS.has(m.id) ? { ...m, plusSeller: true } : m));

/** Offers waiting for Amira in her seller shop (demo). */
export const OFFER_SEED: MarketOffer[] = [
  { id: "of-1", itemId: "mk-17", sellerId: "amira", buyerName: "Sofiane", amountDa: 1300, status: "new", at: Date.now() - 12 * 60_000 },
  { id: "of-2", itemId: "mk-17", sellerId: "amira", buyerName: "Lamia", amountDa: 1400, status: "new", at: Date.now() - 3 * 3_600_000 },
  { id: "of-3", itemId: "mk-18", sellerId: "amira", buyerName: "Yanis", amountDa: 3000, status: "new", at: Date.now() - 26 * 3_600_000 },
];
