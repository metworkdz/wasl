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
  { id: "family", label: "Famille d’accueil" },
  { id: "wifi", label: "Wi-Fi" },
  { id: "kitchen", label: "Cuisine" },
  { id: "accessible", label: "Accessible" },
  { id: "toprated", label: "Très bien noté" },
];

const TEMPLATES: Array<{ title: string; description: string; rooms: string; art: Array<[string, string]>; features: string[] }> = [
  {
    title: "Chambre privée chez une famille",
    description: "Une chambre au calme, petit-déjeuner partagé avec la famille.",
    rooms: "1 lit · salle de bain partagée",
    art: [["bed", "green"], ["sofa", "peach"], ["building", "blue"]],
    features: ["private", "family", "wifi"],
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
    features: ["family", "quiet"],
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
    features: ["accessible", "private", "family"],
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

export const PLUS_PRICE_DA = 1900;

export const PLUS_BENEFITS = [
  "Réductions exclusives chez les partenaires Wasl",
  "Ton pass QR personnel, à montrer en caisse",
  "Badge premium doré sur ton profil",
  "Accès 15 min plus tôt aux paniers anti-gaspi",
];

/** Partner offers for Wasl Plus. Add a partner by adding one entry here. */
export const PLUS_PARTNERS: Array<{
  id: string;
  name: string;
  category: string;
  discount: string;
  detail: string;
  scene: string;
  tone: string;
}> = [
  { id: "volz", name: "Volz", category: "Partenaire officiel", discount: "−10 %", detail: "Sur tout le catalogue, en ligne et en boutique.", scene: "briefcase", tone: "blue" },
  { id: "yassir", name: "Yassir", category: "Mobilité", discount: "−15 %", detail: "Sur tes courses, en montrant ton pass au chauffeur.", scene: "car", tone: "mint" },
  { id: "hotels", name: "Hôtels partenaires", category: "Hébergement", discount: "−15 %", detail: "Pour les parents qui viennent te voir ou tes concours.", scene: "building", tone: "lavender" },
  { id: "restaurants", name: "Restaurants partenaires", category: "Restauration", discount: "Offres exclusives", detail: "Menus étudiants et desserts offerts, selon le restaurant.", scene: "plate", tone: "peach" },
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
}> = [
  { id: "s-exam", kind: "pack", eyebrow: "Pack", title: "Pack Examens", text: "Impression, cafés et une nuit au calme pour 300 pièces.", cta: "Voir le pack", tab: "coins", scene: "books", tone: "yellow" },
  { id: "s-plus", kind: "plus", eyebrow: "Wasl Plus", title: "−15 % chez Yassir", text: "Et d’autres réductions avec ton pass Wasl Plus.", cta: "Découvrir", tab: "plus", scene: "car", tone: "mint" },
  { id: "s-copy", kind: "sponsor", eyebrow: "Sponsorisé · CopyTech", title: "Ton mémoire relié à −30 %", text: "Avec tes pièces, depuis la page Pièces.", cta: "En profiter", tab: "coins", scene: "print", tone: "peach" },
  { id: "s-mob", kind: "pack", eyebrow: "Pack", title: "Pack Mobilité", text: "3 trajets partagés et un panier offerts.", cta: "Voir le pack", tab: "coins", scene: "car", tone: "blue" },
];
