import { useEffect, useRef, useState } from "react";
import { Camera, Check, ChevronLeft, Minus, Plus, ShieldCheck, X } from "lucide-react";
import { STAY_FEATURES } from "../data/catalog";
import { HOST_AMENITIES, HOST_BEDS, HOST_RULES, HOST_TYPES, HOST_WALK, HOST_ZONES } from "../data/hosting";
import { useWaslStore } from "../store/useWaslStore";
import type { HostListing } from "../types/wasl";
import { Photo } from "./Photo";
import { Portal } from "./ui";

type Draft = Omit<HostListing, "stayId" | "live" | "blockedDays">;

const STEPS = ["Le logement", "Les conditions", "Les règles", "L’annonce"];

const EMPTY: Draft = {
  type: "",
  zone: "",
  walk: "",
  beds: "Lit simple",
  audience: "all",
  maxNights: 5,
  amenities: ["wifi"],
  rules: ["Non-fumeur"],
  photos: [],
  title: "",
  description: "",
};

const featureLabel = (id: string) => STAY_FEATURES.find((f) => f.id === id)?.label ?? id;

/** Four steps to publish (or edit) a hosted stay. Stays are always free: there is no price field. */
export function HostWizard({ initial, onClose }: { initial?: HostListing; onClose: () => void }) {
  const publishHostListing = useWaslStore((s) => s.publishHostListing);
  const gender = useWaslStore((s) => s.personas[s.activePersonaId]?.gender);
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>(initial ? { ...initial } : EMPTY);
  const [checks, setChecks] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const editing = Boolean(initial);
  const residence = d.type === "Résidence universitaire";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setD((x) => ({ ...x, [key]: value }));
  const toggle = (key: "amenities" | "rules", value: string) => setD((x) => ({ ...x, [key]: x[key].includes(value) ? x[key].filter((v) => v !== value) : [...x[key], value] }));

  const requiredChecks = ["owner", "rules", ...(residence ? ["residence"] : [])];
  const titleOk = d.title.trim().length >= 6;
  const descOk = d.description.trim().length >= 20;
  const checksOk = requiredChecks.every((c) => checks.includes(c));
  const valid = [Boolean(d.type && d.zone && d.walk), Boolean(d.beds), true, titleOk && descOk && checksOk][step];

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const room = 3 - d.photos.length;
    const urls = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, room)
      .map((f) => URL.createObjectURL(f));
    if (urls.length) set("photos", [...d.photos, ...urls]);
  };

  const next = () => {
    if (!valid) return;
    if (step === 0 && !d.title) set("title", `${d.type} près de ${d.zone}`);
    if (step < 3) setStep(step + 1);
    else {
      publishHostListing(d);
      onClose();
    }
  };

  const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button type="button" onClick={onClick} aria-pressed={on} className="w-chip">
      {children}
    </button>
  );

  return (
    <Portal>
      <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={editing ? "Modifier mon logement" : "Publier mon logement"}>
        <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
          <header className="flex items-center gap-3 border-b border-line px-5 py-4">
            <button type="button" onClick={() => (step ? setStep(step - 1) : onClose())} aria-label={step ? "Étape précédente" : "Fermer"} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand">
              {step ? <ChevronLeft className="h-5 w-5" /> : <X className="h-5 w-5" />}
            </button>
            <div className="flex-1">
              <p className="text-xs font-semibold text-muted">
                Étape {step + 1} sur 4 · {STEPS[step]}
              </p>
              <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
                {STEPS.map((_, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-leaf" : "bg-sand-deep"}`} />
                ))}
              </div>
            </div>
          </header>

          <div className="space-y-6 overflow-y-auto px-5 py-5">
            {step === 0 && (
              <>
                <fieldset className="space-y-2">
                  <legend className="text-lg font-bold text-ink">Quel type de logement ?</legend>
                  <div className="grid gap-2">
                    {HOST_TYPES.map((t) => (
                      <button key={t.label} type="button" onClick={() => set("type", t.label)} aria-pressed={d.type === t.label} className={`rounded-2xl border p-3.5 text-left transition-colors ${d.type === t.label ? "border-ink bg-sand" : "border-line hover:border-[#cfccc4]"}`}>
                        <span className="block text-[15px] font-bold text-ink">{t.label}</span>
                        <span className="block text-sm text-muted">{t.hint}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="space-y-2">
                  <legend className="text-lg font-bold text-ink">Dans quel quartier ?</legend>
                  <div className="flex flex-wrap gap-2">
                    {HOST_ZONES.map((z) => (
                      <Chip key={z} on={d.zone === z} onClick={() => set("zone", z)}>
                        {z}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="space-y-2">
                  <legend className="text-lg font-bold text-ink">À quelle distance du tramway ?</legend>
                  <div className="flex flex-wrap gap-2">
                    {HOST_WALK.map((w) => (
                      <Chip key={w.label} on={d.walk === w.label} onClick={() => set("walk", w.label)}>
                        {w.label}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            {step === 1 && (
              <>
                <fieldset className="space-y-2">
                  <legend className="text-lg font-bold text-ink">Quel couchage ?</legend>
                  <div className="flex flex-wrap gap-2">
                    {HOST_BEDS.map((b) => (
                      <Chip key={b} on={d.beds === b} onClick={() => set("beds", b)}>
                        {b}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-lg font-bold text-ink">Nuits maximum</p>
                    <p className="text-sm text-muted">Un séjour dure rarement plus de deux semaines.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => set("maxNights", Math.max(1, d.maxNights - 1))} disabled={d.maxNights <= 1} aria-label="Nuits maximum : moins" className="flex h-8 w-8 items-center justify-center rounded-full border border-line disabled:opacity-40">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-6 text-center font-bold tabular-nums">{d.maxNights}</span>
                    <button type="button" onClick={() => set("maxNights", Math.min(14, d.maxNights + 1))} disabled={d.maxNights >= 14} aria-label="Nuits maximum : plus" className="flex h-8 w-8 items-center justify-center rounded-full border border-line disabled:opacity-40">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <fieldset className="space-y-2">
                  <legend className="text-lg font-bold text-ink">Qui peut te demander ?</legend>
                  <div className="grid gap-2">
                    <button type="button" onClick={() => set("audience", "all")} aria-pressed={d.audience === "all"} className={`rounded-2xl border p-3.5 text-left ${d.audience === "all" ? "border-ink bg-sand" : "border-line"}`}>
                      <span className="block text-[15px] font-bold text-ink">Tous les étudiants vérifiés</span>
                    </button>
                    <button type="button" onClick={() => set("audience", "women")} aria-pressed={d.audience === "women"} disabled={gender !== "F"} className={`rounded-2xl border p-3.5 text-left disabled:opacity-50 ${d.audience === "women" ? "border-ink bg-sand" : "border-line"}`}>
                      <span className="flex items-center gap-1.5 text-[15px] font-bold text-ink">
                        <ShieldCheck className="h-4 w-4 text-bnat" /> Étudiantes uniquement (Bnat-Safe)
                      </span>
                      <span className="block text-sm text-muted">{gender === "F" ? "Ton logement reçoit le badge Bnat-Safe." : "Réservé aux hôtesses."}</span>
                    </button>
                  </div>
                </fieldset>
              </>
            )}

            {step === 2 && (
              <>
                <fieldset className="space-y-2">
                  <legend className="text-lg font-bold text-ink">Ce que tu proposes</legend>
                  <div className="flex flex-wrap gap-2">
                    {HOST_AMENITIES.map((a) => (
                      <Chip key={a} on={d.amenities.includes(a)} onClick={() => toggle("amenities", a)}>
                        {featureLabel(a)}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="space-y-2">
                  <legend className="text-lg font-bold text-ink">Règles de la maison</legend>
                  <div className="flex flex-wrap gap-2">
                    {HOST_RULES.map((r) => (
                      <Chip key={r} on={d.rules.includes(r)} onClick={() => toggle("rules", r)}>
                        {r}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
                <p className="rounded-2xl bg-sand p-4 text-sm text-body">Les séjours sont toujours gratuits pour les étudiants. Tu gagnes des points de confiance à chaque séjour bien noté.</p>
              </>
            )}

            {step === 3 && (
              <>
                <fieldset className="space-y-2">
                  <legend className="text-lg font-bold text-ink">Photos (3 maximum)</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {d.photos.map((src, i) => (
                      <div key={src} className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
                        <Photo src={src} alt={`Photo ${i + 1}`} className="h-full w-full" />
                        <button type="button" onClick={() => set("photos", d.photos.filter((_, k) => k !== i))} aria-label={`Retirer la photo ${i + 1}`} className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    {d.photos.length < 3 && (
                      <button type="button" onClick={() => fileRef.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border-[1.5px] border-dashed border-[#b9c7cf] text-sm text-muted hover:border-ink">
                        <Camera className="h-5 w-5" /> Ajouter
                      </button>
                    )}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
                  <p className="text-xs text-muted">Sans photo, des images d’exemple sont affichées.</p>
                </fieldset>
                <label className="block space-y-1.5">
                  <span className="text-sm font-bold text-ink">Titre de l’annonce</span>
                  <input value={d.title} onChange={(e) => set("title", e.target.value)} maxLength={60} className="w-full rounded-xl border border-line px-3.5 py-3 text-[15px] focus:border-ink focus:outline-none" />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-bold text-ink">Description</span>
                  <textarea value={d.description} onChange={(e) => set("description", e.target.value)} rows={4} maxLength={400} placeholder="Décris la chambre, le quartier, l’ambiance…" className="w-full resize-y rounded-xl border border-line px-3.5 py-3 text-[15px] focus:border-ink focus:outline-none" />
                  <span className={`block text-xs ${descOk ? "text-muted" : "text-alert"}`}>{d.description.trim().length} / 20 caractères minimum</span>
                </label>
                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-bold text-ink">Avant de publier</legend>
                  {[
                    ["owner", "Je suis propriétaire ou locataire, et j’ai l’accord pour accueillir."],
                    ["rules", "J’accepte le contrat de séjour numérique et la vérification d’identité."],
                    ...(residence ? [["residence", "J’ai l’accord écrit de la direction de la résidence."]] : []),
                  ].map(([id, label]) => {
                    const on = checks.includes(id);
                    return (
                      <button key={id} type="button" role="checkbox" aria-checked={on} onClick={() => setChecks((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))} className="flex w-full items-start gap-3 text-left text-sm text-body">
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-[1.5px] ${on ? "border-leaf-deep bg-leaf-deep text-white" : "border-[#9aa09b]"}`}>{on && <Check className="h-3.5 w-3.5" />}</span>
                        {label}
                      </button>
                    );
                  })}
                </fieldset>
              </>
            )}
          </div>

          <footer className="border-t border-line px-5 py-3">
            <button type="button" onClick={next} disabled={!valid} className="w-btn w-btn-primary w-full px-4 py-3 text-[15px]">
              {step < 3 ? "Continuer" : editing ? "Enregistrer les changements" : "Publier mon logement"}
            </button>
          </footer>
        </div>
      </div>
    </Portal>
  );
}
