import { useEffect, useState } from "react";
import { Briefcase, Info, X } from "lucide-react";
import { JOB_KINDS } from "../data/jobs";
import { useWaslStore } from "../store/useWaslStore";
import type { JobKind } from "../types/wasl";
import { Portal } from "./ui";

const inThirtyDays = () => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

/** Sheet to publish an offer. Employers publish for themselves; the admin publishes on behalf of a company (paid service). */
export function JobForm({ onClose, onBehalf = false }: { onClose: () => void; onBehalf?: boolean }) {
  const publishJob = useWaslStore((s) => s.publishJob);
  const [company, setCompany] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<JobKind>("stage");
  const [city, setCity] = useState("Oran");
  const [duration, setDuration] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [deadline, setDeadline] = useState(inThirtyDays());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const valid =
    title.trim().length >= 4 && city.trim().length >= 2 && description.trim().length >= 10 && Boolean(deadline) && (!onBehalf || company.trim().length >= 2);

  const submit = () => {
    if (!valid) return;
    const ok = publishJob({
      title,
      kind,
      city,
      duration,
      description,
      requirements: requirements.split("\n"),
      deadline,
      employerName: onBehalf ? company : undefined,
    });
    if (ok) onClose();
  };
  const field = "w-input";

  return (
    <Portal>
      <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Publier une offre">
        <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
              <Briefcase className="h-5 w-5 text-leaf-deep" /> {onBehalf ? "Publier pour une entreprise" : "Publier une offre"}
            </h2>
            <button type="button" onClick={onClose} aria-label="Fermer" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 overflow-y-auto p-5">
            {onBehalf && (
              <>
                <p className="rounded-2xl bg-sand px-4 py-3 text-sm text-body">
                  Une entreprise sans compte nous envoie son offre : Wasl la publie à sa place. C’est un service payant, facturé à l’entreprise (tarif à définir).
                </p>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-ink">Nom de l’entreprise</span>
                  <input value={company} onChange={(e) => setCompany(e.target.value)} maxLength={60} className={field} placeholder="Par exemple : Société exemple" />
                </label>
              </>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Intitulé de l’offre</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} className={field} placeholder="Par exemple : Stage en marketing digital" />
            </label>

            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-ink">Type</legend>
              <div className="flex flex-wrap gap-2">
                {JOB_KINDS.map((k) => (
                  <button key={k.id} type="button" onClick={() => setKind(k.id)} aria-pressed={kind === k.id} className="w-chip">
                    {k.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Ville</span>
                <input value={city} onChange={(e) => setCity(e.target.value)} maxLength={40} className={field} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Durée</span>
                <input value={duration} onChange={(e) => setDuration(e.target.value)} maxLength={30} className={field} placeholder="3 mois" />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Description</span>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={400} rows={4} className={field} placeholder="Ce que l’étudiant fera, avec qui, où." />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Profil recherché (une ligne par critère)</span>
              <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)} maxLength={240} rows={3} className={field} placeholder={"L3 ou M1 en gestion\nBonne expression écrite"} />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">Dernier jour pour postuler</span>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={field} />
            </label>

            <p className="flex items-start gap-2 text-xs text-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Démonstration : l’offre reste sur cet appareil. Le prix de la publication n’est pas encore fixé.
            </p>
          </div>

          <div className="border-t border-line p-5">
            <button type="button" disabled={!valid} onClick={submit} className="w-btn w-btn-primary w-full px-4 py-3 text-sm">
              Publier l’offre
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
