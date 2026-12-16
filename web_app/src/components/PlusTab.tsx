import { useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Crown,
  Lock,
  ScanLine,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { PLUS_BENEFITS, PLUS_PARTNERS, PLUS_PRICE_DA } from "../data/catalog";
import { useWaslStore, verifyPlusPass } from "../store/useWaslStore";
import { Illustration, type Scene, type Tone } from "./Illustration";
import { Portal } from "./ui";

/** Wasl Plus: subscription page for non-members, perks + QR pass for members. */
export function PlusTab() {
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const subscribePlus = useWaslStore((s) => s.subscribePlus);
  const cancelPlus = useWaslStore((s) => s.cancelPlus);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const [passOpen, setPassOpen] = useState(false);
  const persona = personas[activePersonaId];
  const member = Boolean(persona.plus);

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => setActiveTab("profile")}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Profil
      </button>

      <section className="w-plus-card w-raise relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <span className="w-plus-badge">
          <Crown className="h-3.5 w-3.5" /> Wasl Plus
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {member
            ? `Bienvenue, ${persona.name.split(" ")[0]}`
            : "Plus d’avantages, partout"}
        </h1>
        <p className="mt-1 max-w-lg text-[15px] text-[#cfdbe1]">
          {member
            ? `Membre depuis le ${new Date(persona.plus!.since).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.`
            : "Des réductions exclusives chez les partenaires Wasl, avec un seul pass QR."}
        </p>
        {!member && (
          <>
            <p className="mt-5 text-3xl font-bold tabular-nums">
              {PLUS_PRICE_DA.toLocaleString("fr-FR")} DA{" "}
              <span className="text-base font-semibold text-[#cfdbe1]">
                / mois
              </span>
            </p>
            <ul className="mt-4 space-y-1.5">
              {PLUS_BENEFITS.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-plus" /> {b}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={subscribePlus}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-plus px-6 py-3 font-bold text-ink"
            >
              S’abonner
            </button>
            <p className="mt-2 text-xs text-[#a3b3bb]">
              Démo : aucun paiement n’est pris. Sans engagement, résiliable à
              tout moment.
            </p>
          </>
        )}
        {member && (
          <button
            type="button"
            onClick={() => setPassOpen(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-plus px-6 py-3 font-bold text-ink"
          >
            <ScanLine className="h-4 w-4" /> Montrer mon pass
          </button>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">
          Réductions partenaires
        </h2>
        <p className="mt-0.5 mb-4 text-sm text-muted">
          {member
            ? "Montre ton pass QR en caisse : le partenaire le scanne et applique la réduction."
            : "Réservées aux membres Wasl Plus."}
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PLUS_PARTNERS.map((p) => (
            <article key={p.id} className="w-card flex items-center gap-4 p-4">
              {p.logo ? (
                <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-2xl border border-line bg-white p-2">
                  <img src={p.logo} alt={p.name} className="max-h-full max-w-full rounded-lg object-contain" />
                </div>
              ) : (
                <Illustration
                  scene={p.scene as Scene}
                  tone={p.tone as Tone}
                  className="h-16 w-20 shrink-0 rounded-2xl"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-muted">{p.category}</p>
                <h3 className="text-[15px] font-bold text-ink">{p.name}</h3>
                <p className="text-sm text-muted">{p.detail}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-sm font-bold ${member ? "bg-plus-soft text-plus-deep" : "bg-sand text-muted"}`}
              >
                {member ? p.discount : <Lock className="h-4 w-4" />}
              </span>
            </article>
          ))}
        </div>
      </section>

      <PartnerCheck />

      {member && (
        <button
          type="button"
          onClick={cancelPlus}
          className="text-sm font-semibold text-muted underline underline-offset-4 hover:text-ink"
        >
          Arrêter mon abonnement
        </button>
      )}

      {passOpen && persona.plus && (
        <PlusPass
          name={persona.name}
          code={persona.plus.passCode}
          personaId={persona.id}
          onClose={() => setPassOpen(false)}
        />
      )}
    </div>
  );
}

export function PlusPass({
  name,
  code,
  personaId,
  onClose,
}: {
  name: string;
  code: string;
  personaId: string;
  onClose: () => void;
}) {
  return (
    <Portal>
      <div
        className="fixed inset-0 z-[1300] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Pass Wasl Plus"
      >
        <div
          className="w-plus-card w-full max-w-sm rounded-t-3xl p-6 text-center sm:rounded-3xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <span className="w-plus-badge">
              <Crown className="h-3.5 w-3.5" /> Membre Wasl Plus
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="rounded-full p-1.5 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-5 text-xl font-bold">{name}</p>
          <div className="mx-auto mt-4 w-fit rounded-3xl bg-white p-4">
            <QRCodeSVG
              value={`WASL-PLUS|${code}|${personaId}`}
              size={180}
              fgColor="#00293b"
              level="M"
            />
          </div>
          <p className="mt-3 font-mono text-sm tracking-wider text-plus">
            {code}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-sm text-[#cfdbe1]">
            <BadgeCheck className="h-4 w-4 text-[#6ee7b7]" /> Abonnement actif
            ce mois-ci
          </p>
        </div>
      </div>
    </Portal>
  );
}

/** What the partner's app does when it scans a pass: check that the subscription is active. */
function PartnerCheck() {
  const personas = useWaslStore((s) => s.personas);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<ReturnType<
    typeof verifyPlusPass
  > | null>(null);
  return (
    <section className="rounded-3xl bg-sand p-5 sm:p-6">
      <h2 className="text-base font-bold text-ink">
        Espace partenaire : vérifier un pass
      </h2>
      <p className="text-sm text-muted">
        Le partenaire scanne le QR ou tape le code. Démo : essaie
        WPLUS-AMIRA-7F3K.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setResult(verifyPlusPass(personas, code));
        }}
        className="mt-3 flex gap-2"
      >
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setResult(null);
          }}
          placeholder="WPLUS-…"
          aria-label="Code du pass"
          className="w-input min-w-0 flex-1 font-mono uppercase"
        />
        <button type="submit" className="w-btn w-btn-dark">
          Vérifier
        </button>
      </form>
      {result &&
        (result.valid ? (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-leaf-deep">
            <Check className="h-4 w-4" /> Pass valide : {result.name}, membre
            Wasl Plus. Appliquer la réduction.
          </p>
        ) : (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-alert">
            <X className="h-4 w-4" /> Pass inconnu ou abonnement arrêté. Pas de
            réduction.
          </p>
        ))}
    </section>
  );
}
