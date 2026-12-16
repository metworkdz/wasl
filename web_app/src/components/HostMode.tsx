import { useState } from "react";
import { BadgeCheck, CalendarDays, Check, Eye, HeartHandshake, Lock, Pencil, ShieldCheck, Sparkles } from "lucide-react";
import { stayPhotos } from "../data/photos";
import { useWaslStore } from "../store/useWaslStore";
import type { StayRequest } from "../types/wasl";
import { Avatar } from "./AppHeader";
import { HostWizard } from "./HostWizard";
import { Photo } from "./Photo";

const dayLabel = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
};
const range = (r: StayRequest) => {
  const a = dayLabel(r.startInDays).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  const b = dayLabel(r.startInDays + r.nights - 1).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  return r.nights > 1 ? `du ${a} au ${b}` : `le ${a}`;
};
const ago = (at: number) => {
  const m = Math.round((Date.now() - at) / 60_000);
  if (m < 60) return `il y a ${Math.max(1, m)} min`;
  const h = Math.round(m / 60);
  return h < 24 ? `il y a ${h} h` : "hier";
};

/** Host mode of the Séjours page: my listing, availability, requests. */
export function HostMode({ onPreview }: { onPreview: (stayId: string) => void }) {
  const persona = useWaslStore((s) => s.personas[s.activePersonaId]);
  const listing = useWaslStore((s) => s.hostListings[s.activePersonaId]);
  const stay = useWaslStore((s) => s.waslStays.find((x) => x.id === s.hostListings[s.activePersonaId]?.stayId));
  const allRequests = useWaslStore((s) => s.stayRequests);
  const requests = allRequests.filter((r) => r.hostId === persona.id);
  const setHostLive = useWaslStore((s) => s.setHostLive);
  const toggleBlockedDay = useWaslStore((s) => s.toggleBlockedDay);
  const answerStayRequest = useWaslStore((s) => s.answerStayRequest);
  const [wizard, setWizard] = useState(false);

  const canHost = persona.verifiedId && persona.xp >= 100 && persona.distinctPeers >= 2;

  if (!canHost) {
    return (
      <section className="rounded-3xl bg-sand p-6">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
          <div className="flex-1">
            <h2 className="text-lg font-bold text-ink">Accueillir, c’est à partir du niveau 2</h2>
            <p className="mt-1 text-sm text-body">Un hôte doit être connu et fiable. Il te manque encore :</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center gap-2">
                {persona.verifiedId ? <Check className="h-4 w-4 text-leaf-deep" /> : <Lock className="h-4 w-4 text-muted" />} Carte étudiante vérifiée
              </li>
              <li>
                <span className="flex items-center justify-between gap-2">
                  <span>Points de confiance</span>
                  <span className="font-bold tabular-nums">{persona.xp} / 100</span>
                </span>
                <span className="mt-1 block h-2 overflow-hidden rounded-full bg-sand-deep">
                  <span className="block h-full rounded-full bg-leaf" style={{ width: `${Math.min(100, persona.xp)}%` }} />
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Étudiants rencontrés</span>
                <span className="font-bold tabular-nums">{persona.distinctPeers} / 2</span>
              </li>
            </ul>
            <p className="mt-3 text-sm text-muted">Partage des trajets et récupère des paniers pour gagner des points.</p>
          </div>
        </div>
      </section>
    );
  }

  if (!listing || !stay) {
    return (
      <div className="space-y-5">
        <section className="space-y-5 rounded-3xl bg-sand p-6">
          <div>
            <h2 className="max-w-[22ch] text-2xl leading-tight font-bold text-ink">Accueille un étudiant de passage</h2>
            <p className="mt-2 max-w-prose text-[15px] text-body">Une chambre libre, un canapé-lit ? Aide un étudiant qui passe un examen ou un stage à Oran. C’est gratuit pour lui, et tu gagnes la confiance du campus.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              [BadgeCheck, "Étudiants vérifiés", "Chaque demande vient d’un étudiant à la carte contrôlée."],
              [Sparkles, "Des points de confiance", "Un séjour bien noté fait monter ton niveau et ouvre des avantages."],
              [HeartHandshake, "Toujours gratuit", "Tu n’as ni prix à fixer ni paiement à gérer."],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof Sparkles;
              return (
                <div key={title as string} className="rounded-2xl bg-white p-4 text-sm text-body">
                  <p className="mb-1 flex items-center gap-2 font-bold text-ink">
                    <I className="h-4 w-4 text-leaf-deep" /> {title as string}
                  </p>
                  {text as string}
                </div>
              );
            })}
          </div>
          <button type="button" onClick={() => setWizard(true)} className="w-btn w-btn-dark">
            Publier mon logement
          </button>
        </section>
        {wizard && <HostWizard onClose={() => setWizard(false)} />}
      </div>
    );
  }

  const pending = requests.filter((r) => r.status === "pending");
  const answered = requests.filter((r) => r.status !== "pending");
  const days = Array.from({ length: 14 }, (_, i) => i);

  return (
    <div className="space-y-8">
      <section className="w-card flex flex-wrap items-center gap-4 p-4 sm:p-5" aria-label="Mon logement">
        <Photo src={stayPhotos(stay)[0]} alt="" className="h-20 w-20 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1 basis-48">
          <h2 className="text-lg font-bold text-ink">{stay.title}</h2>
          <p className="text-sm text-muted">
            {listing.type} · {listing.zone}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-body">
            {stay.bnatSafeVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-bnat-soft px-2 py-0.5 text-bnat">
                <ShieldCheck className="h-3 w-3" /> Bnat-Safe
              </span>
            )}
            <span className={`rounded-full px-2 py-0.5 ${listing.live ? "bg-leaf-soft text-leaf-deep" : "bg-sand text-muted"}`}>{listing.live ? "En ligne" : "En pause"}</span>
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <button type="button" role="switch" aria-checked={listing.live} onClick={() => setHostLive(!listing.live)} className="flex items-center gap-2.5 rounded-full border border-line py-1.5 pr-3.5 pl-1.5 text-sm font-semibold text-ink">
            <span className={`relative h-6 w-11 rounded-full transition-colors ${listing.live ? "bg-leaf" : "bg-[#cfd2ce]"}`}>
              <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${listing.live ? "translate-x-5" : ""}`} />
            </span>
            {listing.live ? "Accepte les demandes" : "En pause"}
          </button>
          <button type="button" onClick={() => setWizard(true)} className="w-btn w-btn-ghost px-3.5 py-2 text-sm">
            <Pencil className="h-4 w-4" /> Modifier
          </button>
          <button type="button" onClick={() => onPreview(stay.id)} className="w-btn w-btn-ghost px-3.5 py-2 text-sm">
            <Eye className="h-4 w-4" /> Aperçu
          </button>
        </div>
      </section>

      <section aria-labelledby="req-title">
        <h2 id="req-title" className="mb-3 text-xl font-bold text-ink">
          Demandes reçues {pending.length > 0 && <span className="ml-1 rounded-full bg-leaf-deep px-2 py-0.5 text-xs font-bold text-white">{pending.length} à traiter</span>}
        </h2>
        {requests.length === 0 ? (
          <p className="rounded-2xl bg-sand px-5 py-8 text-center text-sm text-muted">Aucune demande pour le moment. Quand un étudiant veut dormir chez toi, tu pourras répondre ici.</p>
        ) : (
          <ul className="w-card divide-y divide-line">
            {[...pending, ...answered].map((r) => {
              const clash = r.status === "pending" && Array.from({ length: r.nights }, (_, i) => r.startInDays + i).some((d) => listing.blockedDays.includes(d));
              return (
                <li key={r.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <Avatar name={r.guestName} size={44} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-body">
                        <span className="font-bold text-ink">{r.guestName}</span> · {r.nights} nuit{r.nights > 1 ? "s" : ""} · <span className="text-muted">{ago(r.at)}</span>
                      </p>
                      <p className="text-sm font-semibold text-ink">
                        {range(r)} <span className="font-normal text-muted">· {r.purpose}</span>
                      </p>
                      <p className="mt-0.5 text-sm text-muted">{r.note}</p>
                      {clash && <p className="mt-1 text-xs font-semibold text-alert">Une de ces nuits est bloquée dans ton calendrier.</p>}
                    </div>
                  </div>
                  {r.status === "pending" ? (
                    <div className="flex gap-2 pl-14">
                      <button type="button" onClick={() => answerStayRequest(r.id, true)} className="w-btn w-btn-primary px-3.5 py-1.5 text-sm">
                        <Check className="h-4 w-4" /> Accepter
                      </button>
                      <button type="button" onClick={() => answerStayRequest(r.id, false)} className="w-btn w-btn-ghost px-3.5 py-1.5 text-sm">
                        Refuser
                      </button>
                    </div>
                  ) : (
                    <p className="pl-14">
                      <span className={`w-pill ${r.status === "accepted" ? "bg-leaf-soft text-leaf-deep" : "border border-line text-muted"}`}>{r.status === "accepted" ? "Acceptée" : "Refusée"}</span>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="cal-title">
        <h2 id="cal-title" className="mb-1 flex items-center gap-2 text-xl font-bold text-ink">
          <CalendarDays className="h-5 w-5" /> Disponibilités
        </h2>
        <p className="mb-3 text-sm text-muted">Touche un jour pour le bloquer, par exemple quand tu reçois de la famille. Les séjours acceptés se bloquent tout seuls.</p>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((o) => {
            const blocked = listing.blockedDays.includes(o);
            const d = dayLabel(o);
            return (
              <button key={o} type="button" aria-pressed={blocked} onClick={() => toggleBlockedDay(o)} aria-label={`${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} : ${blocked ? "bloqué" : "disponible"}`} className={`flex flex-col items-center gap-0.5 rounded-xl border py-2 text-xs transition-colors ${blocked ? "border-transparent bg-sand text-muted line-through" : "border-line text-muted hover:border-ink"}`}>
                <span>{d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "")}</span>
                <b className={`text-[15px] tabular-nums ${blocked ? "text-muted" : "text-ink"}`}>{d.getDate()}</b>
              </button>
            );
          })}
        </div>
      </section>

      {wizard && <HostWizard initial={listing} onClose={() => setWizard(false)} />}
    </div>
  );
}
