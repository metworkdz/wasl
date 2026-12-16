import { useEffect, useRef } from "react";
import { useWaslStore } from "../store/useWaslStore";
import { BADGES, TIER_LABEL, earnedKeys, type BadgeTier } from "./badges";

/** Watches the active student's ledger and announces any badge tier they just reached. */
export function useBadgeUnlockToasts() {
  const persona = useWaslStore((s) => s.personas[s.activePersonaId]);
  const pushToast = useWaslStore((s) => s.pushToast);
  const seen = useRef<{ id: string; keys: Set<string> } | null>(null);

  useEffect(() => {
    const keys = new Set(earnedKeys(persona));
    const prev = seen.current;
    seen.current = { id: persona.id, keys };
    // First render or a persona switch: remember what they already have, announce nothing.
    if (!prev || prev.id !== persona.id) return;
    for (const key of keys) {
      if (prev.keys.has(key)) continue;
      const [badgeId, tier] = key.split(":");
      const def = BADGES.find((b) => b.id === badgeId);
      if (!def) continue;
      pushToast({
        title: `Nouveau badge : ${def.name} (${TIER_LABEL[tier as BadgeTier]})`,
        detail: "Retrouve-le dans ton profil.",
        tone: "gold",
      });
    }
  }, [persona, pushToast]);
}
