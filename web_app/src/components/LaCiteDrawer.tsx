import { useState } from "react";
import { Check, Send } from "lucide-react";
import { useWaslStore } from "../store/useWaslStore";
import { PageIntro } from "./ui";

const CATEGORIES = ["Eau chaude", "Bus bondé", "Attente au Resto U", "Éclairage en panne"];
const PLACES = ["Résidence Belgaïd, bloc C", "USTO-MB, porte 1", "Resto U USTO", "Chemin du tram USTO"];

export function LaCiteView() {
  const laCiteAlerts = useWaslStore((s) => s.laCiteAlerts);
  const submitLaCiteReport = useWaslStore((s) => s.submitLaCiteReport);
  const corroborateAlert = useWaslStore((s) => s.corroborateAlert);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);

  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState(PLACES[0]);
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    submitLaCiteReport(category, location, description.trim());
    setDescription("");
  };

  return (
    <div className="space-y-8">
      <PageIntro
        title="La Cité"
        subtitle="Signale un problème dans ta résidence ou sur le campus. Dès que trois étudiants l’ont confirmé, la direction est prévenue."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-3xl bg-sand p-6">
          <h2 className="text-lg font-bold text-ink">Nouveau signalement</h2>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-ink">Quoi ?</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c} className="w-chip">
                  {c}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">Où ?</span>
            <select value={location} onChange={(e) => setLocation(e.target.value)} className="w-input">
              {PLACES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-ink">En quelques mots</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Par exemple : plus d’eau chaude au 3e étage depuis ce matin"
              className="w-input"
            />
          </label>

          <button type="submit" disabled={!description.trim()} className="w-btn w-full bg-cite-deep py-3 text-white hover:bg-[#991b1b]">
            <Send className="h-4 w-4" /> Envoyer
          </button>
        </form>

        <div>
          <h2 className="mb-3 text-lg font-bold text-ink">Signalés autour de toi</h2>
          <div className="space-y-3">
            {laCiteAlerts.map((alert) => {
              const verified = alert.status === "VERIFIED";
              const mine = alert.reporterId === activePersonaId;
              const alreadyConfirmed = !mine && Boolean(alert.confirmedBy?.includes(activePersonaId));
              return (
                <article key={alert.id} className="w-card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[15px] font-bold text-ink">{alert.category}</h3>
                      <p className="text-sm text-muted">
                        {alert.location} · il y a {alert.minutesAgo} min
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                        verified ? "bg-leaf-soft text-leaf-deep" : "bg-cite-soft text-cite-deep"
                      }`}
                    >
                      {verified ? "Confirmé" : `${alert.confirmations}/${alert.requiredQuorum}`}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-body">{alert.description}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {verified ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-deep">
                        <Check className="h-4 w-4" /> La direction a été prévenue
                      </span>
                    ) : (
                      <>
                        {mine ? (
                          <span className="text-sm font-semibold text-muted">Ton signalement · en attente d’autres étudiants</span>
                        ) : alreadyConfirmed ? (
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-deep">
                            <Check className="h-4 w-4" /> Tu as confirmé
                          </span>
                        ) : (
                          <button type="button" onClick={() => corroborateAlert(alert.id, false)} className="w-btn w-btn-ghost">
                            Je confirme
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => corroborateAlert(alert.id, true)}
                          className="text-sm font-semibold text-muted underline underline-offset-4 hover:text-ink"
                          title="Pour la démo : simule les confirmations manquantes"
                        >
                          Démo : compléter les confirmations
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
