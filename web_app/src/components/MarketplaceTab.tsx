import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Camera, Check, ChevronLeft, ChevronRight, HandCoins, MapPin, MessageCircle, Plus, Store, Tag, X } from "lucide-react";
import { MARKET_CATEGORIES, MARKET_CONDITIONS, MARKET_SEED, MARKET_ZONES } from "../data/market";
import { FREE_LISTINGS_PER_MONTH } from "../data/catalog";
import { countListingsThisMonth, useWaslStore } from "../store/useWaslStore";
import type { MarketItem, MarketOffer } from "../types/wasl";
import { Avatar } from "./AppHeader";
import { ItemArt, ItemCard, PlusMark, useSellerIsPlus } from "./ItemCard";
import { Photo } from "./Photo";
import { EmptyState, FlipPanel, ModeSwitch, PageIntro, Portal, formatDa, matchesQuery } from "./ui";

// Marketplace: students sell used goods (shoes, blankets, laptops, phones, books...) to other students,
// cheaper than new, paid in cash hand to hand on campus. Coins and partner rewards live on the Coins page.

function OfferRow({ offer, item, onAnswer }: { offer: MarketOffer; item?: MarketItem; onAnswer: (accept: boolean) => void }) {
  if (!item) return null;
  const gap = Math.round((1 - offer.amountDa / item.priceDa) * 100);
  return (
    <li className="flex flex-wrap items-center gap-3 p-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={offer.buyerName} size={44} />
        <div className="min-w-0">
          <p className="text-sm text-body">
            <span className="font-bold text-ink">{offer.buyerName}</span> propose pour <span className="font-semibold">{item.title}</span>
          </p>
          <p className="text-sm tabular-nums">
            <span className="font-bold text-ink">{da(offer.amountDa)}</span>
            <span className="text-muted"> · {gap > 0 ? `−${gap} % sur ${da(item.priceDa)}` : `prix demandé ${da(item.priceDa)}`} · {ago(offer.at)}</span>
          </p>
        </div>
      </div>
      {offer.status === "new" ? (
        <div className="flex gap-2">
          <button type="button" onClick={() => onAnswer(true)} className="w-btn w-btn-primary px-3.5 py-1.5 text-sm">
            <Check className="h-4 w-4" /> Accepter
          </button>
          <button type="button" onClick={() => onAnswer(false)} className="w-btn w-btn-ghost px-3.5 py-1.5 text-sm">
            Refuser
          </button>
        </div>
      ) : (
        <span className={`w-pill ${offer.status === "accepted" ? "bg-leaf-soft text-leaf-deep" : "border border-line text-muted"}`}>{offer.status === "accepted" ? "Acceptée" : "Refusée"}</span>
      )}
    </li>
  );
}

const ago = (at: number) => {
  const m = Math.round((Date.now() - at) / 60_000);
  if (m < 1) return "à l’instant";
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60);
  return h < 24 ? `il y a ${h} h` : h < 48 ? "hier" : `il y a ${Math.round(h / 24)} j`;
};
const da = (n: number) => `${n.toLocaleString("fr-FR")} DA`;

function ItemSheet({ item, onClose }: { item: MarketItem; onClose: () => void }) {
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const startThread = useWaslStore((s) => s.startThread);
  const markItemSold = useWaslStore((s) => s.markItemSold);
  const removeMarketItem = useWaslStore((s) => s.removeMarketItem);
  const makeOffer = useWaslStore((s) => s.makeOffer);
  const myOffer = useWaslStore((s) => s.marketOffers.find((o) => o.itemId === item.id && o.buyerId === s.activePersonaId));
  const [index, setIndex] = useState(0);
  const [offering, setOffering] = useState(false);
  const [amount, setAmount] = useState("");
  const mine = item.ownerId === activePersonaId;
  const sellerPlus = useSellerIsPlus(item);
  const photos = item.photos.length ? item.photos : [""];
  const amountNum = Number(amount.replace(/\s/g, ""));
  const validOffer = amountNum > 0 && amountNum < item.priceDa;
  const quick = [10, 20, 30].map((pc) => ({ pc, value: Math.round((item.priceDa * (1 - pc / 100)) / 50) * 50 }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Portal>
      <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={item.title}>
        <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
          <div className="overflow-y-auto">
            <div className="relative">
              <div onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto bg-sand [scrollbar-width:none]">
                {photos.map((src, i) => (
                  <div key={i} className="h-full w-full shrink-0 snap-start">
                    <Photo src={src} alt={item.title} className="h-full w-full" fallback={<ItemArt item={{ ...item, photos: [] }} className="h-full w-full" />} />
                  </div>
                ))}
              </div>
              <button type="button" onClick={onClose} aria-label="Fermer" className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow">
                <X className="h-4 w-4" />
              </button>
              {photos.length > 1 && (
                <span className="absolute right-3 bottom-3 rounded-full bg-night/80 px-2.5 py-1 text-xs font-semibold text-white">
                  {index + 1} / {photos.length}
                </span>
              )}
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-2xl font-bold tabular-nums text-ink">{formatDa(item.priceDa)}</p>
                <h2 className="mt-1 text-xl font-bold text-ink">{item.title}</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="w-pill border border-line">{item.condition}</span>
                  <span className="w-pill border border-line">
                    <Tag className="h-3 w-3" /> {item.category}
                  </span>
                  <span className="w-pill border border-line">
                    <MapPin className="h-3 w-3" /> {item.zone}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 border-y border-line py-4">
                <Avatar name={item.sellerName} size={48} />
                <div className="flex-1">
                  <p className="flex items-center gap-1.5 text-[15px] font-bold text-ink">
                    {item.sellerName} {mine && <span className="text-xs font-semibold text-muted">(toi)</span>}
                    {sellerPlus && <PlusMark />}
                    <BadgeCheck className="h-4 w-4 text-leaf" aria-label="Carte étudiante vérifiée" />
                  </p>
                  <p className="text-sm text-muted">Étudiant(e) vérifié(e) · publié {item.postedLabel}</p>
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-body">{item.description}</p>

              <div className="rounded-2xl bg-sand p-4 text-sm text-body">
                <p className="font-semibold text-ink">Remise en main propre</p>
                <p className="mt-0.5">Retrouvez-vous sur le campus, dans un lieu fréquenté. Vérifie l’objet avant de payer. Pas de paiement à l’avance.</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-line px-5 py-3">
            {!mine && myOffer && (
              <p className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${myOffer.status === "accepted" ? "bg-leaf-soft text-leaf-deep" : myOffer.status === "declined" ? "bg-sand text-body" : "bg-sun-soft text-ink"}`}>
                <HandCoins className="h-4 w-4 shrink-0" />
                {myOffer.status === "new" && `Ton offre de ${da(myOffer.amountDa)} attend la réponse du vendeur.`}
                {myOffer.status === "accepted" && `Offre de ${da(myOffer.amountDa)} acceptée. Fixe le rendez-vous dans Messages.`}
                {myOffer.status === "declined" && `Offre de ${da(myOffer.amountDa)} refusée. Tu peux en proposer une autre.`}
              </p>
            )}
            {!mine && offering && (
              <div className="space-y-3 rounded-2xl bg-sand p-4">
                <p className="text-sm font-semibold text-ink">Ton offre, en dinars</p>
                <div className="flex flex-wrap gap-1.5">
                  {quick.map((q) => (
                    <button key={q.pc} type="button" onClick={() => setAmount(String(q.value))} aria-pressed={amountNum === q.value} className="w-chip">
                      −{q.pc} % · {da(q.value)}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
                    inputMode="numeric"
                    placeholder={`Moins de ${da(item.priceDa)}`}
                    aria-label="Montant de ton offre en dinars"
                    className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2.5 text-sm tabular-nums focus:border-ink focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!validOffer}
                    onClick={() => {
                      makeOffer(item.id, amountNum);
                      setOffering(false);
                      setAmount("");
                    }}
                    className="w-btn w-btn-primary px-4 py-2.5 text-sm"
                  >
                    Envoyer
                  </button>
                </div>
                <p className="text-xs text-muted">Le vendeur accepte ou refuse. Tu paies en main propre, jamais à l’avance.</p>
              </div>
            )}
            <div className="flex gap-3">
              {mine ? (
                <>
                  <button type="button" disabled={item.sold} onClick={() => markItemSold(item.id)} className="w-btn w-btn-primary flex-1 px-4 py-3 text-sm">
                    {item.sold ? "Déjà vendu" : "Marquer comme vendu"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      removeMarketItem(item.id);
                      onClose();
                    }}
                    className="w-btn w-btn-ghost px-4 py-3 text-sm"
                  >
                    Retirer
                  </button>
                </>
              ) : (
                <>
                  {!item.sold && myOffer?.status !== "accepted" && (
                    <button type="button" onClick={() => setOffering((v) => !v)} aria-expanded={offering} className="w-btn w-btn-ghost px-4 py-3 text-sm">
                      <HandCoins className="h-4 w-4" /> Faire une offre
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      startThread(item.sellerName, { kind: "market", title: item.title, refId: item.id }, `Salam ${item.sellerName}, ton annonce « ${item.title} » est toujours disponible ?`);
                    }}
                    className="w-btn w-btn-primary flex-1 px-4 py-3 text-sm"
                  >
                    <MessageCircle className="h-4 w-4" /> Contacter {item.sellerName}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}

function SellForm({ onClose }: { onClose: () => void }) {
  const addMarketItem = useWaslStore((s) => s.addMarketItem);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const persona = useWaslStore((s) => s.personas[s.activePersonaId]);
  const used = useWaslStore((s) => countListingsThisMonth(s.marketItems, s.activePersonaId));
  const isPlus = Boolean(persona?.plus);
  const left = Math.max(0, FREE_LISTINGS_PER_MONTH - used);
  const quotaReached = !isPlus && left === 0;
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(MARKET_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<MarketItem["condition"]>("Bon état");
  const [zone, setZone] = useState(MARKET_ZONES[0]);
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const priceNum = Number(price);
  const valid = !quotaReached && title.trim().length >= 3 && Number.isFinite(priceNum) && priceNum > 0;
  // Demo: with no upload, the listing borrows a sample picture from the same category.
  const samplePhoto = MARKET_SEED.find((m) => m.category === category)?.photos[0];

  const publish = () => {
    if (!valid) return;
    const ok = addMarketItem({
      title: title.trim(),
      category,
      priceDa: Math.round(priceNum),
      condition,
      zone,
      description: description.trim() || "Remise en main propre sur le campus.",
      photos: photos.length ? photos : samplePhoto ? [samplePhoto] : [],
    });
    if (ok) onClose();
  };

  const field = "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none";

  return (
    <Portal>
      <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Publier un objet">
        <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-lg font-bold text-ink">Publier un objet</h2>
            <button type="button" onClick={onClose} aria-label="Fermer" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-5 overflow-y-auto p-5">
            {isPlus ? (
              <p className="flex items-center gap-2 rounded-2xl bg-plus-soft px-4 py-3 text-sm font-semibold text-plus-deep">
                <PlusMark /> Wasl Plus : annonces illimitées, mises à la une.
              </p>
            ) : (
              <div className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm ${quotaReached ? "bg-alert-soft text-alert" : "bg-sand text-ink"}`}>
                <span className="font-semibold">
                  {quotaReached
                    ? `Tes ${FREE_LISTINGS_PER_MONTH} annonces gratuites de ce mois sont utilisées.`
                    : `Il te reste ${left} annonce${left > 1 ? "s" : ""} gratuite${left > 1 ? "s" : ""} ce mois-ci.`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setActiveTab("plus");
                  }}
                  className="font-bold underline underline-offset-4"
                >
                  Annonces illimitées avec Wasl Plus
                </button>
              </div>
            )}
            <div>
              <p className="mb-2 text-sm font-semibold text-ink">Photos</p>
              <div className="grid grid-cols-3 gap-2">
                {photos.map((src, i) => (
                  <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-sand">
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button type="button" aria-label="Retirer la photo" onClick={() => setPhotos(photos.filter((_, k) => k !== i))} className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {photos.length < 3 && (
                  <button type="button" onClick={() => fileRef.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line text-xs font-semibold text-muted hover:border-ink hover:text-ink">
                    <Camera className="h-5 w-5" /> Ajouter
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setPhotos((p) => [...p, URL.createObjectURL(f)].slice(0, 3));
                  e.target.value = "";
                }}
              />
              {photos.length === 0 && <p className="mt-1.5 text-xs text-muted">Sans photo, une image d’exemple de la catégorie est utilisée pour la démo.</p>}
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Titre</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. Baskets blanches, pointure 41" className={field} maxLength={70} />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Catégorie</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
                  {MARKET_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Prix (DA)</span>
                <input value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="2 500" className={field} />
              </label>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-ink">État</p>
              <div className="flex flex-wrap gap-2">
                {MARKET_CONDITIONS.map((c) => (
                  <button key={c} type="button" onClick={() => setCondition(c)} aria-pressed={condition === c} className="w-chip">
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-ink">Où se retrouver ?</p>
              <div className="flex flex-wrap gap-2">
                {MARKET_ZONES.map((z) => (
                  <button key={z} type="button" onClick={() => setZone(z)} aria-pressed={zone === z} className="w-chip">
                    {z}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Description (facultatif)</span>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Dis-en plus : marque, taille, défauts éventuels…" className={field} maxLength={240} />
            </label>
          </div>
          <div className="border-t border-line px-5 py-3">
            <button type="button" disabled={!valid} onClick={publish} className="w-btn w-btn-primary w-full px-4 py-3 text-sm">
              Publier l’annonce
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

export function MarketplaceTab() {
  const marketItems = useWaslStore((s) => s.marketItems);
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const query = useWaslStore((s) => s.query);
  const markItemSold = useWaslStore((s) => s.markItemSold);
  const removeMarketItem = useWaslStore((s) => s.removeMarketItem);
  const marketOffers = useWaslStore((s) => s.marketOffers);
  const answerOffer = useWaslStore((s) => s.answerOffer);

  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const [category, setCategory] = useState("Tous");
  const [openId, setOpenId] = useState<string | null>(null);
  const [selling, setSelling] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  const open = marketItems.find((m) => m.id === openId) ?? null;
  const mine = marketItems.filter((m) => m.ownerId === activePersonaId);
  const forSale = marketItems.filter((m) => !m.sold);
  const list = forSale.filter(
    (m) => m.ownerId !== activePersonaId && (category === "Tous" || m.category === category) && matchesQuery(query, m.title, m.category, m.sellerName, m.zone, m.description),
  );
  // Wasl Plus sellers are featured: they come first (the sort keeps the usual order inside each group).
  const isPlusSeller = (m: MarketItem) => (m.ownerId ? Boolean(personas[m.ownerId]?.plus) : Boolean(m.plusSeller));
  list.sort((a, b) => Number(isPlusSeller(b)) - Number(isPlusSeller(a)));
  const activeMine = mine.filter((m) => !m.sold).length;
  const soldMine = mine.filter((m) => m.sold);
  // An item sold through an accepted offer counts for the agreed amount, otherwise for its asking price.
  const earned = soldMine.reduce((a, m) => a + (marketOffers.find((o) => o.itemId === m.id && o.status === "accepted")?.amountDa ?? m.priceDa), 0);
  const myIds = new Set(mine.map((m) => m.id));
  const receivedOffers = marketOffers.filter((o) => myIds.has(o.itemId)).sort((a, b) => b.at - a.at);
  const pendingOffers = receivedOffers.filter((o) => o.status === "new").length;

  const scrollChips = (dir: 1 | -1) => railRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });

  return (
    <div className="space-y-6">
      <PageIntro brand="market" title="Marketplace" tag={mode === "sell" ? "Mode vendeur" : undefined} subtitle="Achète et vends entre étudiants sur le campus, remis en main propre.">
        {mode === "buy" && (
          <button type="button" onClick={() => setSelling(true)} className="w-btn w-btn-dark">
            <Plus className="h-4 w-4" /> Vendre un objet
          </button>
        )}
      </PageIntro>

      <ModeSwitch
        label="Mode du Marketplace"
        value={mode}
        onChange={setMode}
        options={[
          { key: "buy", label: "Acheter", icon: Store },
          { key: "sell", label: "Vendre", icon: Tag, badge: pendingOffers },
        ]}
      />

      <FlipPanel modeKey={mode}>
      {mode === "buy" ? (
        <>
          <div className="flex items-center gap-2">
            <div ref={railRef} className="w-tag-row flex-1">
              {["Tous", ...MARKET_CATEGORIES].map((c) => (
                <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c} className="w-chip">
                  {c}
                </button>
              ))}
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <button type="button" onClick={() => scrollChips(-1)} aria-label="Catégories précédentes" className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white hover:border-[#cfccc4]">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => scrollChips(1)} aria-label="Catégories suivantes" className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white hover:border-[#cfccc4]">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          {list.length === 0 ? (
            <EmptyState>Aucune annonce ne correspond. Essaie une autre catégorie ou publie la tienne.</EmptyState>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
              {list.map((item) => (
                <ItemCard key={item.id} item={item} onOpen={() => setOpenId(item.id)} />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-3 gap-3">
            {[
              ["Annonces en ligne", String(activeMine)],
              ["Objets vendus", String(soldMine.length)],
              ["Encaissé", da(earned)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-sand p-4">
                <p className="text-lg font-bold tabular-nums text-ink">{value}</p>
                <p className="text-xs text-muted">{label}</p>
              </div>
            ))}
          </div>

          <section aria-labelledby="offers-title">
            <h2 id="offers-title" className="mb-3 text-xl font-bold text-ink">
              Offres reçues {pendingOffers > 0 && <span className="ml-1 rounded-full bg-leaf-deep px-2 py-0.5 text-xs font-bold text-white">{pendingOffers} à traiter</span>}
            </h2>
            {receivedOffers.length === 0 ? (
              <p className="rounded-2xl bg-sand px-5 py-8 text-center text-sm text-muted">Aucune offre pour le moment. Quand un étudiant te propose un prix, tu pourras l’accepter ou le refuser ici.</p>
            ) : (
              <ul className="w-card divide-y divide-line">
                {receivedOffers.map((o) => (
                  <OfferRow key={o.id} offer={o} item={marketItems.find((m) => m.id === o.itemId)!} onAnswer={(ok) => answerOffer(o.id, ok)} />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="listings-title">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="listings-title" className="text-xl font-bold text-ink">Mes annonces</h2>
              <button type="button" onClick={() => setSelling(true)} className="w-btn w-btn-dark px-4 py-2 text-sm">
                <Plus className="h-4 w-4" /> Vendre un objet
              </button>
            </div>
            {mine.length === 0 ? (
              <EmptyState>
                <p>Tu n’as aucune annonce pour le moment.</p>
                <button type="button" onClick={() => setSelling(true)} className="w-btn w-btn-primary mt-4">
                  Publier mon premier objet
                </button>
              </EmptyState>
            ) : (
              <ul className="w-card divide-y divide-line">
                {mine.map((m) => (
                  <li key={m.id} className="flex flex-wrap items-center gap-3 p-4">
                    <button type="button" onClick={() => setOpenId(m.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <ItemArt item={m} className="h-16 w-16 shrink-0 rounded-xl" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-ink">{m.title}</span>
                        <span className="block text-sm tabular-nums text-body">{da(m.priceDa)}</span>
                        <span className="block text-xs text-muted">
                          {m.zone} · {m.postedLabel}
                          {m.sold ? " · vendu" : ""}
                        </span>
                      </span>
                    </button>
                    <div className="flex gap-2">
                      <button type="button" disabled={m.sold} onClick={() => markItemSold(m.id)} className="w-btn w-btn-primary px-3.5 py-1.5 text-sm">
                        {m.sold ? "Vendu" : "Marquer vendu"}
                      </button>
                      <button type="button" onClick={() => removeMarketItem(m.id)} className="w-btn w-btn-ghost px-3.5 py-1.5 text-sm">
                        Retirer
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl bg-sand p-5 text-sm text-body">
            <h2 className="text-base font-bold text-ink">Comment vendre en sécurité</h2>
            <ul className="mt-2 space-y-1.5">
              <li>Remise en main propre sur le campus, dans un lieu fréquenté (Porte 1 USTO, bibliothèque).</li>
              <li>Paiement en espèces à la remise. Ne demande jamais d’argent à l’avance.</li>
              <li>Réponds aux offres rapidement : une annonce active reste en tête de liste.</li>
            </ul>
          </section>
        </div>
      )}
      </FlipPanel>

      {open && <ItemSheet item={open} onClose={() => setOpenId(null)} />}
      {selling && <SellForm onClose={() => setSelling(false)} />}
    </div>
  );
}
