import { Lock } from "lucide-react";
import { TIER_LABEL, type BadgeProgress, type BadgeTier } from "../lib/badges";

const TIER_STYLE: Record<BadgeTier, { ring: string; bg: string; fg: string }> = {
  bronze: { ring: "ring-bronze/30", bg: "bg-bronze-soft", fg: "text-bronze" },
  silver: { ring: "ring-silver/30", bg: "bg-silver-soft", fg: "text-silver" },
  gold: { ring: "ring-gold/40", bg: "bg-gold-soft", fg: "text-gold" },
};

export function BadgeMedal({ badge, size = "md" }: { badge: BadgeProgress; size?: "sm" | "md" }) {
  const { def, tier, next, value } = badge;
  const Icon = def.icon;
  const style = tier ? TIER_STYLE[tier] : null;
  const dim = size === "sm" ? "h-12 w-12" : "h-16 w-16";
  const icon = size === "sm" ? "h-5 w-5" : "h-7 w-7";
  const prevAt = tier ? def.steps.find((s) => s.tier === tier)!.at : 0;
  const pct = next ? Math.min(100, Math.round(((value - prevAt) / (next.at - prevAt)) * 100)) : 100;

  if (size === "sm") {
    return (
      <span
        title={`${def.name}${tier ? ` · ${TIER_LABEL[tier]}` : ""}`}
        className={`flex ${dim} items-center justify-center rounded-full ring-4 ${
          style ? `${style.bg} ${style.fg} ${style.ring}` : "bg-sand text-muted ring-sand-deep"
        }`}
      >
        <Icon className={icon} />
      </span>
    );
  }

  return (
    <div className="flex flex-col items-center rounded-3xl border border-line p-4 text-center">
      <span
        className={`relative flex ${dim} items-center justify-center rounded-full ring-4 ${
          style ? `${style.bg} ${style.fg} ${style.ring}` : "bg-sand text-[#a3a3a3] ring-sand-deep"
        }`}
      >
        <Icon className={icon} />
        {!tier && (
          <span className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-white ring-1 ring-line">
            <Lock className="h-3 w-3 text-muted" />
          </span>
        )}
      </span>
      <p className="mt-3 text-sm font-bold text-ink">{def.name}</p>
      <p className={`text-xs font-semibold ${style ? style.fg : "text-muted"}`}>{tier ? TIER_LABEL[tier] : "À débloquer"}</p>
      <p className="mt-1.5 min-h-8 text-xs text-muted">{def.describe(next ? next.at : value)}</p>
      {next && (
        <div className="mt-2 w-full">
          <div className="w-bar">
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-[11px] text-muted tabular-nums">
            {def.unit === "DA" ? `${value.toLocaleString("fr-FR")} / ${next.at.toLocaleString("fr-FR")} DA` : `${value} / ${next.at}`} ·{" "}
            {TIER_LABEL[next.tier]}
          </p>
        </div>
      )}
    </div>
  );
}
