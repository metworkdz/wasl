import { useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, X } from "lucide-react";
import { useWaslStore } from "../store/useWaslStore";

export function TicketQrModal() {
  const activeTicket = useWaslStore((s) => s.activeTicket);
  const clearActiveTicket = useWaslStore((s) => s.clearActiveTicket);

  useEffect(() => {
    if (!activeTicket) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && clearActiveTicket();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [activeTicket, clearActiveTicket]);

  if (!activeTicket) return null;

  // Paid and sponsored baskets render the exact same pass, so nobody at the counter can tell them apart.
  return (
    <div
      className="fixed inset-0 z-[1300] flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
      onClick={clearActiveTicket}
      role="dialog"
      aria-modal="true"
      aria-label={activeTicket.title}
    >
      <div className="w-full max-w-sm rounded-t-3xl bg-white p-6 text-center sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              activeTicket.badgeText === "Bnat-Safe" ? "bg-bnat-soft text-bnat" : "bg-leaf-soft text-leaf-deep"
            }`}
          >
            {activeTicket.badgeText}
          </span>
          <button type="button" onClick={clearActiveTicket} aria-label="Fermer" className="rounded-full p-1.5 hover:bg-sand">
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 className="mt-4 text-xl font-bold text-ink">{activeTicket.title}</h2>
        <p className="mt-1 text-sm text-muted">{activeTicket.subtitle}</p>

        <div className="mx-auto mt-5 w-fit rounded-3xl bg-sand p-5">
          <QRCodeSVG value={activeTicket.qrPayload} size={176} bgColor="#f4f3ef" fgColor="#00293b" level="M" />
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-sm font-semibold text-leaf-deep">
          <Check className="h-4 w-4" /> {activeTicket.amountPaidLabel}
        </p>
        <p className="mt-1 text-xs text-muted">Émis à {activeTicket.timestamp}</p>

        <button type="button" onClick={clearActiveTicket} className="w-btn w-btn-dark mt-6 w-full py-3">
          C’est noté
        </button>
      </div>
    </div>
  );
}
