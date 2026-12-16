import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Calculator,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  TrendingDown,
  Users,
  Utensils,
} from "lucide-react";
import { fetchOranPricePredictions, getOranPricePredictionsLocal, sendAdvisorChat, type AdvisorProfileContext } from "../lib/api";
import { computeTrustStatus, useWaslStore } from "../store/useWaslStore";
import type { LivingMode, PricePredictionItem, TabKey } from "../types/wasl";
import { PageIntro } from "./ui";

const THINKING_STEPS = [
  "Lecture de ton profil & cycle bourse…",
  "Analyse anti-gaspi Oran (Resto U, En gros)…",
  "Préparation du plan en DA…",
];

function TypewriterText({
  text,
  animate,
  onDone,
  onTick,
}: {
  text: string;
  animate: boolean;
  onDone?: () => void;
  onTick?: () => void;
}) {
  const tokens = useMemo(() => text.split(/(\s+)/), [text]);
  const [visibleCount, setVisibleCount] = useState(() => (animate ? 1 : tokens.length));
  const doneRef = useRef(!animate);
  const onDoneRef = useRef(onDone);
  const onTickRef = useRef(onTick);
  onDoneRef.current = onDone;
  onTickRef.current = onTick;

  useEffect(() => {
    if (!animate) {
      setVisibleCount(tokens.length);
      if (!doneRef.current) {
        doneRef.current = true;
        onDoneRef.current?.();
      }
      return;
    }

    setVisibleCount(1);
    doneRef.current = false;
    const id = window.setInterval(() => {
      setVisibleCount((prev) => {
        const next = prev + 1;
        if (next >= tokens.length) {
          window.clearInterval(id);
          if (!doneRef.current) {
            doneRef.current = true;
            onDoneRef.current?.();
          }
          return tokens.length;
        }
        return next;
      });
      onTickRef.current?.();
    }, 30);

    return () => window.clearInterval(id);
  }, [text, animate, tokens.length]);

  const isTyping = animate && visibleCount < tokens.length;
  return (
    <>
      {tokens.slice(0, visibleCount).join("")}
      {isTyping && (
        <span
          aria-hidden="true"
          className="ms-1 inline-block h-3.5 w-0.5 align-middle bg-leaf animate-pulse"
        />
      )}
    </>
  );
}

const QUICK_BUDGETS = [2000, 4000, 6000, 8000];

const LIVING_OPTIONS: Array<{ id: LivingMode; label: string }> = [
  { id: "cite_u", label: "Cité U" },
  { id: "famille", label: "Famille" },
  { id: "coloc", label: "Coloc" },
];

const QUICK_PROMPTS = [
  "كيفاش نكمل الشهر بـ 2 000 دج؟",
  "وش نشري فـ الجملة هاد السمانة؟",
  "كيفاش ننقص مصاريف الترونسبور؟",
  "قفة المساء ولا سناك؟",
];

interface ChatBubble {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedTab?: TabKey | null;
  ctaLabel?: string | null;
  liveOnline?: boolean;
}

export function BudgetAdvisorTab() {
  const setActiveTab = useWaslStore((s) => s.setActiveTab);
  const openWholesalePools = useWaslStore((s) => s.openWholesalePools);
  const setBackendOnline = useWaslStore((s) => s.setBackendOnline);
  const personas = useWaslStore((s) => s.personas);
  const activePersonaId = useWaslStore((s) => s.activePersonaId);
  const wholesalePools = useWaslStore((s) => s.wholesalePools);
  const reduceMotion = useWaslStore((s) => s.settings.reduceMotion);

  const persona = personas[activePersonaId];
  const trustStatus = computeTrustStatus(persona);
  const activePoolsJoined = useMemo(
    () => wholesalePools.filter((p) => p.joinedBy.includes(activePersonaId)).length,
    [wholesalePools, activePersonaId],
  );
  const profileContext = useMemo<AdvisorProfileContext>(
    () => ({
      days_since_bourse: persona.daysSinceBourse,
      saved_da: persona.bourseSavedDa,
      vtc_spend_da: persona.vtcSpendMonthDa,
      snacks_spend_da: persona.snacksSpendMonthDa,
      coins: persona.coins,
      trust_tier: trustStatus.tier,
      has_plus: Boolean(persona.plus),
      active_pools_joined: activePoolsJoined,
    }),
    [persona, trustStatus.tier, activePoolsJoined],
  );

  const [budgetDa, setBudgetDa] = useState(4000);
  const [livingMode, setLivingMode] = useState<LivingMode>("cite_u");
  const [predictions, setPredictions] = useState<PricePredictionItem[]>(() =>
    getOranPricePredictionsLocal(4000, "cite_u"),
  );
  const [messages, setMessages] = useState<ChatBubble[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "سقسيْني بالدارجة ولا بالفرونسي على مصروفك في وهران — نقترحلك كيفاش تقسّم دراهمك وتتفادى التبذير.",
      suggestedTab: "pools",
      ctaLabel: "Voir En gros (−28 %)",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [typingId, setTypingId] = useState<string | null>(null);
  const [chatLive, setChatLive] = useState<boolean | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sending || reduceMotion) {
      setThinkingStep(0);
      return;
    }
    const id = window.setInterval(() => {
      setThinkingStep((prev) => (prev + 1) % THINKING_STEPS.length);
    }, 1100);
    return () => window.clearInterval(id);
  }, [sending, reduceMotion]);

  useEffect(() => {
    let active = true;
    setPredictions(getOranPricePredictionsLocal(budgetDa, livingMode));
    fetchOranPricePredictions(budgetDa, livingMode).then((res) => {
      if (!active) return;
      setPredictions(res.items);
      setBackendOnline(res.online);
    });
    return () => {
      active = false;
    };
  }, [budgetDa, livingMode, setBackendOnline]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, sending]);

  // Clean anti-waste distribution calibrated to Algerian university reality (Resto U, Paniers, En gros, Transport)
  const distribution = useMemo(() => {
    const round50 = (n: number) => Math.round(n / 50) * 50;
    const weights =
      livingMode === "cite_u"
        ? { resto: 0.08, paniers: 0.34, gros: 0.48, transport: 0.1 }
        : livingMode === "famille"
          ? { resto: 0.05, paniers: 0.25, gros: 0.42, transport: 0.28 }
          : { resto: 0.06, paniers: 0.3, gros: 0.5, transport: 0.14 };

    const resto = Math.min(350, round50(budgetDa * weights.resto));
    const paniers = round50(budgetDa * weights.paniers);
    const transport = livingMode === "cite_u" ? Math.min(600, round50(budgetDa * weights.transport)) : round50(budgetDa * weights.transport);
    const gros = Math.max(0, budgetDa - resto - paniers - transport);

    // Real utility unlocked via subsidies, anti-waste, and wholesale pooling
    const restoReal = Math.round((resto / 2) * 380 * 0.25); // capped realistic campus lunches value
    const paniersReal = Math.round(paniers / 0.38);
    const grosReal = Math.round(gros / 0.72);
    const transportReal = livingMode === "cite_u" ? transport + 1200 : Math.round(transport * 2.2);
    const realValueDa = Math.max(budgetDa, round50(Math.min(budgetDa * 1.9, restoReal + paniersReal + grosReal + transportReal)));
    const savedDa = Math.max(0, realValueDa - budgetDa);

    return {
      realValueDa,
      savedDa,
      segments: [
        {
          id: "gros",
          label: "En gros (−28 %)",
          amount: gros,
          hint: `${Math.round(gros / 0.72).toLocaleString("fr-FR")} DA valeur`,
          barClass: "bg-brand",
          iconBg: "bg-brand/20 text-brand",
          icon: Users,
        },
        {
          id: "paniers",
          label: "Paniers soir",
          amount: paniers,
          hint: `${Math.max(1, Math.round(paniers / 150))} paniers`,
          barClass: "bg-leaf-deep",
          iconBg: "bg-leaf-soft/20 text-[#6ee7b7]",
          icon: ShoppingBag,
        },
        {
          id: "transport",
          label: "Bus & Trajets",
          amount: transport,
          hint: livingMode === "cite_u" ? "Bus ETU 0 DA" : "Tram + Wasl Go",
          barClass: "bg-sun",
          iconBg: "bg-sun/20 text-sun",
          icon: Bus,
        },
        {
          id: "resto",
          label: "Resto U",
          amount: resto,
          hint: "1,20 DA / repas",
          barClass: "bg-bnat",
          iconBg: "bg-white/15 text-white",
          icon: Utensils,
        },
      ],
    };
  }, [budgetDa, livingMode]);

  const navigateTab = (tab: TabKey) => {
    if (tab === "pools") {
      openWholesalePools();
    } else {
      setActiveTab(tab);
    }
  };

  const askCoach = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;
    const userMsg: ChatBubble = { id: `u-${Date.now()}`, role: "user", content: text };
    const nextHistory = [...messages.slice(-4), userMsg].map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMsg]);
    setDraft("");
    setSending(true);

    const res = await sendAdvisorChat(text, budgetDa, livingMode, nextHistory, profileContext);
    const replyId = `a-${Date.now()}`;
    setChatLive(res.online);
    setBackendOnline(res.online);
    setTypingId(reduceMotion ? null : replyId);
    setMessages((prev) => [
      ...prev,
      {
        id: replyId,
        role: "assistant",
        content: res.data.reply,
        suggestedTab: res.data.suggested_tab ?? null,
        ctaLabel: res.data.cta_label ?? null,
        liveOnline: res.online,
      },
    ]);
    setSending(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveTab("home")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Accueil
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-soft px-3 py-1 text-xs font-bold text-leaf-deep">
          <Calculator className="h-3.5 w-3.5" /> Économie Oran · Zéro gaspillage
        </span>
      </div>

      <PageIntro
        title="Budget & Prix IA"
        subtitle="Calcule comment étirer ton budget étudiant sans gaspillage, avec les vrais prix d’Oran."
      />

      {/* 1. Smart Budget & Anti-Waste Distribution Card */}
      <section className="w-raise rounded-3xl bg-night p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#a3b3bb]">Ton budget mensuel</p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">
              {budgetDa.toLocaleString("fr-FR")} DA{" "}
              <span className="text-base font-semibold text-brand">
                → {distribution.realValueDa.toLocaleString("fr-FR")} DA de valeur
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-1">
            <button
              type="button"
              onClick={() => setBudgetDa((v) => Math.max(1500, v - 500))}
              disabled={budgetDa <= 1500}
              aria-label="Retirer 500 DA"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:opacity-35"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[78px] text-center text-xs font-bold tabular-nums">
              {budgetDa.toLocaleString("fr-FR")} DA
            </span>
            <button
              type="button"
              onClick={() => setBudgetDa((v) => Math.min(15000, v + 500))}
              disabled={budgetDa >= 15000}
              aria-label="Ajouter 500 DA"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:opacity-35"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Quick Budget Pills & Living Mode */}
        <div className="mt-3.5 grid grid-cols-4 gap-1.5">
          {QUICK_BUDGETS.map((amt) => {
            const active = budgetDa === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => setBudgetDa(amt)}
                className={`rounded-full py-1.5 text-xs font-bold tabular-nums transition ${
                  active ? "bg-brand text-ink" : "bg-white/10 text-[#cbd5db] hover:bg-white/20"
                }`}
              >
                {amt.toLocaleString("fr-FR")} DA
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 grid w-full grid-cols-3 rounded-full bg-white/10 p-1">
          {LIVING_OPTIONS.map((opt) => {
            const active = livingMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLivingMode(opt.id)}
                className={`rounded-full py-1.5 text-xs font-bold transition ${
                  active ? "bg-white text-ink" : "text-[#cbd5db] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Clean 4-segment proportional bar */}
        <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-white/10">
          {distribution.segments.map((seg) => {
            const pct = (seg.amount / Math.max(1, budgetDa)) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={seg.id}
                className={`h-full transition-all duration-300 ${seg.barClass}`}
                style={{ width: `${pct}%` }}
                title={`${seg.label}: ${seg.amount} DA`}
              />
            );
          })}
        </div>

        {/* 2x2 Clean Distribution Tiles */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {distribution.segments.map((seg) => {
            const Icon = seg.icon;
            return (
              <div key={seg.id} className="rounded-2xl border border-white/12 bg-white/5 p-3">
                <div className="flex items-center gap-2">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${seg.iconBg}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate text-xs font-semibold text-[#cbd5db]">{seg.label}</span>
                </div>
                <p className="mt-1.5 text-base font-bold tabular-nums text-white">
                  {seg.amount.toLocaleString("fr-FR")} DA
                </p>
                <p className="text-[11px] font-medium text-[#a3b3bb]">{seg.hint}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Oran Price Predictions */}
      <section className="w-card space-y-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-leaf-soft text-leaf-deep">
              <TrendingDown className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Prédiction des prix · Oran</h2>
              <p className="text-xs text-muted">Prix seul vs collectif Wasl sur 30 jours</p>
            </div>
          </div>
        </div>

        <ul className="divide-y divide-line">
          {predictions.map((item) => {
            const isWarn = item.trendLabel.includes("+");
            return (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-1">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink">{item.name}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-muted line-through tabular-nums">{item.retailDa} DA</span>
                    <span className="font-bold tabular-nums text-leaf-deep">{item.waslDa} DA</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isWarn ? "bg-sun-soft text-gold-deep" : "bg-leaf-soft text-leaf-deep"
                      }`}
                    >
                      {item.trendLabel}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTab(item.tab)}
                  className="w-btn border border-line bg-sand px-3 py-1.5 text-xs font-bold text-ink hover:bg-sand-deep"
                >
                  {item.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 3. Live DeepSeek V4 Flash AI Chatbot */}
      <section className="w-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line bg-sand px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-night text-brand">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-ink">Coach IA Wasl</h2>
              <p className="text-[11px] text-muted">
                Contexte profil J+{persona.daysSinceBourse} · Niveau {trustStatus.tier} · {persona.coins} Coins · zéro PII
              </p>
            </div>
          </div>
          {chatLive !== null && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                chatLive ? "bg-leaf-soft text-leaf-deep" : "bg-white text-muted"
              }`}
            >
              {chatLive ? "IA en direct" : "Mode hors ligne"}
            </span>
          )}
        </div>

        {/* One-tap Darija prompts */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-line px-4 py-2.5 [scrollbar-width:none]">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              disabled={sending}
              onClick={() => askCoach(p)}
              className="font-arabic shrink-0 rounded-full border border-line bg-sand px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-sand-deep disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Chat history */}
        <div ref={listRef} className="max-h-72 space-y-3 overflow-y-auto p-4">
          {messages.map((m) => {
            const isUser = m.role === "user";
            const isCurrentlyTyping = !isUser && typingId === m.id && !reduceMotion;
            return (
              <div key={m.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                <div
                  dir="auto"
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isUser ? "bg-night text-white" : "bg-sand text-ink"
                  }`}
                >
                  {isUser ? (
                    m.content
                  ) : (
                    <TypewriterText
                      text={m.content}
                      animate={isCurrentlyTyping}
                      onTick={() => {
                        if (listRef.current) {
                          listRef.current.scrollTop = listRef.current.scrollHeight;
                        }
                      }}
                      onDone={() => {
                        setTypingId((curr) => (curr === m.id ? null : curr));
                      }}
                    />
                  )}
                </div>
                {!isCurrentlyTyping && m.suggestedTab && m.ctaLabel && (
                  <button
                    type="button"
                    onClick={() => navigateTab(m.suggestedTab!)}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-leaf-soft px-3 py-1 text-xs font-bold text-leaf-deep hover:bg-leaf-soft/80"
                  >
                    {m.ctaLabel} <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
          {sending && (
            <div
              role="status"
              aria-live="polite"
              className="flex w-fit items-center gap-2.5 rounded-2xl border border-line bg-sand px-3.5 py-2.5 text-xs font-semibold text-ink shadow-xs"
            >
              <img src="/brand/animated/loading-icon.gif" alt="" className="h-5 w-5 shrink-0" />
              <span>{THINKING_STEPS[thinkingStep]}</span>
              {!reduceMotion && (
                <span className="inline-flex items-center gap-1 ps-0.5" aria-hidden="true">
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf animate-bounce [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf animate-bounce [animation-delay:140ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf animate-bounce [animation-delay:280ms]" />
                </span>
              )}
            </div>
          )}
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askCoach(draft);
          }}
          className="flex items-center gap-2 border-t border-line bg-white p-3"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Pose ta question (ex. كيفاش نقتصد فـ الماكلة؟)"
            aria-label="Question pour le coach IA"
            className="min-w-0 flex-1 rounded-full border border-line bg-sand px-4 py-2 text-sm text-ink placeholder:text-muted focus:border-leaf focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            aria-label="Envoyer"
            className="w-btn w-btn-primary h-9 w-9 shrink-0 rounded-full p-0 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </section>
    </div>
  );
}
