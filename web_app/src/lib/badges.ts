import {
  BadgeCheck,
  Car,
  Home,
  Leaf,
  Megaphone,
  Navigation,
  PiggyBank,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Persona } from "../types/wasl";

/**
 * Badges are derived, never stored: every badge is a pure function of the student's
 * activity ledger and profile. On a real backend the same functions run over the event
 * log, so a badge can always be recomputed and audited, and adding a badge never needs
 * a data migration.
 */

export type BadgeTier = "bronze" | "silver" | "gold";

export interface ActivityStats {
  rides: number;
  drives: number;
  baskets: number;
  reports: number;
  stays: number;
  challenges: number;
  peers: number;
  savedDa: number;
  verified: number;
}

export interface BadgeDef {
  id: string;
  name: string;
  category: "Trajets" | "Repas" | "Séjours" | "Communauté" | "Confiance";
  icon: LucideIcon;
  /** What one unit means, used in the progress text: "3 / 5 trajets". */
  unit: string;
  describe: (target: number) => string;
  metric: (s: ActivityStats) => number;
  /** Thresholds for bronze, silver, gold. A one-step badge has a single gold threshold. */
  steps: Array<{ tier: BadgeTier; at: number }>;
}

export interface BadgeProgress {
  def: BadgeDef;
  value: number;
  tier: BadgeTier | null;
  next: { tier: BadgeTier; at: number } | null;
}

const count = (p: Persona, ...actions: string[]) => p.xpLedger.filter((e) => actions.includes(e.action)).length;

export function computeStats(p: Persona): ActivityStats {
  return {
    rides: count(p, "safepod_join", "safepod_ride"),
    drives: count(p, "safepod_drive"),
    baskets: count(p, "waslbox_claim"),
    reports: count(p, "lacite_verified"),
    stays: count(p, "host_stay_4plus", "stay_rated_good", "stay_rated_ok"),
    challenges: count(p, "challenge_reward"),
    peers: p.distinctPeers,
    savedDa: p.bourseSavedDa,
    verified: p.verifiedId ? 1 : 0,
  };
}

const ladder = (b: number, s: number, g: number): BadgeDef["steps"] => [
  { tier: "bronze", at: b },
  { tier: "silver", at: s },
  { tier: "gold", at: g },
];

export const BADGES: BadgeDef[] = [
  {
    id: "verified",
    name: "Étudiant vérifié",
    category: "Confiance",
    icon: BadgeCheck,
    unit: "carte",
    describe: () => "Carte étudiante vérifiée",
    metric: (s) => s.verified,
    steps: [{ tier: "gold", at: 1 }],
  },
  {
    id: "rider",
    name: "Covoitureur",
    category: "Trajets",
    icon: Car,
    unit: "trajets",
    describe: (n) => (n === 1 ? "Ton premier trajet partagé" : `${n} trajets partagés comme passager`),
    metric: (s) => s.rides,
    steps: ladder(1, 5, 20),
  },
  {
    id: "captain",
    name: "Capitaine de route",
    category: "Trajets",
    icon: Navigation,
    unit: "trajets conduits",
    describe: (n) => (n === 1 ? "Conduis ton premier trajet" : `${n} trajets conduits pour d’autres étudiants`),
    metric: (s) => s.drives,
    steps: ladder(1, 4, 12),
  },
  {
    id: "anti-gaspi",
    name: "Anti-gaspi",
    category: "Repas",
    icon: Leaf,
    unit: "paniers",
    describe: (n) => (n === 1 ? "Sauve ton premier panier" : `${n} paniers sauvés de la poubelle`),
    metric: (s) => s.baskets,
    steps: ladder(1, 5, 15),
  },
  {
    id: "neighbour",
    name: "Bon voisin",
    category: "Séjours",
    icon: Home,
    unit: "séjours",
    describe: (n) => (n === 1 ? "Ton premier séjour" : `${n} séjours sans incident`),
    metric: (s) => s.stays,
    steps: ladder(1, 3, 8),
  },
  {
    id: "voice",
    name: "Voix de la résidence",
    category: "Communauté",
    icon: Megaphone,
    unit: "signalements",
    describe: (n) => (n === 1 ? "Un problème confirmé par d’autres" : `${n} problèmes confirmés par d’autres étudiants`),
    metric: (s) => s.reports,
    steps: ladder(1, 3, 10),
  },
  {
    id: "network",
    name: "Réseau",
    category: "Communauté",
    icon: Users,
    unit: "étudiants",
    describe: (n) => `${n} étudiants différents rencontrés`,
    metric: (s) => s.peers,
    steps: ladder(2, 5, 15),
  },
  {
    id: "saver",
    name: "Économe",
    category: "Confiance",
    icon: PiggyBank,
    unit: "DA",
    describe: (n) => `${n.toLocaleString("fr-FR")} DA économisés`,
    metric: (s) => s.savedDa,
    steps: ladder(1000, 3000, 8000),
  },
  {
    id: "challenger",
    name: "Relève les défis",
    category: "Communauté",
    icon: Trophy,
    unit: "défis",
    describe: (n) => (n === 1 ? "Termine ton premier défi" : `${n} défis de la semaine terminés`),
    metric: (s) => s.challenges,
    steps: ladder(1, 3, 10),
  },
];

export function evaluateBadges(p: Persona): BadgeProgress[] {
  const stats = computeStats(p);
  return BADGES.map((def) => {
    const value = def.metric(stats);
    const reached = def.steps.filter((st) => value >= st.at);
    return {
      def,
      value,
      tier: reached.length ? reached[reached.length - 1].tier : null,
      next: def.steps.find((st) => value < st.at) ?? null,
    };
  });
}

/** Earned badge keys like "rider:silver", used to detect new unlocks. */
export function earnedKeys(p: Persona): string[] {
  return evaluateBadges(p)
    .filter((b) => b.tier)
    .map((b) => `${b.def.id}:${b.tier}`);
}

export const TIER_LABEL: Record<BadgeTier, string> = { bronze: "Bronze", silver: "Argent", gold: "Or" };

/** How points (trust, never spent) and coins (spendable) are earned. Mirrors the store's grants. */
export const POINT_RULES: Array<{ action: string; points: number; coins: number }> = [
  { action: "Compléter ton profil", points: 10, coins: 0 },
  { action: "Vérifier ta carte étudiante", points: 30, coins: 0 },
  { action: "Conduire un trajet partagé", points: 15, coins: 25 },
  { action: "Prendre un trajet partagé", points: 8, coins: 10 },
  { action: "Récupérer un panier anti-gaspi", points: 5, coins: 12 },
  { action: "Signalement confirmé par 3 étudiants", points: 10, coins: 10 },
  { action: "Accueillir un étudiant (note 4 ★ ou plus)", points: 30, coins: 80 },
];

export const PENALTIES: Array<{ action: string; points: number }> = [
  { action: "Absent à un trajet réservé", points: -15 },
  { action: "Faux signalement", points: -20 },
  { action: "Séjour noté moins de 3 ★", points: -40 },
];
