import { useEffect, useRef, useState } from "react";
import { Check, Coins, LayoutDashboard, MessageCircle, Search, Users, X } from "lucide-react";
import { personPhoto } from "../data/people";
import { useWaslStore } from "../store/useWaslStore";
import type { TabKey } from "../types/wasl";
import { Logo } from "./Brand";

const PERSONAS = [
  { id: "amira", label: "Amira Benali", hint: "L3 informatique · Wasl Plus" },
  { id: "yacine", label: "Yacine Khelifi", hint: "L1 maths-info · niveau 1" },
  { id: "admin", label: "Direction de la résidence", hint: "Vue administration" },
];

export function initialsOf(name: string) {
  return name
    .split(" ")
    .filter((p) => /^\p{Lu}/u.test(p))
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
}

/** Round profile picture: the student's portrait when we have one, otherwise their initials. */
export function Avatar({ name, size = 40, plus = false }: { name: string; size?: number; plus?: boolean }) {
  const photo = personPhoto(name);
  const [broken, setBroken] = useState(false);
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-leaf-soft font-bold text-leaf-deep ${
        plus ? "ring-2 ring-plus ring-offset-2" : "ring-2 ring-white"
      }`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {photo && !broken ? (
        <img src={photo} alt="" loading="lazy" draggable={false} onError={() => setBroken(true)} className="h-full w-full object-cover" />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
}

export function AppHeader() {
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const activeTab = useWaslStore((s) => s.activeTab);
  const viewMode = useWaslStore((s) => s.viewMode);
  const query = useWaslStore((s) => s.query);
  const setQuery = useWaslStore((s) => s.setQuery);
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const switchPersona = useWaslStore((s) => s.switchPersona);
  const toggleViewMode = useWaslStore((s) => s.toggleViewMode);
  const unreadMessages = useWaslStore((s) => (s.threadsByPersona[s.activePersonaId] ?? []).reduce((n, t) => n + t.unread, 0));

  const [demoOpen, setDemoOpen] = useState(false);
  const demoRef = useRef<HTMLDivElement>(null);
  const persona = personas[activePersonaId];

  useEffect(() => {
    if (!demoOpen) return;
    const close = (e: MouseEvent) => {
      if (!demoRef.current?.contains(e.target as Node)) setDemoOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDemoOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [demoOpen]);

  const go = (tab: TabKey) => setActiveTab(tab);
  const student = viewMode === "student" && !persona.isAdmin;

  return (
    <>
      <div className="bg-night px-4 py-1.5 text-center text-xs text-white">
        Prototype Bootcamp 1.0 Campus Reboot. <span className="text-[#6ee7b7]">Toutes les données sont des exemples.</span>
      </div>
      <header className="sticky top-0 z-[1000] border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 lg:px-6">
          <button type="button" onClick={() => go("home")} aria-label="Accueil Wasl" className="shrink-0">
            <Logo hopKey={viewMode === "admin" ? "admin" : activeTab} />
          </button>

          {viewMode === "student" ? (
            <label className="mx-auto hidden w-full max-w-md items-center gap-2 rounded-full border border-line bg-white py-2 pr-2 pl-4 shadow-[0_2px_10px_rgba(0,41,59,0.06)] md:flex">
              <Search className="h-4 w-4 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Séjour, trajet, panier ou objet"
                aria-label="Rechercher dans Wasl"
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Effacer la recherche" className="rounded-full p-1 text-muted hover:bg-sand">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
          ) : (
            <div className="mx-auto hidden text-sm font-semibold text-muted md:block">Vue administration · lecture seule</div>
          )}

          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            {student && (
              <button
                type="button"
                onClick={() => go("coins")}
                aria-current={activeTab === "coins" ? "page" : undefined}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-xs font-bold tabular-nums text-ink hover:border-[#cfccc4]"
                title="Mes pièces : solde, niveau et comment en gagner"
                aria-label={`Mes pièces : ${persona.coins}`}
              >
                <Coins className="h-3.5 w-3.5 text-gold" /> {persona.coins}
              </button>
            )}

            {/* Demo-only account switcher (not part of the real app). */}
            <div className="relative" ref={demoRef}>
              <button
                type="button"
                onClick={() => setDemoOpen((v) => !v)}
                aria-expanded={demoOpen}
                aria-label="Changer de compte de démonstration"
                title="Compte de démonstration"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"
              >
                <Users className="h-[18px] w-[18px]" />
              </button>
              {demoOpen && (
                <div className="w-card absolute right-0 z-20 mt-2 w-72 overflow-hidden py-2">
                  <p className="px-4 pt-1 pb-2 text-xs font-semibold text-muted">Compte de démonstration</p>
                  {PERSONAS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        switchPersona(p.id);
                        setDemoOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-sand"
                    >
                      <Avatar name={p.label} size={30} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-ink">{p.label}</span>
                        <span className="block text-xs text-muted">{p.hint}</span>
                      </span>
                      {p.id === activePersonaId && <Check className="h-4 w-4 text-leaf" />}
                    </button>
                  ))}
                  <div className="my-2 border-t border-line" />
                  <button
                    type="button"
                    onClick={() => {
                      toggleViewMode(viewMode === "admin" ? "student" : "admin");
                      setDemoOpen(false);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-ink hover:bg-sand"
                  >
                    <LayoutDashboard className="h-4 w-4 text-muted" />
                    {viewMode === "admin" ? "Revenir à la vue étudiant" : "Vue administration"}
                  </button>
                </div>
              )}
            </div>

            {/* Messages, next to the profile. */}
            {student && (
              <button
                type="button"
                onClick={() => go("messages")}
                aria-label={unreadMessages ? `Messages, ${unreadMessages} non lus` : "Messages"}
                aria-current={activeTab === "messages" ? "page" : undefined}
                title="Messages"
                className={`relative flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand ${activeTab === "messages" ? "bg-leaf-soft text-leaf-deep" : "text-ink"}`}
              >
                <MessageCircle className="h-5 w-5" />
                {unreadMessages > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-leaf-deep px-0.5 text-[9px] font-bold text-white">{unreadMessages}</span>
                )}
              </button>
            )}

            {/* Profile entry, at the top of every screen. */}
            {!persona.isAdmin && (
              <button
                type="button"
                onClick={() => go("profile")}
                aria-label="Mon profil"
                aria-current={activeTab === "profile" || activeTab === "progress" ? "page" : undefined}
                className="flex items-center gap-2 rounded-full border border-line py-1 pr-1 pl-3 hover:shadow-[0_2px_10px_rgba(0,41,59,0.08)]"
              >
                <span className="hidden text-sm font-semibold text-ink sm:inline">{persona.name.split(" ")[0]}</span>
                <Avatar name={persona.name} size={32} plus={Boolean(persona.plus)} />
              </button>
            )}
          </div>
        </div>

        {viewMode === "student" && (
          <div className="px-4 pb-2.5 md:hidden">
            <label className="flex items-center gap-2 rounded-full border border-line px-4 py-2">
              <Search className="h-4 w-4 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Séjour, trajet, panier…"
                aria-label="Rechercher dans Wasl"
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </label>
          </div>
        )}
      </header>
    </>
  );
}
