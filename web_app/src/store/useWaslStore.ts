import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import rawSeed from "../data/oran_seed.json";
import { triggerBusSaturationScore } from "../lib/api";
import type { JobApplication, JobKind, JobOffer, TaxiGroup, ChatContext, ChatMessage, ChatThread, CorridorStop, LaCiteAlert, HostListing, MarketItem, MarketOffer, StayRequest, MarketplaceReward, Persona, SafePod, TabKey, TrustStatus, ViewMode, WaslBoxDrop, WaslChallenge, WaslStayHost, AppSettings, MarketPack, WholesaleCategory, WholesaleItemLine, WholesalePool } from "../types/wasl";
import { FREE_LISTINGS_PER_MONTH, PACKS, generateStays } from "../data/catalog";
import { MARKET_SEED, OFFER_SEED } from "../data/market";
import { FUEL_DA_PER_KM, ZONE_COORDS, fuelSharePerPerson, routeKm, taxiFareDa, taxiShareDa, toMinutes } from "../data/routes";
import { TAXI_SEED } from "../data/taxi";
import { JOBS_SEED } from "../data/jobs";
import { HOST_SEED, HOST_SEED_RATING, STAY_REQUEST_SEED, buildHostStay, hostDisplayName } from "../data/hosting";

export interface ToastNotice {
  id: string;
  title: string;
  detail: string;
  tone: "mint" | "teal" | "gold" | "alert" | "bnat";
}

export interface ClaimedTicket {
  id: string;
  kind: "waslbox" | "safepod" | "marketplace" | "waslstay" | "pack" | "pool" | "bus";
  title: string;
  subtitle: string;
  qrPayload: string;
  subsidyMode?: "standard" | "csr";
  amountPaidLabel: string;
  badgeText: string;
  timestamp: string;
}

export function computeTrustStatus(persona: Persona): TrustStatus {
  if (persona.safetyStrikes > 0) {
    return {
      rankLabel: "Bour'oum",
      nextRankLabel: null,
      nextRankXp: null,
      tier: 0,
      frozen: true,
      canRequestWaslStay: false,
      unlockedVia: "locked",
      lockReasons: ["Compte suspendu après un signalement de sécurité"],
    };
  }

  let rankLabel: TrustStatus["rankLabel"] = "Bour'oum";
  let nextRankLabel: string | null = "Djami'i";
  let nextRankXp: number | null = 50;

  if (persona.xp >= 180) {
    rankLabel = "Ancien";
    nextRankLabel = null;
    nextRankXp = null;
  } else if (persona.xp >= 120) {
    rankLabel = "Major de Promo";
    nextRankLabel = "Ancien";
    nextRankXp = 180;
  } else if (persona.xp >= 90) {
    rankLabel = "Délégué";
    nextRankLabel = "Major de Promo";
    nextRankXp = 120;
  } else if (persona.xp >= 50) {
    rankLabel = "Djami'i";
    nextRankLabel = "Délégué";
    nextRankXp = 90;
  }

  const earnedOk = persona.verifiedId && persona.xp >= 100 && persona.distinctPeers >= 2;
  const vouchOk = persona.verifiedId && persona.hasMobilityVouch;
  const canRequestWaslStay = earnedOk || vouchOk;
  const tier: 0 | 1 | 2 = !persona.verifiedId || persona.xp < 40 ? 0 : canRequestWaslStay ? 2 : 1;

  const lockReasons: string[] = [];
  if (!persona.verifiedId) lockReasons.push("Vérifie ta carte étudiante");
  if (persona.xp < 100 && !persona.hasMobilityVouch) lockReasons.push(`Atteins 100 points de confiance (${persona.xp}/100)`);
  if (persona.distinctPeers < 2 && !persona.hasMobilityVouch) {
    lockReasons.push(`Partage une activité avec 2 étudiants différents (${persona.distinctPeers}/2)`);
  }

  return {
    rankLabel,
    nextRankLabel,
    nextRankXp,
    tier,
    frozen: false,
    canRequestWaslStay,
    unlockedVia: earnedOk ? "earned" : vouchOk ? "mobility_vouch" : "locked",
    lockReasons,
  };
}

// ---------- Messages (demo) ----------

const REPLIES: Record<ChatContext["kind"], string[]> = {
  market: [
    "Salam ! Oui, il est toujours disponible.",
    "On peut se retrouver demain devant la bibliothèque, vers 13 h ?",
    "Je peux faire un petit geste sur le prix si tu le prends cette semaine.",
    "Parfait, je te le garde. Paiement en espèces en main propre, comme d’habitude.",
  ],
  stay: [
    "Bonjour ! Avec plaisir, tes dates sont libres.",
    "Je suis là en fin d’après-midi, tu peux passer visiter avant de confirmer.",
    "Pas de souci pour les horaires d’arrivée, préviens-moi juste la veille.",
    "Super, j’ai hâte de t’accueillir. À très vite !",
  ],
  ride: [
    "Salam, oui il reste une place !",
    "Rendez-vous à la porte 1 cinq minutes avant le départ.",
    "Pas de souci, je t’attends.",
  ],
  general: ["Salam ! Merci pour ton message.", "Avec plaisir, dis-moi si tu as besoin d’autre chose.", "À bientôt !"],
};

const ago = (minutes: number) => Date.now() - minutes * 60_000;
const msg = (id: string, from: ChatMessage["from"], text: string, minutesAgo: number): ChatMessage => ({ id, from, text, at: ago(minutesAgo) });

const SEED_THREADS: Record<string, ChatThread[]> = {
  amira: [
    {
      id: "th-sofiane",
      contact: "Sofiane",
      context: { kind: "market", title: "Fiches de révision biologie L3", refId: "mk-17" },
      unread: 1,
      messages: [
        msg("a1", "them", "Salam Amira, tes fiches de bio sont encore là ?", 55),
        msg("a2", "me", "Salam ! Oui, tout le semestre 5.", 48),
        msg("a3", "them", "Top. Tu peux faire 1 300 DA ? Je passe demain à la porte 1.", 12),
      ],
    },
    {
      id: "th-sara",
      contact: "Sara",
      context: { kind: "ride", title: "USTO-MB → Belgaïd, 07:30" },
      unread: 0,
      messages: [
        msg("b1", "me", "Bonjour, je peux monter à la porte 1 demain ?", 300),
        msg("b2", "them", "Oui, rendez-vous à 07:25 devant la porte.", 290),
      ],
    },
    {
      id: "th-khadija",
      contact: "Khadija",
      context: { kind: "stay", title: "Chambre en colocation étudiante", refId: "stay-301" },
      unread: 0,
      messages: [
        msg("c1", "me", "Bonjour, la chambre est libre pour les examens de janvier ?", 1500),
        msg("c2", "them", "Bonjour Amira, oui du 4 au 8 janvier. Tu peux passer visiter avant.", 1440),
      ],
    },
  ],
  yacine: [
    {
      id: "th-amine",
      contact: "Amine",
      context: { kind: "market", title: "Bureau pliable pour chambre", refId: "mk-14" },
      unread: 0,
      messages: [msg("d1", "them", "Salam Yacine, le bureau est toujours dispo si ça t’intéresse.", 200)],
    },
  ],
};

/** How many listings this account published during the current calendar month (seed items carry no date and do not count). */
export function countListingsThisMonth(items: MarketItem[], ownerId: string, now = Date.now()): number {
  const d = new Date(now);
  const start = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  return items.filter((m) => m.ownerId === ownerId && (m.postedAt ?? 0) >= start).length;
}

/** Shared-taxi groups going to the same place at about the same time (within 20 min) that still have a seat. */
export function findTaxiMatches(groups: TaxiGroup[], destination: string, time: string, origin?: string): TaxiGroup[] {
  const t = toMinutes(time);
  return groups
    .filter(
      (g) =>
        g.status === "open" &&
        g.members.length < g.seatsTotal &&
        g.destinationZone === destination &&
        (!origin || g.originZone === origin) &&
        Math.abs(toMinutes(g.departureTime) - t) <= 20,
    )
    .sort((a, b) => Math.abs(toMinutes(a.departureTime) - t) - Math.abs(toMinutes(b.departureTime) - t));
}

export function computeLaw0113Cap(distanceKm: number, fuelCostPerKm: number, occupants: number): number {
  return Math.floor((distanceKm * fuelCostPerKm * 0.85) / Math.max(1, occupants));
}

interface WaslState {
  personas: Record<string, Persona>;
  activePersonaId: string;
  viewMode: ViewMode;
  activeTab: TabKey;
  bnatSafeMode: boolean;
  backendOnline: boolean;
  corridorStops: CorridorStop[];
  selectedStopId: string;
  redirectBanner: { fromName: string; toName: string; saturation: number; latencyMs: number } | null;
  safePods: SafePod[];
  waslBoxes: WaslBoxDrop[];
  waslStays: WaslStayHost[];
  laCiteAlerts: LaCiteAlert[];
  challenges: WaslChallenge[];
  marketplace: MarketplaceReward[];
  pairCountsThisWeek: Record<string, number>;
  toasts: ToastNotice[];
  activeTicket: ClaimedTicket | null;
  studentsRedirectedToday: number;
  wastePreventedDaToday: number;
  boxMode: "boxes" | "pools";
  setBoxMode: (mode: "boxes" | "pools") => void;
  openWholesalePools: () => void;
  wholesalePools: WholesalePool[];
  joinWholesalePool: (poolId: string, contributionDa?: number) => void;
  leaveWholesalePool: (poolId: string) => void;
  openPoolTicket: (poolId: string) => void;
  createWholesalePool: (draft: {
    title: string;
    category: WholesaleCategory;
    shareDa: number;
    targetMembers: 5 | 10;
    pickupSpot: string;
  }) => void;
  etuBusReservations: Record<string, string[]>;
  reserveEtuBus: (slotId: string, lineLabel: string, departureTime: string, routeLabel: string) => void;

  marketItems: MarketItem[];
  /** Returns false when the free monthly quota is used up (members without Wasl Plus). */
  addMarketItem: (input: Omit<MarketItem, "id" | "sellerName" | "ownerId" | "postedLabel" | "postedAt" | "featured">) => boolean;
  removeMarketItem: (id: string) => void;
  markItemSold: (id: string) => void;
  hostListings: Record<string, HostListing>;
  stayRequests: StayRequest[];
  /** Creates or updates the active student's hosted stay (stays are always free). */
  publishHostListing: (draft: Omit<HostListing, "stayId" | "live" | "blockedDays">) => void;
  setHostLive: (live: boolean) => void;
  toggleBlockedDay: (offset: number) => void;
  answerStayRequest: (requestId: string, accept: boolean) => void;
  marketOffers: MarketOffer[];
  /** The active student offers a price for a listing. The seller answers (a demo seller answers by itself). */
  makeOffer: (itemId: string, amountDa: number) => void;
  /** The active student (the seller) accepts or declines an offer. */
  answerOffer: (offerId: string, accept: boolean) => void;
  /** Puts a message in a student's conversation without opening it (demo delivery). */
  deliverMessage: (personaId: string, contact: string, context: ChatContext, from: "me" | "them", text: string) => void;
  threadsByPersona: Record<string, ChatThread[]>;
  activeThreadId: string | null;
  openThread: (id: string | null) => void;
  /** Opens (or creates) a conversation with a student about a stay, an item or a ride, then shows the inbox. */
  startThread: (contact: string, context: ChatContext, opener?: string) => void;
  sendMessage: (threadId: string, text: string) => void;
  setBackendOnline: (online: boolean) => void;
  setActiveTab: (tab: TabKey) => void;
  query: string;
  setQuery: (query: string) => void;
  favorites: string[];
  favoritesByPersona: Record<string, string[]>;
  toggleFavorite: (id: string) => void;
  /** Stay whose detail sheet should open when the Séjours page mounts (set from other pages). */
  openStayId: string | null;
  openStay: (stayId: string | null) => void;
  cancelSafePod: (podId: string) => void;
  settings: AppSettings;
  setSetting: (key: keyof AppSettings, value: boolean) => void;
  /** Forgets everything done in the demo and starts again from the seed data. */
  resetDemo: () => void;
  packs: MarketPack[];
  redeemPack: (packId: string) => void;
  subscribePlus: () => void;
  cancelPlus: () => void;
  /** Appends the next page of generated stays (endless feed). */
  loadMoreStays: () => void;
  selectStop: (stopId: string) => void;
  switchPersona: (personaId: string) => void;
  toggleBnatSafe: () => void;
  toggleViewMode: (mode?: ViewMode) => void;
  setWinModalOpen: (open: boolean) => void;
  setLaCiteOpen: (open: boolean) => void;
  clearActiveTicket: () => void;
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastNotice, "id">) => void;

  simulateRushHour: (stopId?: string) => Promise<void>;
  joinSafePod: (podId: string, asDriver?: boolean) => void;
  /** A student with a car offers a ride; riders and driver split the fuel cost. Returns false if invalid. */
  publishRide: (input: { origin: string; destination: string; time: string; seats: number; vehicle: string; bnatSafe: boolean }) => boolean;
  /** The driver removes a ride they published. */
  removeMyRide: (podId: string) => void;
  taxiGroups: TaxiGroup[];
  jobs: JobOffer[];
  jobApplications: JobApplication[];
  savedJobsByPersona: Record<string, string[]>;
  toggleSaveJob: (jobId: string) => void;
  applyToJob: (jobId: string) => void;
  /** An employer account publishes its own offer; the admin publishes on behalf of a company (paid service). */
  publishJob: (input: { title: string; kind: JobKind; city: string; duration: string; description: string; requirements: string[]; deadline: string; employerName?: string }) => boolean;
  closeJob: (jobId: string) => void;
  /** Start a shared-taxi group (or join a matching one: see `findTaxiMatches`). Returns the new group id. */
  createTaxiGroup: (input: { origin: string; destination: string; time: string; bnatSafe: boolean }) => string | null;
  joinTaxiGroup: (groupId: string) => void;
  leaveTaxiGroup: (groupId: string) => void;
  /** The organizer confirms that the taxi is ordered. */
  confirmTaxiGroup: (groupId: string) => void;
  claimWaslBox: (boxId: string, subsidyMode: "standard" | "csr") => void;
  unlockMobilityVouch: (method: "convocation" | "peer_vouch") => void;
  bookWaslStay: (stayId: string, purpose: string, nights: number) => void;
  submitLaCiteReport: (category: string, location: string, description: string) => void;
  corroborateAlert: (alertId: string, simulateFullQuorum?: boolean) => void;
  claimChallengeReward: (challengeId: string) => void;
  redeemMarketplaceReward: (rewardId: string) => void;
  reportNoShow: (podId: string) => void;
  rateStay: (requestEntryId: string, stars: number) => void;
  liftSuspension: () => void;
}

/** Partner-side check of a Wasl Plus pass code (what the partner's scanner would do). */
export function verifyPlusPass(personas: Record<string, Persona>, code: string) {
  const clean = code.trim().toUpperCase().replace(/^WASL-PLUS\|/, "").split("|")[0];
  const owner = Object.values(personas).find((p) => p.plus?.passCode === clean);
  return owner ? { valid: true as const, name: owner.name, since: owner.plus!.since } : { valid: false as const };
}

const seed = rawSeed as unknown as {
  personas: Persona[];
  corridorStops: CorridorStop[];
  safePods: SafePod[];
  waslBoxes: WaslBoxDrop[];
  waslStays: WaslStayHost[];
  laCiteAlerts: LaCiteAlert[];
  challenges: WaslChallenge[];
  marketplace: MarketplaceReward[];
};

const initialPersonas: Record<string, Persona> = Object.fromEntries(
  seed.personas.map((p) => [p.id, structuredClone(p)])
);

const DAILY_CAP = 60;
const WEEKLY_CAP = 250;

const round50 = (n: number) => Math.round(n / 50) * 50;

export const POOL_TEMPLATE_ITEMS: Record<WholesaleCategory, WholesaleItemLine[]> = {
  courses: [
    { name: "Pâtes 500 g", iconKey: "wheat", soloQty: "2 paquets", poolQty: "3 paquets", bonusLabel: "+1 gratuit" },
    { name: "Huile végétale 1 L", iconKey: "droplet", soloQty: "1 bouteille", poolQty: "2 bouteilles", bonusLabel: "+1 L" },
    { name: "Thon à l’huile", iconKey: "fish", soloQty: "2 boîtes", poolQty: "4 boîtes", bonusLabel: "+2 boîtes" },
    { name: "Lentilles sèches", iconKey: "package", soloQty: "1 kg", poolQty: "1,5 kg", bonusLabel: "+500 g" },
  ],
  petit_dej: [
    { name: "Café moulu 250 g", iconKey: "coffee", soloQty: "1 paquet", poolQty: "2 paquets", bonusLabel: "+1 gratuit" },
    { name: "Lait en poudre 500 g", iconKey: "droplet", soloQty: "1 sachet", poolQty: "2 sachets", bonusLabel: "+500 g" },
    { name: "Biscuits & galettes", iconKey: "wheat", soloQty: "3 paquets", poolQty: "5 paquets", bonusLabel: "+2 paquets" },
    { name: "Confiture / miel", iconKey: "apple", soloQty: "1 pot", poolQty: "2 pots", bonusLabel: "+1 pot" },
  ],
  examens: [
    { name: "Café & thé en sachet", iconKey: "coffee", soloQty: "1 boîte", poolQty: "2 boîtes", bonusLabel: "+1 boîte" },
    { name: "Dattes & fruits secs", iconKey: "apple", soloQty: "400 g", poolQty: "700 g", bonusLabel: "+300 g" },
    { name: "Bouteilles d’eau 1,5 L", iconKey: "droplet", soloQty: "1 pack (6)", poolQty: "2 packs (12)", bonusLabel: "+6 bouteilles" },
    { name: "Barres & biscuits", iconKey: "wheat", soloQty: "4 pièces", poolQty: "7 pièces", bonusLabel: "+3 offerts" },
  ],
  hygiene: [
    { name: "Lessive liquide 2 L", iconKey: "sparkles", soloQty: "1 bidon", poolQty: "2 bidons", bonusLabel: "+2 L" },
    { name: "Savon & gel douche", iconKey: "droplet", soloQty: "2 unités", poolQty: "4 unités", bonusLabel: "+2 unités" },
    { name: "Papier & essuie-tout", iconKey: "package", soloQty: "1 lot", poolQty: "2 lots", bonusLabel: "+1 lot" },
    { name: "Liquide vaisselle", iconKey: "sparkles", soloQty: "1 flacon", poolQty: "2 flacons", bonusLabel: "+1 gratuit" },
  ],
};

const INITIAL_WHOLESALE_POOLS: WholesalePool[] = [
  {
    id: "pool-belgaid-1",
    title: "Courses de base du mois",
    category: "courses",
    organizerName: "Yasmine B.",
    pickupSpot: "Résidence Belgaïd Bloc C",
    deadlineLabel: "Clôture ce soir · 21 h",
    shareDa: 2000,
    retailValueDa: 2780,
    discountPct: 28,
    targetMembers: 10,
    currentMembers: 9,
    joinedBy: ["yasmine_b", "nadia_k", "meriem_s", "sara_04"],
    items: POOL_TEMPLATE_ITEMS.courses,
  },
  {
    id: "pool-usto-2",
    title: "Pack petit-déj & café",
    category: "petit_dej",
    organizerName: "Karim M.",
    pickupSpot: "USTO-MB Porte 1",
    deadlineLabel: "Clôture demain · 17 h",
    shareDa: 1500,
    retailValueDa: 2050,
    discountPct: 27,
    targetMembers: 10,
    currentMembers: 7,
    joinedBy: ["karim_m", "adel_h"],
    items: POOL_TEMPLATE_ITEMS.petit_dej,
  },
  {
    id: "pool-bir-3",
    title: "Pack examens & révisions",
    category: "examens",
    organizerName: "Lina R.",
    pickupSpot: "Bir El Djir · Cité U",
    deadlineLabel: "Plus que 1 place",
    shareDa: 1000,
    retailValueDa: 1250,
    discountPct: 20,
    targetMembers: 5,
    currentMembers: 4,
    joinedBy: ["lina_r", "walid_t"],
    items: POOL_TEMPLATE_ITEMS.examens,
  },
  {
    id: "pool-usto-4",
    title: "Hygiène & lessive résidence",
    category: "hygiene",
    organizerName: "Sofiane K.",
    pickupSpot: "Résidence USTO Pavillon B",
    deadlineLabel: "Livraison jeudi",
    shareDa: 1500,
    retailValueDa: 2000,
    discountPct: 25,
    targetMembers: 10,
    currentMembers: 6,
    joinedBy: ["sofiane_k", "amine_z"],
    items: POOL_TEMPLATE_ITEMS.hygiene,
  },
];

// The demo keeps what you did (offers, messages, listings, favourites) in this browser only, so a reload does not wipe it.
// Nothing is sent anywhere. Bump the version when the seed data changes shape: old saves are then ignored.
const STORAGE_KEY = "wasl-demo";
const STORAGE_VERSION = 4;

const safeStorage = createJSONStorage<unknown>(() => {
  try {
    const probe = "__wasl_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    // Private mode or blocked storage: keep everything in memory.
    const mem = new Map<string, string>();
    return { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k) };
  }
});

/** Photos picked in the browser are temporary blob: addresses that die with the page, so they are not saved. */
const keepSavedPhotos = (photos?: string[]) => photos?.filter((p) => !p.startsWith("blob:")) ?? [];

export const useWaslStore = create<WaslState>()(
  persist(
    (set, get) => ({
  personas: initialPersonas,
  activePersonaId: "amira",
  viewMode: "student",
  activeTab: "home",
  query: "",
  bnatSafeMode: false,
  backendOnline: false,
  corridorStops: structuredClone(seed.corridorStops),
  selectedStopId: "usto_gate_1",
  redirectBanner: null,
  safePods: structuredClone(seed.safePods),
  taxiGroups: structuredClone(TAXI_SEED),
  jobs: structuredClone(JOBS_SEED),
  jobApplications: [],
  savedJobsByPersona: { amira: ["job-1"] },
  waslBoxes: structuredClone(seed.waslBoxes),
  waslStays: [
    ...(initialPersonas.amira ? [buildHostStay(HOST_SEED.amira, initialPersonas.amira, HOST_SEED_RATING.amira)] : []),
    ...structuredClone(seed.waslStays),
    ...generateStays(0, 8),
  ],
  hostListings: structuredClone(HOST_SEED),
  stayRequests: structuredClone(STAY_REQUEST_SEED),
  laCiteAlerts: structuredClone(seed.laCiteAlerts),
  challenges: structuredClone(seed.challenges),
  marketplace: structuredClone(seed.marketplace),
  packs: structuredClone(PACKS),
  marketItems: structuredClone(MARKET_SEED),
  marketOffers: structuredClone(OFFER_SEED),
  threadsByPersona: structuredClone(SEED_THREADS),
  activeThreadId: null,
  settings: {
    notifications: true,
    basketReminders: true,
    solidarityDefault: false,
    largeText: false,
    reduceMotion: false,
    highContrast: false,
  },
  pairCountsThisWeek: { sara_04: 1 },
  toasts: [],
  activeTicket: null,
  studentsRedirectedToday: 148,
  wastePreventedDaToday: 15960,
  boxMode: "boxes",
  setBoxMode: (mode) => set({ boxMode: mode }),
  openWholesalePools: () => set({ activeTab: "waslbox", viewMode: "student", boxMode: "pools" }),
  wholesalePools: structuredClone(INITIAL_WHOLESALE_POOLS),
  etuBusReservations: {},

  reserveEtuBus: (slotId, lineLabel, departureTime, routeLabel) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    if (!persona || persona.isAdmin) return;
    const list = state.etuBusReservations[slotId] ?? [];
    const ticket: ClaimedTicket = {
      id: `bus-qr-${Date.now()}`,
      kind: "bus",
      title: "Pass Bus ETU · Réservili",
      subtitle: `${lineLabel} · départ ${departureTime}`,
      qrPayload: `WASL-RESERVILI|${slotId}|${persona.id}|${departureTime}`,
      amountPaidLabel: `0 DA · Pass ONOU · ${routeLabel}`,
      badgeText: "Réservili ETU",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    if (list.includes(persona.id)) {
      set({ activeTicket: ticket });
      return;
    }

    const dailyRoom = Math.max(0, DAILY_CAP - persona.dailyCoinsEarned);
    const weeklyRoom = Math.max(0, WEEKLY_CAP - persona.weeklyCoinsEarned);
    const grantedCoins = Math.min(5, dailyRoom, weeklyRoom);
    const grantedXp = 5;

    set((s) => ({
      etuBusReservations: {
        ...s.etuBusReservations,
        [slotId]: [...list, persona.id],
      },
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          xp: persona.xp + grantedXp,
          coins: persona.coins + grantedCoins,
          dailyCoinsEarned: persona.dailyCoinsEarned + grantedCoins,
          weeklyCoinsEarned: persona.weeklyCoinsEarned + grantedCoins,
          xpLedger: [
            {
              id: `xp-${Date.now()}`,
              action: "etu_bus_reserve",
              label: `Réservili ETU : ${routeLabel} (${departureTime})`,
              xpDelta: grantedXp,
              coinsDelta: grantedCoins,
              peerId: slotId,
              timestamp: new Date().toISOString(),
            },
            ...persona.xpLedger,
          ],
        },
      },
      activeTicket: ticket,
    }));

    get().pushToast({
      title: `Place ETU réservée (${departureTime})`,
      detail: `Pass Réservili prêt · +${grantedCoins} pièces et +${grantedXp} points.`,
      tone: "mint",
    });
  },

  joinWholesalePool: (poolId, contributionDa) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    const pool = state.wholesalePools.find((p) => p.id === poolId);
    if (!pool || !persona || persona.isAdmin) return;
    if (pool.joinedBy.includes(persona.id)) {
      get().openPoolTicket(poolId);
      return;
    }
    const remainingSlots = Math.max(0, pool.targetMembers - pool.currentMembers);
    if (remainingSlots <= 0) {
      get().pushToast({ title: "Groupe complet", detail: "Ce groupe a déjà atteint son objectif.", tone: "teal" });
      return;
    }

    const contrib = Math.max(pool.shareDa, contributionDa ?? pool.shareDa);
    const partsUsed = Math.min(remainingSlots, Math.max(1, Math.round(contrib / Math.max(1, pool.shareDa))));
    const effectiveContrib = partsUsed * pool.shareDa;
    const valueReceivedDa = round50(pool.retailValueDa * partsUsed);
    const savedDa = Math.max(0, valueReceivedDa - effectiveContrib);

    const nextMembers = pool.currentMembers + partsUsed;
    const unlocked = nextMembers >= pool.targetMembers;
    const dailyRoom = Math.max(0, DAILY_CAP - persona.dailyCoinsEarned);
    const weeklyRoom = Math.max(0, WEEKLY_CAP - persona.weeklyCoinsEarned);
    const grantedCoins = Math.min(25, dailyRoom, weeklyRoom);
    const grantedXp = 20;

    const ledgerEntry = {
      id: `xp-${Date.now()}`,
      action: "wholesale_pool_join",
      label: `Achat groupé : ${pool.title}`,
      xpDelta: grantedXp,
      coinsDelta: grantedCoins,
      peerId: pool.id,
      timestamp: new Date().toISOString(),
    };

    set((s) => ({
      wholesalePools: s.wholesalePools.map((p) =>
        p.id === poolId
          ? {
              ...p,
              currentMembers: nextMembers,
              joinedBy: [...p.joinedBy, persona.id],
              joinedContributions: { ...(p.joinedContributions ?? {}), [persona.id]: effectiveContrib },
              deadlineLabel: unlocked ? "Tarif gros débloqué" : p.deadlineLabel,
            }
          : p,
      ),
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          xp: persona.xp + grantedXp,
          coins: persona.coins + grantedCoins,
          dailyCoinsEarned: persona.dailyCoinsEarned + grantedCoins,
          weeklyCoinsEarned: persona.weeklyCoinsEarned + grantedCoins,
          bourseSavedDa: persona.bourseSavedDa + savedDa,
          xpLedger: [ledgerEntry, ...persona.xpLedger],
        },
      },
      activeTicket: unlocked
        ? {
            id: `pool-qr-${Date.now()}`,
            kind: "pool",
            title: "Tarif gros débloqué !",
            subtitle: `${pool.title} · retrait ${pool.pickupSpot}`,
            qrPayload: `WASL-POOL|${pool.id}|${persona.id}|GROS-${effectiveContrib}DA`,
            amountPaidLabel: `${effectiveContrib.toLocaleString("fr-FR")} DA → ${valueReceivedDa.toLocaleString("fr-FR")} DA de courses`,
            badgeText: `Tarif gros −${pool.discountPct} %`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }
        : s.activeTicket,
    }));

    get().pushToast(
      unlocked
        ? {
            title: `Tarif gros débloqué ! (+${savedDa.toLocaleString("fr-FR")} DA gagnés)`,
            detail: `Groupe complet (${nextMembers}/${pool.targetMembers}) · +${grantedCoins} pièces et +${grantedXp} points.`,
            tone: "mint",
          }
        : {
            title: `Place réservée (${nextMembers}/${pool.targetMembers})`,
            detail: `Ta mise de ${effectiveContrib.toLocaleString("fr-FR")} DA vaut ${valueReceivedDa.toLocaleString("fr-FR")} DA dès que le groupe est plein.`,
            tone: "mint",
          },
    );
  },

  leaveWholesalePool: (poolId) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    const pool = state.wholesalePools.find((p) => p.id === poolId);
    if (!pool || !persona || !pool.joinedBy.includes(persona.id)) return;
    if (pool.currentMembers >= pool.targetMembers) return;

    const myContrib = pool.joinedContributions?.[persona.id] ?? pool.shareDa;
    const partsUsed = Math.max(1, Math.round(myContrib / Math.max(1, pool.shareDa)));

    set((s) => ({
      wholesalePools: s.wholesalePools.map((p) => {
        if (p.id !== poolId) return p;
        const nextContribs = { ...(p.joinedContributions ?? {}) };
        delete nextContribs[persona.id];
        return {
          ...p,
          currentMembers: Math.max(0, p.currentMembers - partsUsed),
          joinedBy: p.joinedBy.filter((id) => id !== persona.id),
          joinedContributions: nextContribs,
        };
      }),
    }));
    get().pushToast({
      title: "Sorti du groupe",
      detail: "Ta place a été libérée pour un autre étudiant.",
      tone: "teal",
    });
  },

  openPoolTicket: (poolId) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    const pool = state.wholesalePools.find((p) => p.id === poolId);
    if (!pool || !persona) return;
    const myContrib = pool.joinedContributions?.[persona.id] ?? pool.shareDa;
    const parts = Math.max(1, Math.round(myContrib / Math.max(1, pool.shareDa)));
    const myValue = round50(pool.retailValueDa * parts);
    set({
      activeTicket: {
        id: `pool-qr-${Date.now()}`,
        kind: "pool",
        title: pool.currentMembers >= pool.targetMembers ? "Tarif gros débloqué !" : "Place réservée dans le groupe",
        subtitle: `${pool.title} · retrait ${pool.pickupSpot}`,
        qrPayload: `WASL-POOL|${pool.id}|${persona.id}|GROS-${myContrib}DA`,
        amountPaidLabel: `${myContrib.toLocaleString("fr-FR")} DA → ${myValue.toLocaleString("fr-FR")} DA de courses`,
        badgeText: `Tarif gros −${pool.discountPct} %`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    });
  },

  createWholesalePool: (draft) => {
    const persona = get().personas[get().activePersonaId];
    if (!persona || persona.isAdmin) return;
    const discountPct = draft.targetMembers === 10 ? 28 : 18;
    const retailValueDa = round50(draft.shareDa / (1 - discountPct / 100));
    const newPool: WholesalePool = {
      id: `pool-u-${Date.now()}`,
      title: draft.title.trim() || "Achat groupé du campus",
      category: draft.category,
      organizerName: persona.name.split(" ")[0],
      organizerId: persona.id,
      pickupSpot: draft.pickupSpot,
      deadlineLabel: "Ouvert · 48 h",
      shareDa: draft.shareDa,
      retailValueDa,
      discountPct,
      targetMembers: draft.targetMembers,
      currentMembers: 1,
      joinedBy: [persona.id],
      items: POOL_TEMPLATE_ITEMS[draft.category],
    };
    set((s) => ({ wholesalePools: [newPool, ...s.wholesalePools] }));
    get().pushToast({
      title: "Groupe d’achat ouvert !",
      detail: `Objectif ${(draft.shareDa * draft.targetMembers).toLocaleString("fr-FR")} DA · chacun reçoit ${retailValueDa.toLocaleString("fr-FR")} DA de valeur.`,
      tone: "mint",
    });
  },

  setBackendOnline: (online) => set({ backendOnline: online }),
  setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
  resetDemo: () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // storage blocked: nothing saved to forget
    }
    window.location.reload();
  },

  addMarketItem: (input) => {
    const persona = get().personas[get().activePersonaId];
    if (!persona || persona.isAdmin) return false;
    // Without Wasl Plus: 2 free listings per month. Plus: unlimited, and listings are featured.
    if (!persona.plus && countListingsThisMonth(get().marketItems, persona.id) >= FREE_LISTINGS_PER_MONTH) {
      get().pushToast({
        title: `${FREE_LISTINGS_PER_MONTH} annonces gratuites ce mois-ci`,
        detail: "Passe à Wasl Plus pour publier sans limite et passer à la une.",
        tone: "gold",
      });
      return false;
    }
    const item: MarketItem = {
      ...input,
      id: `mk-u${Date.now()}`,
      sellerName: persona.name.split(" ")[0],
      ownerId: persona.id,
      postedLabel: "à l’instant",
      postedAt: Date.now(),
      featured: Boolean(persona.plus),
    };
    set((s) => ({ marketItems: [item, ...s.marketItems] }));
    get().pushToast({ title: "Annonce publiée", detail: `${item.title} est visible par tous les étudiants vérifiés.`, tone: "mint" });
    return true;
  },
  removeMarketItem: (id) => {
    set((s) => ({ marketItems: s.marketItems.filter((m) => m.id !== id), marketOffers: s.marketOffers.filter((o) => o.itemId !== id) }));
    get().pushToast({ title: "Annonce retirée", detail: "Elle n’est plus visible dans le Marketplace.", tone: "teal" });
  },
  markItemSold: (id) => {
    set((s) => ({ marketItems: s.marketItems.map((m) => (m.id === id ? { ...m, sold: true } : m)) }));
    get().pushToast({ title: "Marqué comme vendu", detail: "Bravo ! L’annonce reste dans Mes annonces.", tone: "gold" });
  },

  deliverMessage: (personaId, contact, context, from, text) =>
    set((s) => {
      const list = s.threadsByPersona[personaId] ?? [];
      const key = context.refId ?? context.title;
      const msg: ChatMessage = { id: `d-${Date.now()}-${Math.round(Math.random() * 1e4)}`, from, text, at: Date.now() };
      const found = list.find((t) => t.contact === contact && (t.context.refId ?? t.context.title) === key);
      const viewing = s.activeTab === "messages" && s.activePersonaId === personaId && found && s.activeThreadId === found.id;
      const bump = from === "them" && !viewing ? 1 : 0;
      const next = found
        ? list.map((t) => (t === found ? { ...t, messages: [...t.messages, msg], unread: t.unread + bump } : t))
        : [{ id: `th-${Date.now()}-${Math.round(Math.random() * 1e4)}`, contact, context, messages: [msg], unread: bump }, ...list];
      return { threadsByPersona: { ...s.threadsByPersona, [personaId]: next } };
    }),

  makeOffer: (itemId, amountDa) => {
    const st = get();
    const buyer = st.personas[st.activePersonaId];
    const item = st.marketItems.find((m) => m.id === itemId);
    if (!buyer || buyer.isAdmin || !item || item.sold || item.ownerId === buyer.id) return;
    const amount = Math.round(amountDa);
    if (!(amount > 0) || amount >= item.priceDa) return;
    const buyerName = buyer.name.split(" ")[0];
    const offer: MarketOffer = { id: `of-${Date.now()}`, itemId, sellerId: item.ownerId, buyerId: buyer.id, buyerName, amountDa: amount, status: "new", at: Date.now() };
    set((s) => ({ marketOffers: [offer, ...s.marketOffers.filter((o) => !(o.itemId === itemId && o.buyerId === buyer.id && o.status === "new"))] }));
    const ctx: ChatContext = { kind: "market", title: item.title, refId: item.id };
    const fmt = `${amount.toLocaleString("fr-FR")} DA`;
    get().deliverMessage(buyer.id, item.sellerName, ctx, "me", `Salam, je te propose ${fmt} pour « ${item.title} ». Ça te va ?`);
    get().pushToast({ title: "Offre envoyée", detail: `${fmt} proposés à ${item.sellerName}.`, tone: "mint" });

    if (item.ownerId) {
      // The seller is a demo account: the offer waits in their shop, and a message reaches their inbox.
      get().deliverMessage(item.ownerId, buyerName, ctx, "them", `Salam, je te propose ${fmt} pour « ${item.title} ». Ça te va ?`);
      return;
    }
    // Demo only: a seller without an account answers after a moment (accepts from 85 % of the asking price).
    window.setTimeout(() => {
      const current = get().marketOffers.find((o) => o.id === offer.id);
      if (!current || current.status !== "new") return;
      const accept = amount >= item.priceDa * 0.85;
      const counter = Math.round((item.priceDa * 0.9) / 100) * 100;
      set((s) => ({ marketOffers: s.marketOffers.map((o) => (o.id === offer.id ? { ...o, status: accept ? "accepted" : "declined" } : o)) }));
      const text = accept
        ? `D’accord pour ${fmt}. On se retrouve à la porte 1 demain à 13 h ?`
        : `Désolé, c’est un peu bas. Je peux descendre à ${counter.toLocaleString("fr-FR")} DA.`;
      get().deliverMessage(buyer.id, item.sellerName, ctx, "them", text);
      if (get().activePersonaId === buyer.id) {
        get().pushToast({ title: accept ? "Offre acceptée" : "Offre refusée", detail: `${item.sellerName} : ${text}`, tone: accept ? "gold" : "teal" });
      }
    }, 2200);
  },

  answerOffer: (offerId, accept) => {
    const st = get();
    const offer = st.marketOffers.find((o) => o.id === offerId);
    const item = offer && st.marketItems.find((m) => m.id === offer.itemId);
    if (!offer || !item || offer.status !== "new") return;
    const sellerId = st.activePersonaId;
    const ctx: ChatContext = { kind: "market", title: item.title, refId: item.id };
    const fmt = `${offer.amountDa.toLocaleString("fr-FR")} DA`;
    const otherPending = st.marketOffers.filter((o) => o.itemId === item.id && o.id !== offer.id && o.status === "new");
    set((s) => ({
      marketOffers: s.marketOffers.map((o) =>
        o.id === offer.id ? { ...o, status: accept ? "accepted" : "declined" } : accept && o.itemId === item.id && o.status === "new" ? { ...o, status: "declined" } : o,
      ),
      marketItems: accept ? s.marketItems.map((m) => (m.id === item.id ? { ...m, sold: true } : m)) : s.marketItems,
    }));
    const yes = `D’accord pour ${fmt}. On se retrouve sur le campus ? Porte 1, demain 13 h.`;
    const no = "Merci pour ton offre, mais je ne descends pas autant. Tu peux proposer un peu plus.";
    const told = (o: MarketOffer, ok: boolean) => {
      const text = ok ? (o.id === offer.id ? yes : "") : o.id === offer.id ? no : "Cet objet vient d’être vendu à quelqu’un d’autre, désolé.";
      if (!text) return;
      get().deliverMessage(sellerId, o.buyerName, ctx, "me", text);
      if (o.buyerId) get().deliverMessage(o.buyerId, item.sellerName, ctx, "them", text);
    };
    told(offer, accept);
    if (accept) otherPending.forEach((o) => told(o, false));
    get().pushToast(
      accept
        ? { title: "Offre acceptée", detail: `${item.title} est vendu ${fmt}${otherPending.length ? ". Les autres offres sont refusées" : ""}.`, tone: "gold" }
        : { title: "Offre refusée", detail: `${offer.buyerName} en est informé(e).`, tone: "teal" },
    );
  },

  openThread: (id) =>
    set((s) => {
      const list = s.threadsByPersona[s.activePersonaId] ?? [];
      return {
        activeThreadId: id,
        threadsByPersona: {
          ...s.threadsByPersona,
          [s.activePersonaId]: list.map((t) => (t.id === id ? { ...t, unread: 0 } : t)),
        },
      };
    }),

  startThread: (contact, context, opener) => {
    const personaId = get().activePersonaId;
    const list = get().threadsByPersona[personaId] ?? [];
    const existing = list.find((t) => t.contact === contact && (t.context.refId ?? t.context.title) === (context.refId ?? context.title));
    const id = existing?.id ?? `th-${Date.now()}`;
    if (!existing) {
      const thread: ChatThread = { id, contact, context, messages: [], unread: 0 };
      set((s) => ({ threadsByPersona: { ...s.threadsByPersona, [personaId]: [thread, ...(s.threadsByPersona[personaId] ?? [])] } }));
    }
    get().setActiveTab("messages");
    get().openThread(id);
    if (opener && !existing) get().sendMessage(id, opener);
  },

  sendMessage: (threadId, text) => {
    const personaId = get().activePersonaId;
    const clean = text.trim();
    if (!clean) return;
    const mine: ChatMessage = { id: `m-${Date.now()}`, from: "me", text: clean, at: Date.now() };
    const patch = (fn: (t: ChatThread) => ChatThread) =>
      set((s) => ({
        threadsByPersona: {
          ...s.threadsByPersona,
          [personaId]: (s.threadsByPersona[personaId] ?? []).map((t) => (t.id === threadId ? fn(t) : t)),
        },
      }));
    patch((t) => ({ ...t, messages: [...t.messages, mine] }));

    // Demo only: the other student answers after a moment.
    window.setTimeout(() => {
      const thread = (get().threadsByPersona[personaId] ?? []).find((t) => t.id === threadId);
      if (!thread) return;
      const bank = REPLIES[thread.context.kind];
      const theirs = thread.messages.filter((m) => m.from === "them").length;
      const reply: ChatMessage = { id: `r-${Date.now()}`, from: "them", text: bank[theirs % bank.length], at: Date.now() };
      const viewing = get().activeTab === "messages" && get().activeThreadId === threadId && get().activePersonaId === personaId;
      patch((t) => ({ ...t, messages: [...t.messages, reply], unread: viewing ? 0 : t.unread + 1 }));
      if (!viewing && get().activePersonaId === personaId) {
        get().pushToast({ title: `Message de ${thread.contact}`, detail: reply.text, tone: "teal" });
      }
    }, 1400);
  },

  loadMoreStays: () =>
    set((s) => {
      const generated = s.waslStays.filter((x) => x.id.startsWith("stay-g")).length;
      if (generated >= 240) return s;
      return { waslStays: [...s.waslStays, ...generateStays(generated, 9)] };
    }),

  redeemPack: (packId) => {
    const persona = get().personas[get().activePersonaId];
    const pack = get().packs.find((p) => p.id === packId);
    if (!persona || !pack || persona.isAdmin) return;
    if (pack.stockLeft <= 0 || persona.coins < pack.coinCost) {
      get().pushToast({
        title: pack.stockLeft <= 0 ? "Pack épuisé" : "Pas assez de pièces",
        detail: pack.stockLeft <= 0 ? "Retour le 1er du mois prochain." : `Il te manque ${pack.coinCost - persona.coins} pièces.`,
        tone: "alert",
      });
      return;
    }
    set((s) => ({
      packs: s.packs.map((p) => (p.id === packId ? { ...p, stockLeft: p.stockLeft - 1 } : p)),
      personas: { ...s.personas, [persona.id]: { ...persona, coins: persona.coins - pack.coinCost } },
      activeTicket: {
        id: `pack-qr-${Date.now()}`,
        kind: "pack",
        title: pack.title,
        subtitle: pack.items.join(" · "),
        qrPayload: `WASL-PACK|${pack.id}|${persona.id}|-${pack.coinCost}COINS`,
        amountPaidLabel: `${pack.coinCost} pièces utilisées`,
        badgeText: "Pack",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    }));
    get().pushToast({ title: `${pack.title} obtenu`, detail: "Montre le code chez chaque partenaire du pack.", tone: "gold" });
  },

  // Demo only: no payment is taken here. In production the 1 500 DA / month go through the payment provider.
  subscribePlus: () => {
    const persona = get().personas[get().activePersonaId];
    if (!persona || persona.isAdmin || persona.plus) return;
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    set((s) => ({
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          plus: { since: new Date().toISOString().slice(0, 10), passCode: `WPLUS-${persona.id.toUpperCase()}-${suffix}` },
        },
      },
    }));
    get().pushToast({ title: "Bienvenue dans Wasl Plus", detail: "Ton pass QR et tes réductions sont prêts.", tone: "gold" });
  },
  cancelPlus: () => {
    const persona = get().personas[get().activePersonaId];
    if (!persona?.plus) return;
    set((s) => ({ personas: { ...s.personas, [persona.id]: { ...persona, plus: null } } }));
    get().pushToast({ title: "Abonnement arrêté", detail: "Ton pass n’est plus valable chez les partenaires.", tone: "teal" });
  },
  setActiveTab: (tab) => {
    set({ activeTab: tab, viewMode: "student" });
  },
  setQuery: (query) => set({ query }),
  // Favourites belong to each demo account; `favorites` mirrors the active account's list.
  favorites: ["stay-301"],
  favoritesByPersona: { amira: ["stay-301"] },
  toggleFavorite: (id) =>
    set((s) => {
      const next = s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id];
      return { favorites: next, favoritesByPersona: { ...s.favoritesByPersona, [s.activePersonaId]: next } };
    }),
  openStayId: null,
  openStay: (stayId) => {
    if (stayId) get().setActiveTab("waslstay");
    set({ openStayId: stayId });
  },
  selectStop: (stopId) => set({ selectedStopId: stopId }),

  switchPersona: (personaId) => {
    const target = get().personas[personaId];
    if (!target) return;
    set({
      activePersonaId: personaId,
      activeTab: target.isEmployer ? "jobs" : get().activeTab,
      favorites: get().favoritesByPersona[personaId] ?? [],
      viewMode: target.isAdmin ? "admin" : "student",
      bnatSafeMode: target.gender === "F" ? get().bnatSafeMode : false,
    });
    get().pushToast({
      title: `Compte : ${target.name}`,
      detail: target.isAdmin ? "Vue administration activée." : target.roleLabel,
      tone: target.isAdmin ? "alert" : "teal",
    });
  },

  toggleBnatSafe: () => {
    const next = !get().bnatSafeMode;
    set({ bnatSafeMode: next });
    get().pushToast({
      title: next ? "Filtre Bnat-Safe activé" : "Filtre Bnat-Safe désactivé",
      detail: next
        ? "Seulement des conductrices et hôtesses vérifiées."
        : "Toutes les annonces vérifiées sont visibles.",
      tone: "bnat",
    });
  },

  toggleViewMode: (mode) => {
    const next = mode ?? (get().viewMode === "student" ? "admin" : "student");
    set({ viewMode: next });
  },

  setWinModalOpen: (open) => {
    if (open) set({ activeTab: "coins", viewMode: "student" });
  },
  setLaCiteOpen: (open) => {
    if (open) set({ activeTab: "lacite", viewMode: "student" });
  },
  clearActiveTicket: () => set({ activeTicket: null }),

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [{ ...toast, id }, ...s.toasts].slice(0, 3) }));
    window.setTimeout(() => {
      get().dismissToast(id);
    }, 4500);
  },

  simulateRushHour: async (stopId = "usto_gate_1") => {
    const burstAges = [0.4, 1.1, 2.0, 3.2, 4.5, 6.0];
    const result = await triggerBusSaturationScore(stopId, burstAges, 5);
    set((s) => {
      const updatedStops = s.corridorStops.map((st) =>
        st.id === stopId
          ? {
              ...st,
              saturation: result.saturation,
              status: result.status,
              redirectTo: result.redirectTo,
            }
          : st
      );
      const hasRushPod = s.safePods.some((p) => p.id === "pod-rush-16");
      const newRushPod: SafePod = {
        id: "pod-rush-16",
        title: "USTO-MB -> Belgaïd (renfort)",
        mode: "taxi_split",
        driverId: "amira_rush_pod",
        driverName: s.bnatSafeMode ? "Lina R." : "Adel H.",
        driverGender: s.bnatSafeMode ? "F" : "M",
        driverTrustXp: 155,
        // Bnat-Safe only when the driver is a woman.
        bnatSafe: s.bnatSafeMode,
        departureTime: new Date(Date.now() + 10 * 60_000).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
        originId: stopId,
        destinationZone: "Belgaid",
        faculty: "Toutes facultés",
        distanceKm: 9.5,
        fuelCostPerKm: 42,
        occupants: 4,
        seatsTotal: 4,
        seatsFilled: 1,
        vtcBaselineDa: 600,
        cappedShareDa: 150,
        lat: 35.7081,
        lng: -0.5809,
      };
      const fromStop = updatedStops.find((x) => x.id === stopId);
      const toStop = updatedStops.find((x) => x.id === result.redirectTo);
      return {
        backendOnline: result.online,
        corridorStops: updatedStops,
        selectedStopId: stopId,
        safePods: hasRushPod ? s.safePods : [newRushPod, ...s.safePods],
        studentsRedirectedToday: s.studentsRedirectedToday + 42,
        redirectBanner: {
          fromName: fromStop?.name ?? "USTO-MB Gate 1",
          toName: toStop?.name ?? "SETRAM Tramway USTO",
          saturation: result.saturation,
          latencyMs: result.latencyMs,
        },
      };
    });
    get().pushToast({
      title: `Arrêt saturé à ${Math.round(result.saturation * 100)} %`,
      detail: "La porte 1 de l’USTO est pleine. Un trajet partagé de 4 places a été ouvert.",
      tone: "alert",
    });
  },

  joinSafePod: (podId, asDriver = false) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    const pod = state.safePods.find((p) => p.id === podId);
    if (!pod || !persona || persona.isAdmin) return;
    if (pod.joined) {
      get().pushToast({ title: "Déjà réservé", detail: "Tu as déjà une place dans ce trajet.", tone: "teal" });
      return;
    }

    const pairCount = state.pairCountsThisWeek[pod.driverId] ?? 0;
    const cooldownHit = pairCount >= 2;

    const rawCoins = asDriver ? 25 : 10;
    const rawXp = asDriver ? 15 : 8;
    const dailyRoom = Math.max(0, DAILY_CAP - persona.dailyCoinsEarned);
    const weeklyRoom = Math.max(0, WEEKLY_CAP - persona.weeklyCoinsEarned);
    const grantedCoins = cooldownHit ? 0 : Math.min(rawCoins, dailyRoom, weeklyRoom);
    const grantedXp = cooldownHit ? 0 : rawXp;
    const savedDa = Math.max(0, pod.vtcBaselineDa - pod.cappedShareDa);

    const ledgerEntry = {
      id: `xp-${Date.now()}`,
      action: asDriver ? "safepod_drive" : "safepod_join",
      label: `${asDriver ? "Conduit" : "Rejoint"} : ${pod.title.replace("->", "→")}`,
      xpDelta: grantedXp,
      coinsDelta: grantedCoins,
      peerId: pod.driverId,
      timestamp: new Date().toISOString(),
    };

    set((s) => ({
      safePods: s.safePods.map((p) =>
        p.id === podId
          ? { ...p, seatsFilled: Math.min(p.seatsTotal, p.seatsFilled + 1), joined: true, joinEntryId: ledgerEntry.id }
          : p
      ),
      pairCountsThisWeek: { ...s.pairCountsThisWeek, [pod.driverId]: pairCount + 1 },
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          xp: persona.xp + grantedXp,
          coins: persona.coins + grantedCoins,
          dailyCoinsEarned: persona.dailyCoinsEarned + grantedCoins,
          weeklyCoinsEarned: persona.weeklyCoinsEarned + grantedCoins,
          distinctPeers: persona.distinctPeers + (pairCount === 0 ? 1 : 0),
          bourseSavedDa: persona.bourseSavedDa + savedDa,
          xpLedger: [ledgerEntry, ...persona.xpLedger],
        },
      },
      challenges: s.challenges.map((c) => {
        if (c.id === "ch-3-rides" || c.id === "ch-zero-gaspi") {
          return { ...c, progress: Math.min(c.target, c.progress + 1) };
        }
        if (asDriver && c.id === "ch-road-captain") {
          return { ...c, progress: Math.min(c.target, c.progress + 1) };
        }
        return c;
      }),
      activeTicket: {
        id: `pod-qr-${Date.now()}`,
        kind: "safepod",
        title: "Billet de trajet",
        subtitle: `${pod.title.replace("->", "→")} · départ ${pod.departureTime}`,
        qrPayload: `WASL-SAFEPOD|${pod.id}|${persona.id}|CAP-${pod.cappedShareDa}DA`,
        amountPaidLabel: `${pod.cappedShareDa} DA · ${savedDa} DA économisés`,
        badgeText: pod.bnatSafe ? "Bnat-Safe" : "Trajet vérifié",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    }));

    get().pushToast({
      title: cooldownHit
        ? "Place réservée"
        : `Place réservée · ${savedDa} DA économisés`,
      detail: cooldownHit
        ? "Pas de pièces : déjà 2 trajets avec cette personne cette semaine."
        : `+${grantedCoins} pièces. Montre ton billet au départ.`,
      tone: "teal",
    });
  },

  publishRide: ({ origin, destination, time, seats, vehicle, bnatSafe }) => {
    const persona = get().personas[get().activePersonaId];
    if (!persona || persona.isAdmin) return false;
    if (origin === destination || !/^\d{2}:\d{2}$/.test(time) || seats < 1 || seats > 4 || vehicle.trim().length < 3) return false;
    const km = routeKm(origin, destination);
    const first = persona.name.split(" ")[0];
    const initial = persona.name.split(" ")[1]?.[0];
    const from = ZONE_COORDS[origin as keyof typeof ZONE_COORDS] ?? ZONE_COORDS["USTO-MB"];
    const pod: SafePod = {
      id: `pod-u${Date.now()}`,
      title: `${origin} -> ${destination}`,
      mode: "carpool",
      driverId: persona.id,
      driverName: initial ? `${first} ${initial}.` : first,
      driverGender: persona.gender,
      driverTrustXp: persona.xp,
      bnatSafe: bnatSafe && persona.gender === "F",
      departureTime: time,
      originId: "custom",
      destinationZone: destination,
      faculty: "Étudiant(e)",
      distanceKm: km,
      fuelCostPerKm: FUEL_DA_PER_KM,
      occupants: seats + 1,
      seatsTotal: seats,
      seatsFilled: 0,
      vtcBaselineDa: taxiFareDa(km),
      cappedShareDa: fuelSharePerPerson(km, seats),
      lat: from.lat,
      lng: from.lng,
      vehicle: vehicle.trim(),
    };
    const rawCoins = 25;
    const room = Math.max(0, Math.min(DAILY_CAP - persona.dailyCoinsEarned, WEEKLY_CAP - persona.weeklyCoinsEarned));
    const coins = Math.min(rawCoins, room);
    const entry = {
      id: `xp-${Date.now()}`,
      action: "safepod_drive",
      label: `Trajet proposé : ${origin} → ${destination}`,
      xpDelta: 15,
      coinsDelta: coins,
      peerId: persona.id,
      timestamp: new Date().toISOString(),
    };
    set((s) => ({
      safePods: [pod, ...s.safePods],
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          vehicle: vehicle.trim(),
          xp: persona.xp + 15,
          coins: persona.coins + coins,
          dailyCoinsEarned: persona.dailyCoinsEarned + coins,
          weeklyCoinsEarned: persona.weeklyCoinsEarned + coins,
          xpLedger: [entry, ...persona.xpLedger],
        },
      },
    }));
    get().pushToast({
      title: "Trajet publié",
      detail: `Chaque personne paie ${pod.cappedShareDa} DA d’essence, toi compris. +15 points${coins ? `, +${coins} pièces` : ""}.`,
      tone: "mint",
    });
    return true;
  },

  removeMyRide: (podId) => {
    const persona = get().personas[get().activePersonaId];
    const pod = get().safePods.find((p) => p.id === podId);
    if (!persona || !pod || pod.driverId !== persona.id) return;
    set((s) => ({ safePods: s.safePods.filter((p) => p.id !== podId) }));
    get().pushToast({ title: "Trajet retiré", detail: "Les étudiants qui avaient réservé sont prévenus.", tone: "teal" });
  },

  createTaxiGroup: ({ origin, destination, time, bnatSafe }) => {
    const persona = get().personas[get().activePersonaId];
    if (!persona || persona.isAdmin || origin === destination || !/^\d{2}:\d{2}$/.test(time)) return null;
    const km = routeKm(origin, destination);
    const first = persona.name.split(" ")[0];
    const initial = persona.name.split(" ")[1]?.[0];
    const name = initial ? `${first} ${initial}.` : first;
    const group: TaxiGroup = {
      id: `tx-u${Date.now()}`,
      organizerId: persona.id,
      organizerName: name,
      organizerGender: persona.gender,
      originZone: origin,
      destinationZone: destination,
      distanceKm: km,
      departureTime: time,
      seatsTotal: 4,
      members: [{ id: persona.id, name }],
      bnatSafe: bnatSafe && persona.gender === "F",
      fareDa: taxiFareDa(km),
      status: "open",
    };
    set((s) => ({ taxiGroups: [group, ...s.taxiGroups] }));
    get().pushToast({
      title: "Demande publiée",
      detail: `Les étudiants qui vont à ${destination} vers ${time} peuvent te rejoindre. Taxi seul : ${group.fareDa} DA.`,
      tone: "mint",
    });
    return group.id;
  },

  joinTaxiGroup: (groupId) => {
    const persona = get().personas[get().activePersonaId];
    const group = get().taxiGroups.find((g) => g.id === groupId);
    if (!persona || persona.isAdmin || !group) return;
    if (group.members.some((m) => m.id === persona.id)) return;
    if (group.members.length >= group.seatsTotal || group.status === "ordered") return;
    if (group.bnatSafe && persona.gender !== "F") {
      get().pushToast({ title: "Groupe Bnat-Safe", detail: "Ce groupe est réservé aux étudiantes.", tone: "teal" });
      return;
    }
    const first = persona.name.split(" ")[0];
    const initial = persona.name.split(" ")[1]?.[0];
    const name = initial ? `${first} ${initial}.` : first;
    const newShare = taxiShareDa(group.fareDa, group.members.length + 1);
    const savedDa = Math.max(0, group.fareDa - newShare);
    set((s) => ({
      taxiGroups: s.taxiGroups.map((g) => (g.id === groupId ? { ...g, members: [...g.members, { id: persona.id, name }] } : g)),
      personas: { ...s.personas, [persona.id]: { ...persona, bourseSavedDa: persona.bourseSavedDa + savedDa } },
    }));
    get().pushToast({
      title: `Taxi partagé · ${newShare} DA chacun`,
      detail: `Au lieu de ${group.fareDa} DA tout seul : ${savedDa} DA économisés. ${group.organizerName} commande le taxi.`,
      tone: "teal",
    });
  },

  leaveTaxiGroup: (groupId) => {
    const persona = get().personas[get().activePersonaId];
    const group = get().taxiGroups.find((g) => g.id === groupId);
    if (!persona || !group || group.status === "ordered") return;
    set((s) => ({
      taxiGroups: s.taxiGroups
        .map((g) => (g.id === groupId ? { ...g, members: g.members.filter((m) => m.id !== persona.id) } : g))
        // A group whose organizer leaves and that has nobody else disappears.
        .filter((g) => g.members.length > 0),
    }));
    get().pushToast({ title: "Tu as quitté le groupe", detail: "Tu peux en rejoindre un autre ou créer ta demande.", tone: "teal" });
  },

  confirmTaxiGroup: (groupId) => {
    const persona = get().personas[get().activePersonaId];
    const group = get().taxiGroups.find((g) => g.id === groupId);
    if (!persona || !group || group.organizerId !== persona.id || group.status === "ordered") return;
    if (group.members.length < 2) {
      get().pushToast({ title: "Il faut au moins 2 étudiants", detail: "Attends qu’un autre étudiant rejoigne le groupe.", tone: "teal" });
      return;
    }
    set((s) => ({ taxiGroups: s.taxiGroups.map((g) => (g.id === groupId ? { ...g, status: "ordered" } : g)) }));
    get().pushToast({
      title: "Taxi commandé",
      detail: `Chacun paie ${taxiShareDa(group.fareDa, group.members.length)} DA à ${persona.name.split(" ")[0]} au départ, ${group.departureTime}.`,
      tone: "mint",
    });
  },

  toggleSaveJob: (jobId) => {
    const me = get().activePersonaId;
    set((s) => {
      const list = s.savedJobsByPersona[me] ?? [];
      const next = list.includes(jobId) ? list.filter((j) => j !== jobId) : [...list, jobId];
      return { savedJobsByPersona: { ...s.savedJobsByPersona, [me]: next } };
    });
  },

  applyToJob: (jobId) => {
    const persona = get().personas[get().activePersonaId];
    const job = get().jobs.find((j) => j.id === jobId);
    if (!persona || persona.isAdmin || persona.isEmployer || !job || !job.open) return;
    if (get().jobApplications.some((a) => a.offerId === jobId && a.applicantId === persona.id)) {
      get().pushToast({ title: "Déjà envoyée", detail: "Tu as déjà postulé à cette offre.", tone: "teal" });
      return;
    }
    const app: JobApplication = { id: `app-${Date.now()}`, offerId: jobId, applicantId: persona.id, applicantName: persona.name, at: Date.now() };
    set((s) => ({ jobApplications: [app, ...s.jobApplications] }));
    get().pushToast({
      title: "Candidature envoyée",
      detail: `${job.employerName} reçoit ton profil. Tu peux lui écrire dans Messages.`,
      tone: "mint",
    });
  },

  publishJob: ({ title, kind, city, duration, description, requirements, deadline, employerName }) => {
    const persona = get().personas[get().activePersonaId];
    if (!persona || (!persona.isEmployer && !persona.isAdmin)) return false;
    const company = persona.isAdmin ? (employerName ?? "").trim() : persona.name;
    if (title.trim().length < 4 || company.length < 2 || city.trim().length < 2 || description.trim().length < 10 || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
    const offer: JobOffer = {
      id: `job-u${Date.now()}`,
      employerId: persona.isEmployer ? persona.id : undefined,
      employerName: company,
      title: title.trim(),
      kind,
      city: city.trim(),
      duration: duration.trim() || "À discuter",
      description: description.trim(),
      requirements: requirements.map((r) => r.trim()).filter(Boolean),
      deadline,
      postedLabel: "à l’instant",
      publishedBy: persona.isAdmin ? "wasl" : "employer",
      open: true,
    };
    set((s) => ({ jobs: [offer, ...s.jobs] }));
    get().pushToast({
      title: "Offre publiée",
      detail: persona.isAdmin ? `${company} : publiée par Wasl, service facturé à l’entreprise.` : "Les étudiants la voient dans Emplois & stages.",
      tone: "mint",
    });
    return true;
  },

  closeJob: (jobId) => {
    const persona = get().personas[get().activePersonaId];
    const job = get().jobs.find((j) => j.id === jobId);
    if (!persona || !job) return;
    if (!persona.isAdmin && job.employerId !== persona.id) return;
    set((s) => ({ jobs: s.jobs.map((j) => (j.id === jobId ? { ...j, open: false } : j)) }));
    get().pushToast({ title: "Offre clôturée", detail: "Elle n’apparaît plus pour les étudiants.", tone: "teal" });
  },

  claimWaslBox: (boxId, subsidyMode) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    const box = state.waslBoxes.find((b) => b.id === boxId);
    if (!box || !persona || persona.isAdmin || box.boxesLeft <= 0) return;
    if (box.claimedBy?.includes(persona.id)) {
      get().pushToast({ title: "Déjà réservé", detail: "Un panier par personne et par soir. Ton code est dans l’historique.", tone: "teal" });
      return;
    }

    const dailyRoom = Math.max(0, DAILY_CAP - persona.dailyCoinsEarned);
    const weeklyRoom = Math.max(0, WEEKLY_CAP - persona.weeklyCoinsEarned);
    const grantedCoins = Math.min(12, dailyRoom, weeklyRoom);
    const grantedXp = 5;
    const paidDa = subsidyMode === "csr" ? box.csrPriceDa : box.ecoPriceDa;
    const savedDa = Math.max(0, box.retailDa - paidDa);

    const ledgerEntry = {
      id: `xp-${Date.now()}`,
      action: "waslbox_claim",
      label: `Panier récupéré : ${box.vendorName}`,
      xpDelta: grantedXp,
      coinsDelta: grantedCoins,
      peerId: box.id,
      timestamp: new Date().toISOString(),
    };

    set((s) => ({
      waslBoxes: s.waslBoxes.map((b) =>
        b.id === boxId
          ? { ...b, boxesLeft: Math.max(0, b.boxesLeft - 1), claimedBy: [...(b.claimedBy ?? []), persona.id] }
          : b,
      ),
      wastePreventedDaToday: s.wastePreventedDaToday + box.retailDa,
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          xp: persona.xp + grantedXp,
          coins: persona.coins + grantedCoins,
          dailyCoinsEarned: persona.dailyCoinsEarned + grantedCoins,
          weeklyCoinsEarned: persona.weeklyCoinsEarned + grantedCoins,
          bourseSavedDa: persona.bourseSavedDa + savedDa,
          xpLedger: [ledgerEntry, ...persona.xpLedger],
        },
      },
      challenges: s.challenges.map((c) => {
        if (c.id === "ch-zero-gaspi" || c.id === "ch-campus-boss") {
          return { ...c, progress: Math.min(c.target, c.progress + 1) };
        }
        return c;
      }),
      activeTicket: {
        id: `box-qr-${Date.now()}`,
        kind: "waslbox",
        title: "Panier anti-gaspi",
        subtitle: `${box.vendorName} · retrait ${box.pickupWindow}`,
        // Identical QR payload structure regardless of standard vs CSR subsidy (Zero-Stigma / Hchouma)
        qrPayload: `WASL-ECODROP|${box.id}|COUNTER-PASS-GREEN|PICKUP-${box.pickupWindow}`,
        subsidyMode,
        // Same label for paid and sponsored baskets, so the counter can't tell them apart.
        amountPaidLabel: "Réglé · montre ce code au comptoir",
        badgeText: "Pass panier",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    }));

    get().pushToast({
      title: `Panier réservé · +${grantedCoins} pièces`,
      detail: "Montre ce code au comptoir.",
      tone: "mint",
    });
  },

  unlockMobilityVouch: (method) => {
    const persona = get().personas[get().activePersonaId];
    if (!persona || persona.isAdmin) return;
    const label =
      method === "convocation"
        ? "Convocation ou convention de stage vérifiée"
        : "Recommandé par Amira Benali";
    set((s) => ({
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          hasMobilityVouch: true,
          xpLedger: [
            {
              id: `xp-${Date.now()}`,
              action: "mobility_vouch",
              label,
              xpDelta: 0,
              coinsDelta: 0,
              peerId: method === "peer_vouch" ? "amira" : "mesrs_doc",
              timestamp: new Date().toISOString(),
            },
            ...persona.xpLedger,
          ],
        },
      },
    }));
    get().pushToast({
      title: "Séjours débloqués",
      detail: label,
      tone: "teal",
    });
  },

  bookWaslStay: (stayId, purpose, nights) => {
    const persona = get().personas[get().activePersonaId];
    const stay = get().waslStays.find((x) => x.id === stayId);
    if (!persona || !stay) return;
    if (stay.ownerId === persona.id) return;
    if (stay.ownerId && get().hostListings[stay.ownerId]?.audience === "women" && persona.gender !== "F") {
      get().pushToast({ title: "Logement réservé aux étudiantes", detail: "L’hôtesse accueille uniquement des étudiantes (Bnat-Safe).", tone: "alert" });
      return;
    }
    const status = computeTrustStatus(persona);
    if (!status.canRequestWaslStay) {
      get().pushToast({
        title: "Séjours pas encore débloqués",
        detail: "Il faut 100 points et 2 étudiants rencontrés, ou une convocation.",
        tone: "alert",
      });
      return;
    }
    set((s) => ({
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          // Points for a stay are granted after the host rates it; the request is logged with 0 points.
          xpLedger: [
            {
              id: `xp-${Date.now()}`,
              action: "waslstay_request",
              label: `Séjour demandé : ${stay.title}`,
              xpDelta: 0,
              coinsDelta: 0,
              peerId: stay.id,
              timestamp: new Date().toISOString(),
            },
            ...persona.xpLedger,
          ],
        },
      },
      activeTicket: {
        id: `stay-${Date.now()}`,
        kind: "waslstay",
        title: "Demande de séjour envoyée",
        subtitle: `${stay.title} chez ${stay.hostName} · ${nights} nuits${purpose ? ` (${purpose})` : ""}`,
        qrPayload: `WASL-STAY|${stay.id}|${persona.id}|${nights}N|IRG-G51-READY`,
        amountPaidLabel: "Gratuit · Wasl ne fait jamais payer les séjours",
        badgeText: stay.bnatSafeVerified ? "Hôtesse Bnat-Safe" : "Séjour vérifié",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    }));
    if (stay.ownerId) {
      // The host is a demo account: the request waits in their Host mode and a message reaches their inbox.
      const guestName = persona.name.split(" ")[0];
      const request: StayRequest = {
        id: `sr-${Date.now()}`,
        stayId: stay.id,
        hostId: stay.ownerId,
        guestName,
        guestId: persona.id,
        nights,
        startInDays: 3,
        purpose: purpose || "Séjour",
        note: `${persona.roleLabel}. ${persona.xp} points de confiance.`,
        status: "pending",
        at: Date.now(),
      };
      set((s) => ({ stayRequests: [request, ...s.stayRequests] }));
      get().deliverMessage(stay.ownerId, guestName, { kind: "stay", title: stay.title, refId: stay.id }, "them", `Salam, je voudrais réserver ${nights} nuit${nights > 1 ? "s" : ""}${purpose ? ` (${purpose})` : ""}. Est-ce possible ?`);
    }
    get().pushToast({
      title: "Demande envoyée",
      detail: "L’hôte te répond en général dans l’heure.",
      tone: "gold",
    });
  },

  publishHostListing: (draft) => {
    const st = get();
    const host = st.personas[st.activePersonaId];
    if (!host || host.isAdmin) return;
    const existing = st.hostListings[host.id];
    const listing: HostListing = { ...draft, stayId: existing?.stayId ?? `stay-h${Date.now()}`, live: existing?.live ?? true, blockedDays: existing?.blockedDays ?? [] };
    const known = st.waslStays.find((x) => x.id === listing.stayId);
    const stay = buildHostStay(listing, host, known ? { stars: known.hostRating, reviews: known.hostReviews } : { stars: 0, reviews: 0 });
    set((s) => ({
      hostListings: { ...s.hostListings, [host.id]: listing },
      waslStays: known ? s.waslStays.map((x) => (x.id === stay.id ? stay : x)) : [stay, ...s.waslStays],
    }));
    get().pushToast({
      title: existing ? "Annonce mise à jour" : "Logement publié",
      detail: existing ? `${stay.title} est à jour.` : `${stay.title} est visible par les étudiants vérifiés. Il reste gratuit.`,
      tone: "mint",
    });
  },

  setHostLive: (live) => {
    const st = get();
    const host = st.personas[st.activePersonaId];
    const listing = host && st.hostListings[host.id];
    if (!host || !listing) return;
    set((s) => ({
      hostListings: { ...s.hostListings, [host.id]: { ...listing, live } },
      waslStays: s.waslStays.map((x) => (x.id === listing.stayId ? { ...x, paused: !live } : x)),
    }));
    get().pushToast(live ? { title: "Annonce en ligne", detail: "Les étudiants peuvent de nouveau te demander.", tone: "mint" } : { title: "Annonce en pause", detail: "Elle n’apparaît plus dans les Séjours.", tone: "teal" });
  },

  toggleBlockedDay: (offset) => {
    const st = get();
    const host = st.personas[st.activePersonaId];
    const listing = host && st.hostListings[host.id];
    if (!host || !listing) return;
    const blockedDays = listing.blockedDays.includes(offset) ? listing.blockedDays.filter((d) => d !== offset) : [...listing.blockedDays, offset].sort((a, b) => a - b);
    set((s) => ({ hostListings: { ...s.hostListings, [host.id]: { ...listing, blockedDays } } }));
  },

  answerStayRequest: (requestId, accept) => {
    const st = get();
    const host = st.personas[st.activePersonaId];
    const request = st.stayRequests.find((r) => r.id === requestId);
    const stay = request && st.waslStays.find((x) => x.id === request.stayId);
    const listing = host && st.hostListings[host.id];
    if (!host || !request || !stay || !listing || request.hostId !== host.id || request.status !== "pending") return;
    const ctx = { kind: "stay" as const, title: stay.title, refId: stay.id };
    const nights = `${request.nights} nuit${request.nights > 1 ? "s" : ""}`;
    const text = accept
      ? `C’est d’accord pour ${nights}. Tu peux passer visiter avant, je t’envoie l’adresse exacte dans ce chat.`
      : "Merci pour ta demande, mais je ne suis pas disponible à ces dates. Essaie un autre logement.";
    const days = Array.from({ length: request.nights }, (_, i) => request.startInDays + i).filter((d) => d < 14);
    set((s) => ({
      stayRequests: s.stayRequests.map((r) => (r.id === requestId ? { ...r, status: accept ? "accepted" : "declined" } : r)),
      hostListings: accept ? { ...s.hostListings, [host.id]: { ...listing, blockedDays: [...new Set([...listing.blockedDays, ...days])].sort((a, b) => a - b) } } : s.hostListings,
    }));
    get().deliverMessage(host.id, request.guestName, ctx, "me", text);
    if (request.guestId) get().deliverMessage(request.guestId, hostDisplayName(host.name).split(" ")[0], ctx, "them", text);
    get().pushToast(
      accept
        ? { title: "Demande acceptée", detail: `${request.guestName} est informé(e). Les nuits sont bloquées dans ton calendrier.`, tone: "gold" }
        : { title: "Demande refusée", detail: `${request.guestName} en est informé(e).`, tone: "teal" },
    );
  },

  submitLaCiteReport: (category, location, description) => {
    const reporterId = get().activePersonaId;
    const newAlert: LaCiteAlert = {
      reporterId,
      confirmedBy: [reporterId],
      id: `alert-${Date.now()}`,
      category,
      location,
      description,
      confirmations: 1,
      requiredQuorum: 3,
      status: "PENDING",
      minutesAgo: 0,
      lat: 35.7091,
      lng: -0.581,
    };
    set((s) => ({ laCiteAlerts: [newAlert, ...s.laCiteAlerts] }));
    get().pushToast({
      title: "Signalement envoyé (1/3)",
      detail: "Deux étudiants à proximité doivent le confirmer.",
      tone: "alert",
    });
  },

  corroborateAlert: (alertId, simulateFullQuorum = false) => {
    const persona = get().personas[get().activePersonaId];
    const target = get().laCiteAlerts.find((a) => a.id === alertId);
    if (!target || !persona) return;
    // A student can't confirm their own report or confirm twice. The demo shortcut skips this.
    if (!simulateFullQuorum && (target.reporterId === persona.id || target.confirmedBy?.includes(persona.id))) {
      get().pushToast({
        title: "Déjà compté",
        detail: "Il faut la confirmation d’autres étudiants sur place.",
        tone: "teal",
      });
      return;
    }

    const nextCount = simulateFullQuorum ? Math.max(3, target.confirmations + 2) : target.confirmations + 1;
    const newlyVerified = target.status === "PENDING" && nextCount >= target.requiredQuorum;

    set((s) => ({
      laCiteAlerts: s.laCiteAlerts.map((a) =>
        a.id === alertId
          ? {
              ...a,
              confirmations: nextCount,
              confirmedBy: simulateFullQuorum ? a.confirmedBy : [...(a.confirmedBy ?? []), persona.id],
              status: nextCount >= a.requiredQuorum ? "VERIFIED" : "PENDING",
            }
          : a
      ),
      challenges: newlyVerified
        ? s.challenges.map((c) =>
            c.id === "ch-voice-i9ama" ? { ...c, progress: Math.min(c.target, c.progress + 1) } : c
          )
        : s.challenges,
    }));

    if (newlyVerified && !persona.isAdmin) {
      const dailyRoom = Math.max(0, DAILY_CAP - persona.dailyCoinsEarned);
      const weeklyRoom = Math.max(0, WEEKLY_CAP - persona.weeklyCoinsEarned);
      const grantedCoins = Math.min(10, dailyRoom, weeklyRoom);
      set((s) => ({
        personas: {
          ...s.personas,
          [persona.id]: {
            ...persona,
            xp: persona.xp + 10,
            coins: persona.coins + grantedCoins,
            dailyCoinsEarned: persona.dailyCoinsEarned + grantedCoins,
            weeklyCoinsEarned: persona.weeklyCoinsEarned + grantedCoins,
            xpLedger: [
              {
                id: `xp-${Date.now()}`,
                action: "lacite_verified",
                label: `Signalement confirmé : ${target.location}`,
                xpDelta: 10,
                coinsDelta: grantedCoins,
                peerId: "quorum_3",
                timestamp: new Date().toISOString(),
              },
              ...persona.xpLedger,
            ],
          },
        },
      }));
      get().pushToast({
        title: `Signalement confirmé · +${grantedCoins} pièces`,
        detail: "La résidence a été prévenue.",
        tone: "mint",
      });
    } else {
      get().pushToast({
        title: `Confirmé (${nextCount}/3)`,
        detail: nextCount >= 3 ? "Confirmé par les étudiants." : "Encore une confirmation.",
        tone: "teal",
      });
    }
  },

  claimChallengeReward: (challengeId) => {
    const persona = get().personas[get().activePersonaId];
    const ch = get().challenges.find((c) => c.id === challengeId);
    if (!persona || !ch || ch.claimed || ch.progress < ch.target || persona.isAdmin) return;

    const dailyRoom = Math.max(0, DAILY_CAP - persona.dailyCoinsEarned);
    const weeklyRoom = Math.max(0, WEEKLY_CAP - persona.weeklyCoinsEarned);
    const grantedCoins = Math.min(ch.rewardCoins, dailyRoom, weeklyRoom);

    set((s) => ({
      challenges: s.challenges.map((c) => (c.id === challengeId ? { ...c, claimed: true } : c)),
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          xp: persona.xp + ch.rewardXp,
          coins: persona.coins + grantedCoins,
          dailyCoinsEarned: persona.dailyCoinsEarned + grantedCoins,
          weeklyCoinsEarned: persona.weeklyCoinsEarned + grantedCoins,
          xpLedger: [
            {
              id: `xp-${Date.now()}`,
              action: "challenge_reward",
              label: `Défi terminé : ${ch.title}`,
              xpDelta: ch.rewardXp,
              coinsDelta: grantedCoins,
              peerId: "coins",
              timestamp: new Date().toISOString(),
            },
            ...persona.xpLedger,
          ],
        },
      },
    }));

    get().pushToast({
      title: `Badge obtenu : ${ch.badge}`,
      detail: `+${grantedCoins} pièces et +${ch.rewardXp} points de confiance`,
      tone: "gold",
    });
  },

  redeemMarketplaceReward: (rewardId) => {
    const persona = get().personas[get().activePersonaId];
    const item = get().marketplace.find((m) => m.id === rewardId);
    if (!persona || !item || persona.isAdmin) return;
    if (item.stockLeft <= 0) {
      get().pushToast({ title: "Épuisé ce mois-ci", detail: "Retour le 1er du mois prochain.", tone: "alert" });
      return;
    }
    if (persona.coins < item.coinCost) {
      get().pushToast({
        title: "Pas assez de pièces",
        detail: `Il te manque ${item.coinCost - persona.coins} pièces.`,
        tone: "alert",
      });
      return;
    }

    // Coins decrease; Trust Shield XP stays 100% untouched!
    set((s) => ({
      marketplace: s.marketplace.map((m) => (m.id === rewardId ? { ...m, stockLeft: m.stockLeft - 1 } : m)),
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          coins: persona.coins - item.coinCost,
        },
      },
      activeTicket: {
        id: `mkt-qr-${Date.now()}`,
        kind: "marketplace",
        title: item.title,
        subtitle: `${item.sponsor} · bon à usage unique`,
        qrPayload: item.zeroStigmaQr
          ? `WASL-ECODROP|SPONSOR-PASS|COUNTER-PASS-GREEN`
          : `WASL-REWARD|${item.id}|${persona.id}|-${item.coinCost}COINS`,
        subsidyMode: item.zeroStigmaQr ? "csr" : undefined,
        amountPaidLabel: `${item.coinCost} pièces utilisées`,
        badgeText: item.zeroStigmaQr ? "Pass panier" : "Avantage partenaire",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    }));

    get().pushToast({
      title: `Avantage obtenu : ${item.title}`,
      detail: `${item.coinCost} pièces utilisées. Tes points de confiance ne bougent pas.`,
      tone: "gold",
    });
  },

  // Demo of the penalty side of the trust system: the student missed a ride they reserved.
  // Cancelling ahead of time costs nothing: the booking's points and coins are taken back
  // and the seat is freed. Only a no-show is penalised.
  cancelSafePod: (podId) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    const pod = state.safePods.find((p) => p.id === podId);
    if (!persona || !pod || !pod.joined || pod.noShow) return;
    const entry = persona.xpLedger.find((e) => e.id === pod.joinEntryId);
    const xpBack = entry?.xpDelta ?? 0;
    const coinsBack = entry?.coinsDelta ?? 0;
    const savedDa = Math.max(0, pod.vtcBaselineDa - pod.cappedShareDa);
    const asDriver = entry?.action === "safepod_drive";

    set((s) => ({
      safePods: s.safePods.map((p) =>
        p.id === podId ? { ...p, joined: false, joinEntryId: undefined, seatsFilled: Math.max(0, p.seatsFilled - 1) } : p,
      ),
      pairCountsThisWeek: {
        ...s.pairCountsThisWeek,
        [pod.driverId]: Math.max(0, (s.pairCountsThisWeek[pod.driverId] ?? 1) - 1),
      },
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          xp: Math.max(0, persona.xp - xpBack),
          coins: Math.max(0, persona.coins - coinsBack),
          dailyCoinsEarned: Math.max(0, persona.dailyCoinsEarned - coinsBack),
          weeklyCoinsEarned: Math.max(0, persona.weeklyCoinsEarned - coinsBack),
          bourseSavedDa: Math.max(0, persona.bourseSavedDa - savedDa),
          xpLedger: persona.xpLedger.filter((e) => e.id !== pod.joinEntryId),
        },
      },
      challenges: s.challenges.map((c) =>
        c.id === "ch-3-rides" || c.id === "ch-zero-gaspi" || (asDriver && c.id === "ch-road-captain")
          ? { ...c, progress: Math.max(0, c.progress - 1) }
          : c,
      ),
      activeTicket: s.activeTicket?.qrPayload.includes(`|${pod.id}|`) ? null : s.activeTicket,
    }));
    get().pushToast({
      title: "Réservation annulée",
      detail: "Aucune pénalité : la place est libérée pour quelqu’un d’autre.",
      tone: "teal",
    });
  },

  reportNoShow: (podId) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    const pod = state.safePods.find((p) => p.id === podId);
    if (!persona || !pod || !pod.joined || pod.noShow) return;

    const attended = persona.xpLedger.filter((e) =>
      ["safepod_join", "safepod_ride", "safepod_drive"].includes(e.action),
    ).length;
    const noShows = persona.xpLedger.filter((e) => e.action === "safepod_noshow").length + 1;
    const showUpRate = Math.round((100 * Math.max(0, attended - noShows)) / Math.max(1, attended));
    const penalty = Math.min(15, persona.xp);

    set((s) => ({
      safePods: s.safePods.map((p) =>
        p.id === podId ? { ...p, noShow: true, seatsFilled: Math.max(0, p.seatsFilled - 1) } : p,
      ),
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          xp: persona.xp - penalty,
          showUpRate,
          xpLedger: [
            {
              id: `xp-${Date.now()}`,
              action: "safepod_noshow",
              label: `Absent au trajet ${pod.title.replace("->", "→")}`,
              xpDelta: -penalty,
              coinsDelta: 0,
              peerId: pod.driverId,
              timestamp: new Date().toISOString(),
            },
            ...persona.xpLedger,
          ],
        },
      },
    }));
    get().pushToast({
      title: `Absence enregistrée · −${penalty} points`,
      detail: `Ton taux de présence passe à ${showUpRate} %. La prochaine fois, annule depuis Trajets : c’est sans pénalité.`,
      tone: "alert",
    });
  },

  // Demo of the host rating a finished stay. 4★+ rewards, 3★ is neutral, under 3★ suspends.
  rateStay: (requestEntryId, stars) => {
    const state = get();
    const persona = state.personas[state.activePersonaId];
    const request = persona?.xpLedger.find((e) => e.id === requestEntryId && e.action === "waslstay_request");
    if (!persona || !request) return;
    if (persona.xpLedger.some((e) => e.peerId === requestEntryId)) return;

    const title = request.label.replace("Séjour demandé : ", "");
    const good = stars >= 4;
    const bad = stars < 3;
    const xpDelta = good ? 30 : bad ? -Math.min(40, persona.xp) : 0;
    const coinsDelta = good ? 80 : 0; // Host-quality coins are exempt from the weekly cap.

    set((s) => ({
      personas: {
        ...s.personas,
        [persona.id]: {
          ...persona,
          xp: persona.xp + xpDelta,
          coins: persona.coins + coinsDelta,
          safetyStrikes: persona.safetyStrikes + (bad ? 1 : 0),
          xpLedger: [
            {
              id: `xp-${Date.now()}`,
              action: good ? "stay_rated_good" : bad ? "stay_rated_bad" : "stay_rated_ok",
              label: `Séjour noté ${stars} ★ : ${title}`,
              xpDelta,
              coinsDelta,
              peerId: requestEntryId,
              timestamp: new Date().toISOString(),
            },
            ...persona.xpLedger,
          ],
        },
      },
    }));
    get().pushToast(
      good
        ? { title: `Séjour noté ${stars} ★ · +30 points`, detail: "+80 pièces. Merci d’avoir été un bon invité.", tone: "gold" }
        : bad
        ? {
            title: `Séjour noté ${stars} ★ · −${-xpDelta} points`,
            detail: "Compte suspendu : les séjours sont bloqués le temps d’une vérification.",
            tone: "alert",
          }
        : { title: `Séjour noté ${stars} ★`, detail: "Pas de points gagnés ni perdus.", tone: "teal" },
    );
  },

  liftSuspension: () => {
    const persona = get().personas[get().activePersonaId];
    if (!persona) return;
    set((s) => ({ personas: { ...s.personas, [persona.id]: { ...persona, safetyStrikes: 0 } } }));
    get().pushToast({ title: "Suspension levée", detail: "Les séjours sont de nouveau accessibles.", tone: "teal" });
  },
}),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: safeStorage as never,
      partialize: (s) => ({
        personas: s.personas,
        activePersonaId: s.activePersonaId,
        bnatSafeMode: s.bnatSafeMode,
        waslStays: s.waslStays.map((x) => (x.photos ? { ...x, photos: keepSavedPhotos(x.photos) } : x)).map((x) => (x.photos && x.photos.length === 0 ? { ...x, photos: undefined } : x)),
        hostListings: Object.fromEntries(Object.entries(s.hostListings).map(([k, v]) => [k, { ...v, photos: keepSavedPhotos(v.photos) }])),
        stayRequests: s.stayRequests,
        marketItems: s.marketItems.map((m) => ({ ...m, photos: keepSavedPhotos(m.photos) })),
        marketOffers: s.marketOffers,
        threadsByPersona: s.threadsByPersona,
        favorites: s.favorites,
        favoritesByPersona: s.favoritesByPersona,
        settings: s.settings,
        pairCountsThisWeek: s.pairCountsThisWeek,
        challenges: s.challenges,
        marketplace: s.marketplace,
        packs: s.packs,
        safePods: s.safePods,
        taxiGroups: s.taxiGroups,
        jobs: s.jobs,
        jobApplications: s.jobApplications,
        savedJobsByPersona: s.savedJobsByPersona,
        waslBoxes: s.waslBoxes,
        laCiteAlerts: s.laCiteAlerts,
        studentsRedirectedToday: s.studentsRedirectedToday,
        wastePreventedDaToday: s.wastePreventedDaToday,
        wholesalePools: s.wholesalePools,
        etuBusReservations: s.etuBusReservations,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<WaslState>;
        return {
          ...currentState,
          ...persisted,
          etuBusReservations: persisted.etuBusReservations ?? {},
          wholesalePools:
            persisted.wholesalePools && persisted.wholesalePools.length > 0
              ? persisted.wholesalePools
              : structuredClone(INITIAL_WHOLESALE_POOLS),
        };
      },
    },
  ),
);
