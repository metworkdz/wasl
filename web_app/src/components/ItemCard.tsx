import { MARKET_FALLBACK } from "../data/photos";
import { Plus } from "lucide-react";
import { useWaslStore } from "../store/useWaslStore";
import type { MarketItem } from "../types/wasl";
import { Avatar } from "./AppHeader";
import { FavoriteButton } from "./cards";
import { Illustration, type Scene, type Tone } from "./Illustration";
import { Photo } from "./Photo";
import { formatDa } from "./ui";

// Marketplace listing card, shared by the Marketplace page and the Home rail (kept apart so the page can load on demand).

export function ItemArt({ item, className }: { item: MarketItem; className: string }) {
  const [scene, tone] = (MARKET_FALLBACK[item.category] ?? ["basket", "sand"]) as [Scene, Tone];
  return <Photo src={item.photos[0]} alt={item.title} className={className} fallback={<Illustration scene={scene} tone={tone} className={className} />} />;
}

/** True when the seller is a Wasl Plus member (a real demo account, or a seeded Plus seller). */
export function useSellerIsPlus(item: MarketItem): boolean {
  return useWaslStore((s) => (item.ownerId ? Boolean(s.personas[item.ownerId]?.plus) : Boolean(item.plusSeller)));
}

/** Small gold plus sign shown next to the name of a Wasl Plus seller. */
export function PlusMark({ className = "" }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Membre Wasl Plus"
      title="Membre Wasl Plus"
      className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-plus text-ink shadow-[inset_0_0_0_1px_rgba(138,100,16,0.3)] ${className}`}
    >
      <Plus className="h-3 w-3" strokeWidth={3.5} />
    </span>
  );
}

export function ItemCard({ item, onOpen }: { item: MarketItem; onOpen: () => void }) {
  const plus = useSellerIsPlus(item);
  return (
    <article className="group cursor-pointer" onClick={onOpen}>
      <div className="relative aspect-[4/3.4] overflow-hidden rounded-2xl bg-sand">
        <ItemArt item={item} className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]" />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          <span className="flex flex-wrap gap-1">
            <span className="w-pill">{item.condition}</span>
            {plus && !item.sold && <span className="w-plus-badge">À la une</span>}
          </span>
          <FavoriteButton id={item.id} label={item.title} />
        </div>
        {item.sold && (
          <div className="absolute inset-0 flex items-center justify-center bg-night/55">
            <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-ink">Vendu</span>
          </div>
        )}
      </div>
      <h3 className="mt-3 line-clamp-1 text-[15px] leading-snug font-bold text-ink">{item.title}</h3>
      <p className="mt-0.5 text-[17px] font-bold tabular-nums text-ink">{formatDa(item.priceDa)}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
        <Avatar name={item.sellerName} size={20} />
        <span className="truncate">
          {item.sellerName} · {item.zone} · {item.postedLabel}
        </span>
        {plus && <PlusMark />}
      </p>
    </article>
  );
}
