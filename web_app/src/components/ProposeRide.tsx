import { useEffect, useState } from "react";
import { Car, Info, ShieldCheck, X } from "lucide-react";
import { GO_ZONES, fuelSharePerPerson, routeKm, taxiFareDa } from "../data/routes";
import { useWaslStore } from "../store/useWaslStore";
import { Portal, formatDa } from "./ui";

/** Sheet where a student with a car offers a ride. Riders and driver split the fuel cost: nobody profits. */
export function ProposeRide({ onClose }: { onClose: () => void }) {
  const persona = useWaslStore((s) => s.personas[s.activePersonaId]);
  const publishRide = useWaslStore((s) => s.publishRide);

  const [origin, setOrigin] = useState<string>(GO_ZONES[0]);
  const [destination, setDestination] = useState<string>(GO_ZONES[1]);
  const [time, setTime] = useState("16:30");
  const [seats, setSeats] = useState(3);
  const [vehicle, setVehicle] = useState(persona?.vehicle ?? "");
  const [licence, setLicence] = useState(Boolean(persona?.vehicle));
  const [women, setWomen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const km = routeKm(origin, destination);
  const share = fuelSharePerPerson(km, seats);
  const alone = taxiFareDa(km);
  const valid = origin !== destination && /^\d{2}:\d{2}$/.test(time) && vehicle.trim().length >= 3 && licence;
  const field = "w-input";

  const submit = () => {
    if (!valid) return;
    if (publishRide({ origin, destination, time, seats, vehicle, bnatSafe: women })) onClose();
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Proposer un trajet">
        <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
              <Car className="h-5 w-5 text-go-deep" /> Proposer un trajet
            </h2>
            <button type="button" onClick={onClose} aria-label="Fermer" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 overflow-y-auto p-5">
            <p className="rounded-2xl bg-sand px-4 py-3 text-sm text-body">
              Tu as une voiture et tu fais déjà ce trajet ? Prends d’autres étudiants avec toi : <b>les frais d’essence sont partagés</b> entre tous, toi compris.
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
            {origin === destination && <p className="-mt-3 text-sm font-semibold text-alert">Choisis deux endroits différents.</p>}

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Heure de départ</span>
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={field} />
              </label>
              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold text-ink">Places pour les étudiants</legend>
                <div className="flex gap-2">
                  {[1, 2, 3, 4].map((n) => (
                    <button key={n} type="button" onClick={() => setSeats(n)} aria-pressed={seats === n} className="w-chip min-w-0 flex-1 justify-center !px-0 tabular-nums">
                      {n}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Ta voiture</span>
              <input value={vehicle} onChange={(e) => setVehicle(e.target.value)} maxLength={40} placeholder="Par exemple : Dacia Logan grise" className={field} />
            </label>

            <label className="flex items-start gap-3 text-sm text-body">
              <input type="checkbox" checked={licence} onChange={(e) => setLicence(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#047857]" />
              <span>J’ai un permis valide et une assurance pour ce véhicule. Wasl vérifie ces documents avant ton premier départ.</span>
            </label>

            {persona?.gender === "F" && (
              <label className="flex items-start gap-3 text-sm text-body">
                <input type="checkbox" checked={women} onChange={(e) => setWomen(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#047857]" />
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-leaf-deep" /> Bnat-Safe : trajet réservé aux étudiantes
                </span>
              </label>
            )}

            <div className="rounded-2xl bg-go-soft p-4">
              <p className="text-sm text-go-deep">Frais d’essence partagés · {km} km environ</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-ink">
                {formatDa(share)} <span className="text-sm font-semibold text-muted">par personne, toi compris</span>
              </p>
              <p className="mt-1 text-sm text-muted tabular-nums">
                Un taxi seul coûterait environ {formatDa(alone)}. Le prix couvre l’essence, jamais un bénéfice (loi 01-13).
              </p>
            </div>

            <p className="flex items-start gap-2 text-xs text-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Distances et prix estimés pour la démo. Tu gagnes aussi des points et des pièces quand tu proposes un trajet.
            </p>
          </div>

          <div className="border-t border-line p-5">
            <button type="button" disabled={!valid} onClick={submit} className="w-btn w-btn-go w-full px-4 py-3 text-sm">
              Publier le trajet
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
