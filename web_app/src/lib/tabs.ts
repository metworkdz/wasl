import type { TabKey } from "../types/wasl";

/** The five pages of the bottom menu, left to right. They sit side by side and can be swiped. */
export const DOCK_TABS: TabKey[] = ["home", "waslstay", "waslgo", "waslbox", "market"];

export const DOCK_LABELS: Record<string, string> = {
  home: "Accueil",
  waslstay: "Séjours",
  waslgo: "Trajets",
  waslbox: "Paniers",
  market: "Marketplace",
};
