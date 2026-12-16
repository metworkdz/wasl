import { useState } from "react";
import { Check, Heart, Lock, MessageCircle, ShieldCheck, Star } from "lucide-react";
import type { MarketPack, MarketplaceReward, SafePod, WaslBoxDrop, WaslStayHost } from "../types/wasl";
import { useWaslStore } from "../store/useWaslStore";
import { displayFirstName } from "../data/people";
import { BOX_PHOTOS, stayPhotos } from "../data/photos";
import { Avatar } from "./AppHeader";
import { WaslCoinIcon } from "./Brand";
import { BOX_ART, Illustration, PERK_ART, STAY_ART, type Scene, type Tone } from "./Illustration";
import { Photo } from "./Photo";
import { formatDa } from "./ui";

export function FavoriteButton({ id, label }: { id: string; label: string }) {
  const favorites = useWaslStore((s) => s.favorites);
  const toggleFavorite = useWaslStore((s) => s.toggleFavorite);
  const on = favorites.includes(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleFavorite(id);
      }}
      aria-pressed={on}
      aria-label={on ? `Retirer ${label} des favoris` : `Ajouter ${label} aux favoris`}
      className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 transition-transform active:scale-90"
    >
      <Heart className={`h-3.5 w-3.5 ${on ? "fill-[#e5484d] text-[#e5484d]" : "fill-[#8a8a8a] text-[#8a8a8a]"}`} />
    </button>
  );
}

export function BnatSafePill() {
  return (
    <span className="w-pill bg-bnat-soft! text-bnat!">
      <ShieldCheck className="h-3 w-3" /> Bnat-Safe
    </span>
  );
}

function Cover({
  art,
  photo,
  badges,
  favId,
  favLabel,
}: {
  art: [Parameters<typeof Illustration>[0]["scene"], Parameters<typeof Illustration>[0]["tone"]];
  photo?: string;
  badges: React.ReactNode;
  favId: string;
  favLabel: string;
}) {
  const cls = "h-full w-full transition-transform duration-300 group-hover:scale-[1.03]";
  return (
    <div className="relative aspect-[4/3.4] overflow-hidden rounded-2xl bg-sand">
      <Photo src={photo} alt={favLabel} className={cls} fallback={<Illustration scene={art[0]} tone={art[1]} className={cls} />} />
      <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">{badges}</div>
        <FavoriteButton id={favId} label={favLabel} />
      </div>
    </div>
  );
}

/** Swipeable cover pictures with dots (stays). */
function CoverGallery({ art, photos, favId, favLabel }: { art: Array<[Scene, Tone]>; photos?: string[]; favId: string; favLabel: string }) {
  const [index, setIndex] = useState(0);
  const count = photos?.length || art.length;
  return (
    <div className="relative aspect-[4/3] overflow-hidden">
      <div
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {Array.from({ length: count }, (_, i) => {
          const [scene, tone] = art[i % art.length];
          return (
            <div key={i} className="h-full w-full shrink-0 snap-start bg-sand">
              <Photo src={photos?.[i]} alt={favLabel} className="h-full w-full" fallback={<Illustration scene={scene} tone={tone} className="h-full w-full" />} />
            </div>
          );
        })}
      </div>
      <div className="absolute top-3 right-3">
        <FavoriteButton id={favId} label={favLabel} />
      </div>
      {count > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1">
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className={`h-1.5 rounded-full bg-white transition-all ${i === index ? "w-3.5" : "w-1.5 opacity-70"}`} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Stay card: no price (stays are free) and no tags (tags live only in the search tool). */
export function StayCard({ stay, onOpen }: { stay: WaslStayHost; onOpen: () => void }) {
  const art = (stay.art ?? [STAY_ART[stay.id] ?? ["bed", "green"]]) as Array<[Scene, Tone]>;
  return (
    <article className="group w-card cursor-pointer overflow-hidden rounded-3xl!" onClick={onOpen}>
      <CoverGallery art={art} photos={stayPhotos(stay)} favId={stay.id} favLabel={stay.title} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] leading-snug font-bold text-ink">{stay.title}</h3>
          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold tabular-nums text-ink">
            <Star className="h-3.5 w-3.5 fill-ink" /> {stay.hostRating.toFixed(2).replace(".", ",")}
            <span className="font-normal text-muted">({stay.hostReviews})</span>
          </span>
        </div>
        {stay.description && <p className="mt-0.5 line-clamp-1 text-sm text-body">{stay.description}</p>}
        <p className="mt-0.5 text-sm text-muted">{stay.rooms ?? "1 lit"}</p>
        <p className="mt-0.5 text-sm text-muted">
          Chez {stay.hostName} · {stay.walkMinutesToTram} min des transports
        </p>
      </div>
    </article>
  );
}

export function BoxCard({ box, action }: { box: WaslBoxDrop; action?: React.ReactNode }) {
  return (
    <article className="group">
      <Cover
        art={BOX_ART[box.id] ?? ["bread", "yellow"]}
        photo={BOX_PHOTOS[box.id]}
        favId={box.id}
        favLabel={box.vendorName}
        badges={
          <>
            <span className="w-pill text-leaf-deep">Anti-gaspi</span>
            {box.boxesLeft > 0 && box.boxesLeft <= 6 && (
              <span className="w-pill bg-sun-soft! text-gold!">Plus que {box.boxesLeft}</span>
            )}
          </>
        }
      />
      <h3 className="mt-3 text-[15px] font-bold leading-snug text-ink">{box.vendorName}</h3>
      <p className="mt-0.5 text-sm text-muted">{box.itemSummary}</p>
      <p className="mt-0.5 text-sm text-muted">Retrait {box.pickupWindow.replace("–", "à")}</p>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="text-sm">
          <span className="font-bold text-ink">{box.ecoPriceDa === 0 ? "Payé par un partenaire" : formatDa(box.ecoPriceDa)}</span>
          <span className="ml-1.5 text-muted line-through">{box.retailDa} DA</span>
        </p>
        {action}
      </div>
    </article>
  );
}

export function PerkCard({
  perk,
  coins,
  action,
}: {
  perk: MarketplaceReward;
  coins: number;
  action?: React.ReactNode;
}) {
  const unlocked = coins >= perk.coinCost;
  return (
    <article className="group">
      <Cover
        art={PERK_ART[perk.id] ?? ["coffee", "mint"]}
        favId={perk.id}
        favLabel={perk.title}
        badges={
          unlocked ? (
            <span className="w-pill bg-gold-soft! text-gold!">✓ À portée</span>
          ) : (
            <span className="w-pill text-muted">
              <Lock className="h-3 w-3" /> Encore {perk.coinCost - coins} pièces
            </span>
          )
        }
      />
      <h3 className="mt-3 text-[15px] font-bold leading-snug text-ink">{perk.title}</h3>
      <p className="mt-0.5 text-sm text-muted">{perk.sponsor}</p>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-sm">
          <WaslCoinIcon size={15} />
          <span className="font-bold text-ink tabular-nums">{perk.coinCost}</span>
          <span className="text-muted">· {perk.stockLeft} restants</span>
        </p>
        {action}
      </div>
    </article>
  );
}

export function RideCard({ pod, action }: { pod: SafePod; action?: React.ReactNode }) {
  const [from, to] = pod.title.split("->").map((s) => s.trim());
  const seatsLeft = Math.max(0, pod.seatsTotal - pod.seatsFilled);
  const startThread = useWaslStore((s) => s.startThread);
  const canMessage = pod.mode !== "minibus";
  const modeLabel = pod.mode === "carpool" ? "Covoiturage" : pod.mode === "minibus" ? "Navette" : "Taxi partagé";
  const seatsLabel = seatsLeft <= 0 ? "Complet" : `${seatsLeft} ${seatsLeft > 1 ? "places libres" : "place libre"}`;
  return (
    <article className="@container w-card flex items-stretch gap-3 p-3 @sm:gap-4 @sm:p-4">
      {/* The time block stretches to the card's height and widens with the card. */}
      <div className="flex w-[clamp(3.5rem,18%,5.5rem)] shrink-0 flex-col items-center justify-center self-stretch rounded-xl bg-sand px-1 py-2">
        <span className="text-base leading-none font-bold tabular-nums text-ink @md:text-xl">{pod.departureTime}</span>
        <span className="mt-1 text-[11px] text-muted @md:text-xs">Auj.</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-bold text-ink">
              {from} → {to ?? pod.destinationZone}
            </h3>
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm text-muted">
              {canMessage && <Avatar name={pod.driverName} size={20} />}
              <span className="truncate tabular-nums">
                {pod.driverName} · {modeLabel} · {seatsLabel}
              </span>
              {canMessage && (
                <button
                  type="button"
                  aria-label={`Écrire à ${pod.driverName}`}
                  title={`Écrire à ${pod.driverName}`}
                  onClick={() => startThread(displayFirstName(pod.driverName), { kind: "ride", title: pod.title.replace("->", "→") + `, ${pod.departureTime}` }, "Bonjour, il reste une place pour ce trajet ?")}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-leaf-deep hover:bg-leaf-soft"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                </button>
              )}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-lg font-bold tabular-nums text-ink">{formatDa(pod.cappedShareDa)}</div>
            <div className="text-xs tabular-nums text-muted">
              <span className="line-through">{formatDa(pod.vtcBaselineDa)}</span> en solo
            </div>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            {pod.bnatSafe && (
              <span className="inline-flex items-center gap-1 rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-semibold text-leaf-deep">
                <ShieldCheck className="h-3 w-3" /> Bnat-Safe
              </span>
            )}
            <span className="rounded-full border border-line px-2.5 py-1 text-xs font-semibold text-body">
              {pod.vehicle ?? pod.faculty}
            </span>
          </div>
          {action}
        </div>
      </div>
    </article>
  );
}

export function PackCard({ pack, coins, onGet }: { pack: MarketPack; coins: number; onGet: () => void }) {
  const canAfford = coins >= pack.coinCost && pack.stockLeft > 0;
  return (
    <article className="w-card flex h-full flex-col overflow-hidden rounded-3xl!">
      <Illustration scene={pack.scene as Scene} tone={pack.tone as Tone} className="aspect-[16/8] w-full" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-bold text-gold">Pack · {pack.sponsor}</p>
        <h3 className="mt-0.5 text-[17px] font-bold text-ink">{pack.title}</h3>
        <p className="text-sm text-muted">{pack.subtitle}</p>
        <ul className="mt-3 space-y-1">
          {pack.items.map((it) => (
            <li key={it} className="flex items-start gap-2 text-sm text-body">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf-deep" /> {it}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <p className="inline-flex items-center gap-1.5 text-sm">
            <WaslCoinIcon size={15} />
            <span className="font-bold tabular-nums text-ink">{pack.coinCost}</span>
            <span className="text-muted">· {pack.stockLeft} restants</span>
          </p>
          <button type="button" disabled={!canAfford} onClick={onGet} className="w-btn w-btn-gold px-3.5 py-1.5">
            {pack.stockLeft <= 0 ? "Épuisé" : "Obtenir"}
          </button>
        </div>
      </div>
    </article>
  );
}
