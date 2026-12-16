import type { CoachResponse, ForecastResponse, TabKey } from "../types/wasl";
import cacheData from "../data/oran_seed.json";
import { API_BASE, BACKEND_ENABLED } from "./config";

export interface ForecastInput {
  day_of_week: number;
  meal_slot: number;
  is_thursday_exodus: number;
  is_exam_week: number;
  days_since_bourse: number;
  rain_mm: number;
  temp_c: number;
  menu_palatability: number;
  progres_reservations: number;
  gate_checkins_30m: number;
  unit_cost_da: number;
}

async function postWithTimeout<T>(path: string, body: unknown, timeoutMs = 1200): Promise<T> {
  // No backend configured (the Vercel build): skip the network and let the caller use its offline mirror.
  if (!BACKEND_ENABLED) throw new Error("backend disabled");
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export function forecastLocal(input: ForecastInput): ForecastResponse {
  const t0 = performance.now();
  const baseDiff = Math.max(12, input.progres_reservations - input.gate_checkins_30m);
  const exodusAdd = input.is_thursday_exodus ? 16 : 0;
  const rainAdd = input.rain_mm >= 3 ? 8 : 0;
  const examPenalty = input.is_exam_week ? -5 : 0;
  const cliffPenalty = input.days_since_bourse >= 18 ? -4 : 0;
  const p50 = Math.max(6, Math.round(baseDiff * 0.34 + exodusAdd + rainAdd + examPenalty + cliffPenalty));
  const p10 = Math.max(3, Math.round(p50 * 0.8));
  const p90 = Math.round(p50 * 1.24);

  const reasons: string[] = [];
  if (input.is_thursday_exodus === 1) reasons.push("C’est jeudi : beaucoup rentrent chez eux (-42 % au dîner)");
  if (input.rain_mm >= 3) reasons.push("Il pleut : moins d’étudiants se déplacent (-14 %)");
  if (input.is_exam_week === 1) reasons.push("Semaine d’examens : plus de monde le soir (+8 %)");
  if (input.days_since_bourse >= 18) reasons.push("Fin de mois : le Resto U reste plein");
  if (reasons.length === 0) reasons.push("Une soirée normale sur le campus");

  return {
    p10,
    p50,
    p90,
    waste_dzd: p50 * input.unit_cost_da,
    trigger_ecodrop: p50 >= 15,
    xai_reasons: reasons.slice(0, 2),
    latency_ms: Number(Math.max(1.2, performance.now() - t0).toFixed(2)),
    engine: "Offline TS Mirror (System 1)",
  };
}

export async function fetchForecast(input: ForecastInput): Promise<{ data: ForecastResponse; online: boolean }> {
  try {
    const data = await postWithTimeout<ForecastResponse>("/api/forecast", input);
    return { data, online: true };
  } catch {
    return { data: forecastLocal(input), online: false };
  }
}

export async function triggerBusSaturationScore(
  stopId: string,
  pingAgesMin: number[],
  capacityThreshold: number
): Promise<{ saturation: number; status: "green" | "amber" | "red"; redirectTo: string; latencyMs: number; online: boolean }> {
  try {
    const res = await postWithTimeout<{
      saturation: number;
      status: "green" | "amber" | "red";
      redirect_to: string | null;
      latency_ms: number;
    }>("/api/score", {
      action: "bus_saturation",
      stop_id: stopId,
      ping_ages_min: pingAgesMin,
      capacity_threshold: capacityThreshold,
    });
    return {
      saturation: res.saturation,
      status: res.status,
      redirectTo: res.redirect_to ?? "tram_usto",
      latencyMs: res.latency_ms,
      online: true,
    };
  } catch {
    const t0 = performance.now();
    const lam = Math.LN2 / 15.0;
    const weighted = pingAgesMin.reduce((acc, age) => acc + Math.exp(-lam * Math.max(0, age)), 0);
    const sat = Math.min(1, Number((weighted / Math.max(1, capacityThreshold)).toFixed(3)));
    const status = sat >= 0.8 ? "red" : sat >= 0.5 ? "amber" : "green";
    return {
      saturation: sat,
      status,
      redirectTo: stopId !== "tram_usto" ? "tram_usto" : "bir_el_djir",
      latencyMs: Number(Math.max(0.8, performance.now() - t0).toFixed(2)),
      online: false,
    };
  }
}

export async function fetchCoach(
  mode: "student_coach" | "admin_digest",
  personaKey: string,
  metrics: Record<string, number>
): Promise<{ data: CoachResponse; online: boolean }> {
  try {
    const data = await postWithTimeout<CoachResponse>("/api/coach", {
      mode,
      persona_key: personaKey,
      metrics,
    });
    return { data, online: true };
  } catch {
    // Offline texts are built from the live figures the page sends, so they always match the
    // cards around them. Same formula as the Portefeuille page: ×(1 + savings / 9000).
    const saved = Math.round(metrics.saved_da ?? 0);
    const multiplier = (1 + saved / 9000).toFixed(2).replace(".", ",");
    const fallbackCoach: Record<string, { headline: string; nudge: string; cta_label: string; cta_tab: TabKey }> = {
      amira: {
        headline: `راك توفري ${saved.toLocaleString("fr-FR")} دج هاد الشهر — البورصة تاعك ولات تخدم ×${multiplier}!`,
        nudge: "كملي trajet واحد لـ Belgaïd غدوة الصباح (84 دج برك) باش تغلقي التحدي وتدي +35 pièces فـ صفحة Pièces.",
        cta_label: "Voir les trajets",
        cta_tab: "waslgo",
      },
      yacine: {
        headline: `الـ VTC وحدك كلالك ${Math.round(metrics.vtc_spend_da ?? 0).toLocaleString("fr-FR")} دج هاد الشهر!`,
        nudge: "بلاصة 600 دج VTC وحدك، خود trajet partagé USTO–Belgaïd بـ 150 دج وقفة تاع 150 دج فالليل باش توفر +1 650 دج هاد السيمانة.",
        cta_label: "Voir les trajets",
        cta_tab: "waslgo",
      },
      default: {
        headline: "ذكاء جماعي: 10 طلبة = قوة شرائية مضاعفة",
        nudge: "استعمل Wasl Go و Wasl Box ثلاث مرات هاد السيمانة باش تطلع للـ niveau 2 وتفتح Wasl Stay.",
        cta_label: "Voir les paniers",
        cta_tab: "waslbox",
      },
    };
    if (mode === "admin_digest") {
      const waste = Math.round(metrics.waste_dzd ?? 0).toLocaleString("fr-FR");
      const red = metrics.saturated_stops ?? 0;
      const issues = metrics.verified_issues ?? 0;
      return {
        online: false,
        data: {
          title: "Priorités des dernières 24 h",
          bullets: [
            red > 0
              ? `Transport : ${red} arrêt${red > 1 ? "s" : ""} saturé${red > 1 ? "s" : ""}. Orienter les départs vers le tram USTO et les trajets partagés.`
              : "Transport : aucun arrêt saturé pour l’instant. Surveiller la porte 1 de l’USTO à 16 h.",
            `Restauration : jeudi soir, 42 % d’étudiants en moins au dîner. Proposer les paniers anti-gaspi dès 18 h 30 (${waste} DA de nourriture sauvée aujourd’hui).`,
            issues > 0
              ? `Maintenance : ${issues} signalement${issues > 1 ? "s" : ""} confirmé${issues > 1 ? "s" : ""} par les étudiants. Le plus urgent est en haut de la file.`
              : "Maintenance : aucun signalement confirmé pour l’instant.",
          ],
          cached: true,
          pii_stripped: true,
          latency_ms: 1.5,
        },
      };
    }
    const picked = fallbackCoach[personaKey] ?? fallbackCoach.default;
    return {
      online: false,
      data: { ...picked, cached: true, pii_stripped: true, latency_ms: 1.4 },
    };
  }
}

export const ORAN_SEED = cacheData;
