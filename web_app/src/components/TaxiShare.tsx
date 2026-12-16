import { useEffect, useMemo, useState } from "react";
import { Check, Info, MessageCircle, Plus, ShieldCheck, Users, X } from "lucide-react";
import { GO_ZONES, routeKm, taxiFareDa, taxiShareDa } from "../data/routes";
import { displayFirstName } from "../data/people";
import { findTaxiMatches, useWaslStore } from "../store/useWaslStore";
import type { TaxiGroup } from "../types/wasl";
import { Avatar } from "./AppHeader";
import { EmptyState, Portal, formatDa, matchesQuery } from "./ui";

// Shared taxi: students without a car who go to the same place at the same time split one taxi or VTC.
// The fare of a taxi is the same for one passenger or four, so every extra student lowers everyone's price.

function PriceLadder({ fareDa, members }: { fareDa: number; members: number }) {
  return (
    <div className="grid grid-cols-4 gap-1.5" aria-label="Prix par personne selon le nombre d’étudiants">
      {[1, 2, 3, 4].map((n) => {
        const reached = n <= members;
        return (
          <div key={n} className={`rounded-xl px-1 py-1.5 text-center ${reached ? "bg-go-deep text-white" : "bg-sand text-muted"}`}>
            <div className="text-[11px] leading-none">{n === 1 ? "Seul" : `À ${n}`}</div>
            <div className="mt-1 text-sm font-bold tabular-nums">{taxiShareDa(fareDa, n)}</div>
          </div>
        );
      })}
    </div>
  );
}

function GroupCard({ group }: { group: TaxiGroup }) {
  const persona = useWaslStore((s) => s.personas[s.activePersonaId]);
  const joinTaxiGroup = useWaslStore((s) => s.joinTaxiGroup);
  const leaveTaxiGroup = useWaslStore((s) => s.leaveTaxiGroup);
  const confirmTaxiGroup = useWaslStore((s) => s.confirmTaxiGroup);
  const startThread = useWaslStore((s) => s.startThread);

  const n = group.members.length;
  const mine = group.members.some((m) => m.id === persona?.id);
  const isOrganizer = group.organizerId === persona?.id;
  const full = n >= group.seatsTotal;
  const share = taxiShareDa(group.fareDa, n);
  const saved = Math.max(0, group.fareDa - share);

  return (
    <article className="w-card space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-bold text-ink">
            {group.originZone} → {group.destinationZone}
          </h3>
          <p className="mt-0.5 text-sm text-muted tabular-nums">
            Départ {group.departureTime} · {group.distanceKm} km · organisé par {displayFirstName(group.organizerName)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-lg font-bold tabular-nums text-ink">{formatDa(share)}</div>
          <div className="text-xs text-muted tabular-nums">
            <span className="line-through">{formatDa(group.fareDa)}</span> en solo
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center">
          {group.members.map((m, i) => (
            <span key={m.id} className={i > 0 ? "-ml-2" : ""} title={m.name}>
              <Avatar name={m.name} size={28} />
            </span>
          ))}
          {Array.from({ length: group.seatsTotal - n }).map((_, i) => (
            <span key={`e${i}`} className="-ml-2 flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-line bg-white text-muted">
              <Plus className="h-3 w-3" />
            </span>
          ))}
          <span className="ml-2 text-sm font-semibold text-ink tabular-nums">
            {n}/{group.seatsTotal}
          </span>
        </div>
        <div className="flex flex-wrap justify-end gap-1.5">
          {group.bnatSafe && (
            <span className="inline-flex items-center gap-1 rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-semibold text-leaf-deep">
              <ShieldCheck className="h-3 w-3" /> Bnat-Safe
            </span>
          )}
          {group.status === "ordered" && <span className="rounded-full bg-night px-2.5 py-1 text-xs font-semibold text-white">Taxi commandé</span>}
        </div>
      </div>

      <PriceLadder fareDa={group.fareDa} members={n} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted tabular-nums">
          {saved > 0 ? `Chacun économise ${formatDa(saved)}` : "Plus il y a d’étudiants, moins c’est cher"}
        </p>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {!isOrganizer && (
            <button
              type="button"
              aria-label={`Écrire à ${group.organizerName}`}
              title={`Écrire à ${group.organizerName}`}
              onClick={() =>
                startThread(
                  displayFirstName(group.organizerName),
                  { kind: "ride", title: `Taxi partagé ${group.originZone} → ${group.destinationZone}, ${group.departureTime}` },
                  "Bonjour, je vais au même endroit. On partage le taxi ?",
                )
              }
              className="flex h-8 w-8 items-center justify-center rounded-full text-leaf-deep hover:bg-leaf-soft"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
          )}
          {mine && !isOrganizer && group.status === "open" && (
            <button type="button" onClick={() => leaveTaxiGroup(group.id)} className="w-btn w-btn-ghost px-3 py-1.5 text-sm">
              Quitter
            </button>
          )}
          {isOrganizer && group.status === "open" && (
            <>
              <button type="button" onClick={() => leaveTaxiGroup(group.id)} className="w-btn w-btn-ghost px-3 py-1.5 text-sm">
                Annuler
              </button>
              <button type="button" disabled={n < 2} onClick={() => confirmTaxiGroup(group.id)} className="w-btn w-btn-go px-3.5 py-1.5 text-sm">
                {n < 2 ? "En attente d’un autre étudiant" : "Je commande le taxi"}
              </button>
            </>
          )}
          {!mine && (
            <button
              type="button"
              disabled={full || group.status === "ordered" || (group.bnatSafe && persona?.gender !== "F")}
              onClick={() => joinTaxiGroup(group.id)}
              className="w-btn w-btn-go px-3.5 py-1.5 text-sm"
            >
              {full ? "Complet" : group.bnatSafe && persona?.gender !== "F" ? "Étudiantes" : "Rejoindre"}
            </button>
          )}
          {mine && !isOrganizer && (
            <span className="inline-flex items-center gap-1 rounded-full bg-go-soft px-3 py-1.5 text-sm font-bold text-go-deep">
              <Check className="h-4 w-4" /> Dans le groupe
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

/** Sheet to say where you are going: shows the students already going there, or lets you start a group. */
export function TaxiRequestSheet({ onClose }: { onClose: () => void }) {
  const persona = useWaslStore((s) => s.personas[s.activePersonaId]);
  const taxiGroups = useWaslStore((s) => s.taxiGroups);
  const createTaxiGroup = useWaslStore((s) => s.createTaxiGroup);
  const joinTaxiGroup = useWaslStore((s) => s.joinTaxiGroup);

  const [origin, setOrigin] = useState<string>(GO_ZONES[0]);
  const [destination, setDestination] = useState<string>(GO_ZONES[1]);
  const [time, setTime] = useState("16:10");
  const [women, setWomen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const km = routeKm(origin, destination);
  const fare = taxiFareDa(km);
  const matches = useMemo(
    () => (origin === destination ? [] : findTaxiMatches(taxiGroups, destination, time, origin).filter((g) => !g.members.some((m) => m.id === persona?.id))),
    [taxiGroups, destination, time, origin, persona?.id],
  );
  const field = "w-input";

  return (
    <Portal>
      <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Partager un taxi">
        <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
              <Users className="h-5 w-5 text-go-deep" /> Partager un taxi
            </h2>
            <button type="button" onClick={onClose} aria-label="Fermer" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 overflow-y-auto p-5">
            <p className="rounded-2xl bg-sand px-4 py-3 text-sm text-body">
              Un taxi ou un Yassir coûte le même prix à 1 ou à 4. Dis où tu vas : on te montre les étudiants qui font le même trajet pour partager la course.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Départ</span>
                <select value={origin} onChange={(e) => setOrigin(e.target.value)} className={field}>
                  {GO_ZONES.map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Arrivée</span>
                <select value={destination} onChange={(e) => setDestination(e.target.value)} className={field}>
                  {GO_ZONES.map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Heure de départ</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={field} />
            </label>
            {persona?.gender === "F" && (
              <label className="flex items-start gap-3 text-sm text-body">
                <input type="checkbox" checked={women} onChange={(e) => setWomen(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#047857]" />
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-leaf-deep" /> Bnat-Safe : groupe réservé aux étudiantes
                </span>
              </label>
            )}

            {origin === destination ? (
              <p className="text-sm font-semibold text-alert">Choisis deux endroits différents.</p>
            ) : (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-ink tabular-nums">
                  {matches.length > 0
                    ? `${matches.length} groupe${matches.length > 1 ? "s" : ""} vont aussi à ${destination} vers ${time}`
                    : `Personne d’autre pour l’instant à ${destination} vers ${time}`}
                </h3>
                {matches.map((g) => (
                  <div key={g.id} className="flex items-center justify-between gap-3 rounded-2xl border border-line p-3">
                    <div className="min-w-0 text-sm">
                      <p className="font-bold text-ink tabular-nums">
                        {g.departureTime} · {g.members.length}/{g.seatsTotal} étudiants
                      </p>
                      <p className="text-muted tabular-nums">
                        {formatDa(taxiShareDa(g.fareDa, g.members.length + 1))} chacun si tu rejoins · avec {displayFirstName(g.organizerName)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={g.bnatSafe && persona?.gender !== "F"}
                      onClick={() => {
                        joinTaxiGroup(g.id);
                        onClose();
                      }}
                      className="w-btn w-btn-go shrink-0 px-3.5 py-1.5 text-sm"
                    >
                      Rejoindre
                    </button>
                  </div>
                ))}
                <div className="rounded-2xl bg-go-soft p-4">
                  <p className="text-sm text-go-deep">Taxi estimé pour {km} km</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{formatDa(fare)} seul</p>
                  <p className="mt-1 text-sm text-muted tabular-nums">
                    À 2 : {formatDa(taxiShareDa(fare, 2))} · à 3 : {formatDa(taxiShareDa(fare, 3))} · à 4 : {formatDa(taxiShareDa(fare, 4))} chacun
                  </p>
                </div>
              </div>
            )}

            <p className="flex items-start gap-2 text-xs text-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Prix estimés pour la démo. Le taxi est un vrai taxi ou VTC : l’organisateur le commande et chacun lui verse sa part au départ.
            </p>
          </div>

          <div className="border-t border-line p-5">
            <button
              type="button"
              disabled={origin === destination}
              onClick={() => {
                if (createTaxiGroup({ origin, destination, time, bnatSafe: women })) onClose();
              }}
              className="w-btn w-btn-go w-full px-4 py-3 text-sm"
            >
              {matches.length > 0 ? "Créer mon propre groupe" : "Créer ma demande"}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

export function TaxiShareView({ onRequest }: { onRequest: () => void }) {
  const taxiGroups = useWaslStore((s) => s.taxiGroups);
  const bnatSafeMode = useWaslStore((s) => s.bnatSafeMode);
  const query = useWaslStore((s) => s.query);
  const personaId = useWaslStore((s) => s.activePersonaId);

  const [filter, setFilter] = useState<"all" | "mine" | "free">("all");
  const visible = taxiGroups
    .filter((g) => (!bnatSafeMode || g.bnatSafe) && matchesQuery(query, g.originZone, g.destinationZone, g.organizerName))
    .filter((g) => (filter === "mine" ? g.members.some((m) => m.id === personaId) : filter === "free" ? g.status === "open" && g.members.length < g.seatsTotal : true))
    .sort((a, b) => a.departureTime.localeCompare(b.departureTime));

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-go-soft p-5">
        <p className="text-sm font-semibold text-go-deep">Pas de voiture ?</p>
        <p className="mt-1 text-lg font-bold text-ink">Un taxi coûte le même prix à 1 ou à 4 : partage-le.</p>
        <p className="mt-1 text-sm text-body">Trouve des étudiants qui vont au même endroit, au même moment, et divisez la course.</p>
        <button type="button" onClick={onRequest} className="w-btn w-btn-go mt-3 px-4 py-2.5 text-sm">
          <Users className="h-4 w-4" /> Je cherche un taxi à partager
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-tag-row min-w-0 flex-1">
          {[
            { id: "all", label: "Tous les groupes" },
            { id: "free", label: "Places libres" },
            { id: "mine", label: "Mes groupes" },
          ].map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id as typeof filter)} aria-pressed={filter === f.id} className="w-chip">
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-sm font-medium text-muted tabular-nums">
          {visible.length} {visible.length > 1 ? "groupes" : "groupe"}
        </span>
      </div>

      {visible.length === 0 ? (
        <EmptyState>Aucun groupe pour l’instant. Crée ta demande, d’autres étudiants te rejoindront.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visible.map((g) => (
            <GroupCard key={g.id} group={g} />
          ))}
        </div>
      )}
    </div>
  );
}
