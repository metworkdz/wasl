// market = student-to-student resale (Marketplace). coins = coins balance, how to earn them and the
// partner rewards. messages = inbox. progress = level and points details, plus = Wasl Plus.
// pools = Achats groupés (wholesale group buying).
export type TabKey =
  | "home"
  | "profile"
  | "progress"
  | "plus"
  | "waslgo"
  | "waslbox"
  | "waslstay"
  | "pools"
  | "budget"
  | "jobs"
  | "market"
  | "coins"
  | "messages"
  | "lacite";
export type ViewMode = "student" | "admin";

export interface XpLedgerEntry {
  id: string;
  action: string;
  label: string;
  xpDelta: number;
  coinsDelta: number;
  peerId: string;
  timestamp: string;
}

export interface Persona {
  id: string;
  name: string;
  roleLabel: string;
  gender: "F" | "M";
  verifiedId: boolean;
  hasMobilityVouch: boolean;
  safetyStrikes: number;
  xp: number;
  coins: number;
  dailyCoinsEarned: number;
  weeklyCoinsEarned: number;
  distinctPeers: number;
  showUpRate: number;
  bourseSavedDa: number;
  vtcSpendMonthDa: number;
  snacksSpendMonthDa: number;
  grocerySpendMonthDa: number;
  daysSinceBourse: number;
  isAdmin: boolean;
  xpLedger: XpLedgerEntry[];
  /** Wasl Plus subscription (1 500 DA / month). Null when not subscribed. */
  plus?: { since: string; passCode: string } | null;
  /** Car of a student who offers carpool rides (set when publishing a first ride). */
  vehicle?: string | null;
  /** Employer account: publishes internships, jobs and scholarships and sees the applications. */
  isEmployer?: boolean;
}

export type JobKind = "stage" | "emploi" | "alternance" | "bourse";

/** An internship, job, work-study place or scholarship shown in Emplois & stages. */
export interface JobOffer {
  id: string;
  /** Persona id when the employer has an account in the demo. */
  employerId?: string;
  employerName: string;
  title: string;
  kind: JobKind;
  city: string;
  /** For example "3 mois" or "CDI". */
  duration: string;
  description: string;
  requirements: string[];
  /** Last day to apply, ISO date. */
  deadline: string;
  postedLabel: string;
  /** The employer posted it with their own account, or Wasl posted it for them (paid service). */
  publishedBy: "employer" | "wasl";
  open: boolean;
}

export interface JobApplication {
  id: string;
  offerId: string;
  applicantId: string;
  applicantName: string;
  at: number;
}

export interface AppSettings {
  notifications: boolean;
  basketReminders: boolean;
  solidarityDefault: boolean;
  largeText: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
}

/** A listing in the student Marketplace (students sell used goods to each other, in cash, hand to hand). */
export interface MarketItem {
  id: string;
  title: string;
  category: string;
  priceDa: number;
  condition: "Neuf" | "Très bon état" | "Bon état" | "À réparer";
  sellerName: string;
  /** Persona id when the item belongs to a demo account (so it shows in "Mes annonces"). */
  ownerId?: string;
  zone: string;
  postedLabel: string;
  description: string;
  photos: string[];
  sold?: boolean;
  /** When the listing was published (ms). Used for the monthly free-listing quota. */
  postedAt?: number;
  /** Wasl Plus sellers: shown first, with an "À la une" tag. */
  featured?: boolean;
  /** Demo sellers who are Plus members (real personas are read from their account). */
  plusSeller?: boolean;
}

/** A buyer's price proposal for a listing. The seller accepts or declines it. */
export interface MarketOffer {
  id: string;
  itemId: string;
  /** Persona id of the seller when the listing belongs to a demo account. */
  sellerId?: string;
  /** Persona id of the buyer when the offer comes from a demo account. */
  buyerId?: string;
  buyerName: string;
  amountDa: number;
  status: "new" | "accepted" | "declined";
  at: number;
}

export interface ChatMessage {
  id: string;
  from: "me" | "them";
  text: string;
  at: number;
}

export interface ChatContext {
  kind: "market" | "stay" | "ride" | "general";
  title: string;
  refId?: string;
}

/** One conversation between the active student and another student. */
export interface ChatThread {
  id: string;
  contact: string;
  context: ChatContext;
  messages: ChatMessage[];
  unread: number;
}

/** A bundle of partner offers bought with coins on the Coins page. */
export interface MarketPack {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
  sponsor: string;
  coinCost: number;
  stockLeft: number;
  scene: string;
  tone: string;
}

export interface CorridorStop {
  id: string;
  name: string;
  zone: string;
  lat: number;
  lng: number;
  capacityThreshold: number;
  initialPings: number;
  saturation: number;
  status: "green" | "amber" | "red";
  redirectTo: string;
}

export interface SafePod {
  id: string;
  title: string;
  mode: "carpool" | "taxi_split" | "minibus";
  driverId: string;
  driverName: string;
  driverGender: "F" | "M";
  driverTrustXp: number;
  bnatSafe: boolean;
  departureTime: string;
  originId: string;
  destinationZone: string;
  faculty: string;
  distanceKm: number;
  fuelCostPerKm: number;
  occupants: number;
  seatsTotal: number;
  seatsFilled: number;
  vtcBaselineDa: number;
  cappedShareDa: number;
  lat: number;
  lng: number;
  joined?: boolean;
  noShow?: boolean;
  /** Ledger entry created when the seat was booked, so a cancel can undo it exactly. */
  joinEntryId?: string;
  /** Car shown on rides published by a student (for example "Dacia Logan grise"). */
  vehicle?: string;
}

/** Students who share one taxi or VTC to the same place. The fare is the same for 1 or 4 people, so the more the cheaper. */
export interface TaxiGroup {
  id: string;
  organizerId: string;
  organizerName: string;
  organizerGender: "F" | "M";
  originZone: string;
  destinationZone: string;
  distanceKm: number;
  departureTime: string;
  seatsTotal: number;
  /** Everyone in the group, organizer included. */
  members: Array<{ id: string; name: string }>;
  /** Women-only group (Bnat-Safe). */
  bnatSafe: boolean;
  /** Estimated fare of the whole car. */
  fareDa: number;
  status: "open" | "ordered";
}

export interface WaslBoxDrop {
  id: string;
  vendorName: string;
  type: "bakery" | "resto_u";
  itemSummary: string;
  retailDa: number;
  ecoPriceDa: number;
  csrPriceDa: number;
  boxesLeft: number;
  pickupWindow: string;
  lat: number;
  lng: number;
  /** Personas who already reserved this basket today (one basket each). */
  claimedBy?: string[];
}

export interface WaslStayHost {
  id: string;
  title: string;
  hostName: string;
  legalCategory: string;
  pricePerNightDa: number;
  hotelBaselineDa: number;
  bnatSafeVerified: boolean;
  walkMinutesToTram: number;
  purposeTags: string[];
  hostRating: number;
  hostReviews: number;
  safetyChecklist: string[];
  lat: number;
  lng: number;
  /** Universal search tags (see STAY_FEATURES). Shown only in the search tool, never on cards. */
  features?: string[];
  description?: string;
  /** e.g. "1 lit · salle de bain partagée" */
  rooms?: string;
  /** Cover pictures as [scene, tone] pairs (fallback when a photo is missing). */
  art?: Array<[string, string]>;
  /** Pictures uploaded by the host (object URLs). Without them, demo photos are used. */
  photos?: string[];
  /** Persona id when a demo student hosts this stay (so it shows in Host mode). */
  ownerId?: string;
  /** A paused listing is hidden from the guest feed. */
  paused?: boolean;
}

/** What a student hosts: the listing details chosen in the publish wizard, plus the host dashboard state. */
export interface HostListing {
  stayId: string;
  type: string;
  zone: string;
  walk: string;
  beds: string;
  audience: "all" | "women";
  maxNights: number;
  amenities: string[];
  rules: string[];
  photos: string[];
  title: string;
  description: string;
  /** Visible in the guest feed. */
  live: boolean;
  /** Days (0 = today) the host cannot welcome anyone. */
  blockedDays: number[];
}

/** A stay request received by a host. */
export interface StayRequest {
  id: string;
  stayId: string;
  /** Persona id of the host. */
  hostId: string;
  guestName: string;
  guestId?: string;
  nights: number;
  startInDays: number;
  purpose: string;
  note: string;
  status: "pending" | "accepted" | "declined";
  at: number;
}

export interface LaCiteAlert {
  id: string;
  category: string;
  location: string;
  description: string;
  confirmations: number;
  requiredQuorum: number;
  status: "PENDING" | "VERIFIED";
  minutesAgo: number;
  lat: number;
  lng: number;
  /** Persona who sent the report: they cannot confirm their own report. */
  reporterId?: string;
  /** Personas who already confirmed, so nobody counts twice. */
  confirmedBy?: string[];
}

export interface WaslChallenge {
  id: string;
  track: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardCoins: number;
  rewardXp: number;
  badge: string;
  claimed: boolean;
}

export interface MarketplaceReward {
  id: string;
  tier: number;
  tierLabel: string;
  title: string;
  sponsor: string;
  coinCost: number;
  stockLeft: number;
  driverHostOnly: boolean;
  zeroStigmaQr: boolean;
}

export interface ForecastResponse {
  p10: number;
  p50: number;
  p90: number;
  waste_dzd: number;
  trigger_ecodrop: boolean;
  xai_reasons: string[];
  latency_ms: number;
  engine: string;
}

export interface CoachResponse {
  headline?: string;
  nudge?: string;
  cta_label?: string;
  cta_tab?: TabKey;
  title?: string;
  bullets?: string[];
  cached: boolean;
  pii_stripped: boolean;
  latency_ms: number;
}

export interface TrustStatus {
  rankLabel: "Bour'oum" | "Djami'i" | "Délégué" | "Major de Promo" | "Ancien";
  nextRankLabel: string | null;
  nextRankXp: number | null;
  tier: 0 | 1 | 2;
  frozen: boolean;
  canRequestWaslStay: boolean;
  unlockedVia: "earned" | "mobility_vouch" | "locked";
  lockReasons: string[];
}

export type WholesaleCategory = "courses" | "petit_dej" | "examens" | "hygiene";

export type WholesaleIconKey = "wheat" | "droplet" | "fish" | "coffee" | "apple" | "package" | "sparkles";

export interface WholesaleItemLine {
  name: string;
  iconKey: WholesaleIconKey;
  soloQty: string;
  poolQty: string;
  bonusLabel: string;
}

export interface WholesalePool {
  id: string;
  title: string;
  category: WholesaleCategory;
  organizerName: string;
  organizerId?: string;
  pickupSpot: string;
  deadlineLabel: string;
  shareDa: number;
  retailValueDa: number;
  discountPct: number;
  targetMembers: number;
  currentMembers: number;
  joinedBy: string[];
  joinedContributions?: Record<string, number>;
  items: WholesaleItemLine[];
}

export interface RankedPoolScore {
  poolId: string;
  score: number;
  urgencyTag: string | null;
}

export type StayReasonCategory = "examens" | "stage" | "soutenance" | "urgence";

export interface StayReasonCheckResult {
  approved: boolean;
  priority: "high" | "normal" | "blocked";
  hostSummary: string;
  feedback: string;
  latencyMs: number;
}

export type LivingMode = "cite_u" | "famille" | "coloc";

export interface PricePredictionItem {
  id: string;
  name: string;
  retailDa: number;
  waslDa: number;
  trendLabel: string;
  actionLabel: string;
  tab: TabKey;
  category: "gros" | "food" | "transport";
}

export interface AdvisorChatReply {
  reply: string;
  suggested_tab?: TabKey | null;
  cta_label?: string | null;
  model?: string;
  cached: boolean;
  pii_stripped: boolean;
  latency_ms: number;
}
