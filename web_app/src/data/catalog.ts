// Static catalogue data that is easy to extend: stay search tags, the endless stay feed,
// Marketplace packs, Wasl Plus partners and sponsor slides.
import type { MarketPack, TabKey, WaslStayHost } from "../types/wasl";

// ---------- Stays ----------

/** Universal search tags for stays (no place names: Wasl works in any city). */
export const STAY_FEATURES: Array<{ id: string; label: string }> = [
  { id: "bnat", label: "Bnat-Safe" },
  { id: "verified", label: "Hôte vérifié" },
  { id: "private", label: "Chambre privée" },
  { id: "transport", label: "Près des transports" },
  { id: "quiet", label: "Calme pour réviser" },
  { id: "wifi", label: "Wi-Fi" },
  { id: "kitchen", label: "Cuisine" },
  { id: "accessible", label: "Accessible" },
  { id: "toprated", label: "Très bien noté" },
];

const TEMPLATES: Array<{ title: string; description: string; rooms: string; art: Array<[string, string]>; features: string[] }> = [
  {
    title: "Chambre privée en colocation",
    description: "Une chambre au calme chez des étudiants vérifiés, cuisine partagée.",
    rooms: "1 lit · salle de bain partagée",
    art: [["bed", "green"], ["sofa", "peach"], ["building", "blue"]],
    features: ["private", "kitchen", "wifi"],
  },
  {
    title: "Studio indépendant",
    description: "Entrée séparée, coin cuisine, idéal pour un stage.",
    rooms: "1 lit · salle de bain privée",
    art: [["sofa", "yellow"], ["desk", "mint"], ["bed", "blue"]],
    features: ["private", "kitchen", "wifi"],
  },
  {
    title: "Chambre calme pour réviser",
    description: "Bureau, bonne lumière et silence après 22 h.",
    rooms: "1 lit · bureau · salle de bain partagée",
    art: [["desk", "lavender"], ["books", "yellow"], ["bed", "mint"]],
    features: ["quiet", "wifi", "private"],
  },
  {
    title: "Chambre chez une ancienne étudiante",
    description: "Une hôte qui connaît les examens et t’accueille comme une grande sœur.",
    rooms: "1 lit · salle de bain partagée",
    art: [["bed", "peach"], ["coffee", "mint"], ["sofa", "green"]],
    features: ["verified", "quiet"],
  },
  {
    title: "Chambre en appartement partagé",
    description: "Colocation tranquille avec deux étudiantes ou étudiants vérifiés.",
    rooms: "1 lit · cuisine partagée",
    art: [["building", "blue"], ["plate", "yellow"], ["bed", "lavender"]],
    features: ["kitchen", "wifi", "transport"],
  },
  {
    title: "Chambre de plain-pied",
    description: "Sans escalier, porte large, salle d’eau adaptée.",
    rooms: "1 lit · salle de bain adaptée",
    art: [["bed", "mint"], ["sofa", "blue"], ["building", "green"]],
    features: ["accessible", "private", "transport"],
  },
];

const HOSTS_F = ["Khadija", "Nadia", "Samira", "Fatima Z.", "Amel", "Leila", "Houria", "Souad", "Nawel", "Karima"];
const HOSTS_M = ["Mohamed", "Rachid", "Kamel", "Yahia", "Omar", "Djamel"];

const CHECKLIST = [
  "Pièce d’identité de l’hôte vérifiée",
  "Verrou sur la porte de la chambre",
  "Chemin éclairé jusqu’aux transports",
  "Contrat de séjour numérique signé par les deux",
];

/** Deterministic generated stays so the feed can keep scrolling (index 0, 1, 2…). */
export function generateStays(from: number, count: number): WaslStayHost[] {
  return Array.from({ length: count }, (_, k) => {
    const n = from + k;
    const t = TEMPLATES[n % TEMPLATES.length];
    const female = n % 3 !== 2;
    const host = female ? HOSTS_F[n % HOSTS_F.length] : HOSTS_M[n % HOSTS_M.length];
    const rating = Math.round((4.5 + ((n * 37) % 50) / 100) * 100) / 100;
    const walk = 2 + ((n * 7) % 11);
    const features = new Set(t.features);
    features.add("verified");
    if (female && n % 2 === 0) features.add("bnat");
    if (walk <= 6) features.add("transport");
    if (rating >= 4.8) features.add("toprated");
    return {
      id: `stay-g${n}`,
      title: t.title,
      hostName: host,
      legalCategory: "Chez l’habitant, déclaré",
      pricePerNightDa: 0,
      hotelBaselineDa: 0,
      bnatSafeVerified: features.has("bnat"),
      walkMinutesToTram: walk,
      purposeTags: [],
      hostRating: rating,
      hostReviews: 3 + ((n * 13) % 60),
      safetyChecklist: CHECKLIST,
      lat: 35.7 + ((n * 17) % 40) / 1000,
      lng: -0.6 + ((n * 23) % 70) / 1000,
      features: [...features],
      description: t.description,
      rooms: t.rooms,
      art: t.art.map(([scene, tone], i) => [scene, i === 0 ? t.art[(n + 1) % 3][1] : tone] as [string, string]),
    };
  });
}

// ---------- Marketplace packs ----------

export const PACKS: MarketPack[] = [
  {
    id: "pack-exam",
    title: "Pack Examens",
    subtitle: "Tout pour la semaine des partiels",
    items: ["30 pages imprimées et reliées", "5 cafés à −50 %", "1 nuit de révision au calme"],
    sponsor: "CopyTech · Café El Najah",
    coinCost: 300,
    stockLeft: 25,
    scene: "books",
    tone: "yellow",
  },
  {
    id: "pack-mobility",
    title: "Pack Mobilité",
    subtitle: "Bouger moins cher tout le mois",
    items: ["3 trajets partagés offerts", "1 panier anti-gaspi offert", "Badge Capitaine boosté"],
    sponsor: "Wasl Go",
    coinCost: 200,
    stockLeft: 40,
    scene: "car",
    tone: "mint",
  },
  {
    id: "pack-rentree",
    title: "Pack Rentrée",
    subtitle: "Bien commencer le semestre",
    items: ["Fournitures −20 %", "Clé USB 32 Go offerte", "2 cafés offerts"],
    sponsor: "Librairie Ibn Khaldoun",
    coinCost: 350,
    stockLeft: 18,
    scene: "laptop",
    tone: "blue",
  },
  {
    id: "pack-stage",
    title: "Pack Stagiaire",
    subtitle: "Pour décrocher et réussir ton stage",
    items: ["1 semaine de coworking", "CV relu par un recruteur", "1 séjour près du lieu de stage"],
    sponsor: "Employeurs partenaires",
    coinCost: 700,
    stockLeft: 10,
    scene: "briefcase",
    tone: "peach",
  },
];

// ---------- Wasl Plus ----------

export const PLUS_PRICE_DA = 1500;

/** Free listings per month on the Marketplace for members without Wasl Plus (Plus: unlimited). */
export const FREE_LISTINGS_PER_MONTH = 2;

export const PLUS_BENEFITS = [
  "Annonces illimitées et mises à la une sur le Marketplace",
  "Signe + doré à côté de ton nom sur tes annonces",
  "Réductions exclusives chez les partenaires Wasl",
  "Ton pass QR personnel, à montrer en caisse",
  "Accès 15 min plus tôt aux paniers anti-gaspi",
];

/** Partner offers for Wasl Plus & sponsor deals. Add a partner by adding one entry here. */
export const PLUS_PARTNERS: Array<{
  id: string;
  name: string;
  category: string;
  discount: string;
  detail: string;
  scene: string;
  tone: string;
  logo?: string;
}> = [
  { id: "metwork", name: "Metwork", category: "Formation & Coworking", discount: "−30 %", detail: "Sur les formations et espaces de coworking Metwork.", scene: "laptop", tone: "mint", logo: "/sponsors/metwork.png" },
  { id: "yassir", name: "Yassir", category: "Mobilité", discount: "−15 %", detail: "Sur tes courses, en montrant ton pass au chauffeur.", scene: "car", tone: "mint", logo: "/sponsors/yassir.png" },
  { id: "djezzy", name: "Djezzy", category: "Télécom", discount: "+10 Go", detail: "Bonus data étudiant sur les recharges Campus.", scene: "laptop", tone: "peach", logo: "/sponsors/djezzy.png" },
  { id: "ooredoo", name: "Ooredoo", category: "Télécom", discount: "Pass Campus", detail: "Offre data et appels dédiée aux étudiants vérifiés.", scene: "laptop", tone: "peach", logo: "/sponsors/ooredoo.png" },
  { id: "mobilis", name: "Mobilis", category: "Télécom", discount: "−20 %", detail: "Avantages sur les forfaits data mensuels.", scene: "laptop", tone: "green", logo: "/sponsors/mobilis.png" },
  { id: "cevital", name: "Cevital", category: "Achats en gros", discount: "−25 %", detail: "Tarif grossiste sur les packs alimentaires résidence.", scene: "basket", tone: "yellow", logo: "/sponsors/cevital.png" },
  { id: "setram", name: "SETRAM", category: "Transport", discount: "Pass Tram", detail: "Abonnement étudiant Oran simplifié.", scene: "car", tone: "blue", logo: "/sponsors/setram.png" },
  { id: "volz", name: "Volz", category: "Partenaire officiel", discount: "−10 %", detail: "Sur tout le catalogue, en ligne et en boutique.", scene: "briefcase", tone: "blue" },
];

// ---------- Sponsors & packs slides ----------

export const SPONSOR_SLIDES: Array<{
  id: string;
  kind: "pack" | "sponsor" | "plus";
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  tab: TabKey;
  scene: string;
  tone: string;
  logo?: string;
}> = [
  { id: "s-metwork", kind: "sponsor", eyebrow: "Sponsorisé · Metwork", title: "−30 % formations & coworking", text: "Formations et espaces de coworking Metwork avec ton pass.", cta: "En profiter", tab: "plus", scene: "laptop", tone: "mint", logo: "/sponsors/metwork.png" },
  { id: "s-plus", kind: "plus", eyebrow: "Wasl Plus", title: "−15 % chez Yassir", text: "Et des bonus data Djezzy & Ooredoo avec ton pass.", cta: "Découvrir", tab: "plus", scene: "car", tone: "mint", logo: "/sponsors/yassir.png" },
  { id: "s-djezzy", kind: "sponsor", eyebrow: "Sponsorisé · Djezzy", title: "Bonus +10 Go étudiant", text: "Débloqué pour les membres et actifs sur le campus.", cta: "Voir l’offre", tab: "coins", scene: "laptop", tone: "peach", logo: "/sponsors/djezzy.png" },
  { id: "s-mob", kind: "pack", eyebrow: "Pack", title: "Pack Mobilité", text: "3 trajets partagés et un panier offerts.", cta: "Voir le pack", tab: "coins", scene: "car", tone: "blue" },
];
