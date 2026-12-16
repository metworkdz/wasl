import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BedDouble, Car, MessageCircle, Send, ShoppingBag } from "lucide-react";
import { useWaslStore } from "../store/useWaslStore";
import type { ChatContext, ChatThread } from "../types/wasl";
import { Avatar } from "./AppHeader";

// Messages: students write to each other about an item for sale, a stay or a ride.
// In the demo the other student answers automatically after a moment.
const KIND_ICON: Record<ChatContext["kind"], typeof Car> = { market: ShoppingBag, stay: BedDouble, ride: Car, general: MessageCircle };
const KIND_LABEL: Record<ChatContext["kind"], string> = { market: "Marketplace", stay: "Séjour", ride: "Trajet", general: "Discussion" };

const QUICK: Record<ChatContext["kind"], string[]> = {
  market: ["Il est toujours disponible ?", "Tu peux faire un dernier prix ?", "On se retrouve où sur le campus ?"],
  stay: ["Mes dates sont-elles libres ?", "Puis-je passer visiter avant ?", "À quelle heure puis-je arriver ?"],
  ride: ["Il reste une place ?", "Où se retrouve-t-on exactement ?", "Merci, à demain !"],
  general: ["Salam !", "Merci beaucoup", "À bientôt"],
};

function timeLabel(at: number) {
  const minutes = Math.round((Date.now() - at) / 60_000);
  if (minutes < 1) return "à l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  if (hours < 48) return "hier";
  return new Date(at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

const lastAt = (t: ChatThread) => t.messages[t.messages.length - 1]?.at ?? 0;

function ThreadRow({ thread, active, onOpen }: { thread: ChatThread; active: boolean; onOpen: () => void }) {
  const last = thread.messages[thread.messages.length - 1];
  return (
    <button type="button" onClick={onOpen} aria-current={active ? "true" : undefined} className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${active ? "bg-leaf-soft" : "hover:bg-sand"}`}>
      <Avatar name={thread.contact} size={48} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={`truncate text-[15px] ${thread.unread ? "font-bold" : "font-semibold"} text-ink`}>{thread.contact}</span>
          {last && <span className="shrink-0 text-xs text-muted">{timeLabel(last.at)}</span>}
        </span>
        <span className="block truncate text-xs font-semibold text-leaf-deep">{thread.context.title}</span>
        <span className={`block truncate text-sm ${thread.unread ? "font-semibold text-ink" : "text-muted"}`}>
          {last ? `${last.from === "me" ? "Toi : " : ""}${last.text}` : "Nouvelle conversation"}
        </span>
      </span>
      {thread.unread > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf-deep px-1.5 text-[11px] font-bold text-white">{thread.unread}</span>}
    </button>
  );
}

function Chat({ thread, onBack }: { thread: ChatThread; onBack: () => void }) {
  const sendMessage = useWaslStore((s) => s.sendMessage);
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const Icon = KIND_ICON[thread.context.kind];

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [thread.messages.length, thread.id]);

  const send = (value: string) => {
    if (!value.trim()) return;
    sendMessage(thread.id, value);
    setText("");
  };

  return (
    <div className="flex h-[calc(100dvh-23rem)] min-h-[380px] flex-col overflow-hidden rounded-3xl border border-line bg-white">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <button type="button" onClick={onBack} aria-label="Retour aux conversations" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand lg:hidden">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <Avatar name={thread.contact} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold text-ink">{thread.contact}</p>
          <p className="flex items-center gap-1 truncate text-xs text-muted">
            <Icon className="h-3 w-3 shrink-0" /> {KIND_LABEL[thread.context.kind]} · {thread.context.title}
          </p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto bg-sand/50 px-4 py-4">
        {thread.messages.length === 0 && <p className="py-8 text-center text-sm text-muted">Écris ton premier message à {thread.contact}.</p>}
        {thread.messages.map((m) => (
          <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-[15px] ${m.from === "me" ? "rounded-br-md bg-leaf-deep text-white" : "rounded-bl-md bg-white text-ink shadow-[0_1px_3px_rgba(0,41,59,0.08)]"}`}>
              <p>{m.text}</p>
              <p className={`mt-0.5 text-[10px] ${m.from === "me" ? "text-white/70" : "text-muted"}`}>{timeLabel(m.at)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-line bg-white p-3">
        <div className="mb-2 flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {QUICK[thread.context.kind].map((q) => (
            <button key={q} type="button" onClick={() => send(q)} className="w-chip shrink-0 text-xs">
              {q}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
          className="flex items-center gap-2"
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Écris un message…" aria-label="Message" className="min-w-0 flex-1 rounded-full border border-line px-4 py-2.5 text-sm focus:border-ink focus:outline-none" />
          <button type="submit" disabled={!text.trim()} aria-label="Envoyer" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf-deep text-white disabled:opacity-40">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export function MessagesTab() {
  const threadsByPersona = useWaslStore((s) => s.threadsByPersona);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const activeThreadId = useWaslStore((s) => s.activeThreadId);
  const openThread = useWaslStore((s) => s.openThread);

  const threads = [...(threadsByPersona[activePersonaId] ?? [])].sort((a, b) => lastAt(b) - lastAt(a));
  const active = threads.find((t) => t.id === activeThreadId) ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Messages</h1>
        <p className="mt-1 max-w-xl text-[15px] text-muted">Écris aux vendeurs du Marketplace, aux hôtes et aux conducteurs. Tout reste entre étudiants vérifiés.</p>
      </div>

      {threads.length === 0 ? (
        <div className="rounded-3xl bg-sand px-6 py-14 text-center">
          <MessageCircle className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-3 text-[15px] font-semibold text-ink">Aucune conversation pour le moment</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">Ouvre une annonce du Marketplace ou un séjour et touche « Contacter » pour écrire à un étudiant.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
          <div className={`${active ? "hidden lg:block" : ""} space-y-1`}>
            {threads.map((t) => (
              <ThreadRow key={t.id} thread={t} active={t.id === activeThreadId} onOpen={() => openThread(t.id)} />
            ))}
          </div>
          <div className={active ? "" : "hidden lg:block"}>
            {active ? (
              <Chat thread={active} onBack={() => openThread(null)} />
            ) : (
              <div className="flex h-[calc(100dvh-23rem)] min-h-[380px] items-center justify-center rounded-3xl border border-dashed border-line text-sm text-muted">Choisis une conversation</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
