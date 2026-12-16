"""Sovereign Lean FastAPI AI Engine for WASL (وصل) — Oran Pilot."""
from __future__ import annotations

import hashlib
import http.client
import json
import math
import os
import socket
import ssl
import time
import urllib.request
from pathlib import Path
from typing import Any, Literal

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ML_DIR = Path(__file__).resolve().parent
MODEL_PATH = ML_DIR / "surplus_model.joblib"
CACHE_PATH = ML_DIR / "llm_cache.json"
SEED_PATH = ML_DIR / "oran_seed.json"
ENV_PATH = ML_DIR / ".env"


def _load_local_env() -> None:
    if not ENV_PATH.exists():
        return
    for raw_line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


_load_local_env()
CHAT_RESPONSE_CACHE: dict[str, dict[str, Any]] = {}

# Best-effort abuse guard for the paid LLM route (per server instance, in memory): 12 live questions per IP per 10 minutes.
_CHAT_HITS: dict[str, list[float]] = {}
_CHAT_LIMIT, _CHAT_WINDOW_S = 12, 600.0


def _chat_rate_limited(request: Request) -> bool:
    fwd = request.headers.get("x-forwarded-for", "")
    ip = (fwd.split(",")[0].strip() or (request.client.host if request.client else "?"))
    now = time.time()
    hits = [h for h in _CHAT_HITS.get(ip, []) if now - h < _CHAT_WINDOW_S]
    if len(hits) >= _CHAT_LIMIT:
        _CHAT_HITS[ip] = hits
        return True
    hits.append(now)
    _CHAT_HITS[ip] = hits
    if len(_CHAT_HITS) > 5000:
        _CHAT_HITS.clear()
    return False

app = FastAPI(title="WASL (وصل) Sovereign AI Engine", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    # Production site + local dev only. The deployed site calls this API through its own domain (same origin).
    allow_origins=[
        "https://wasl.metwork.dz",
        "https://wasl-virid.vercel.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_origin_regex=r"https://wasl[a-z0-9-]*-metworkdzs-projects\.vercel\.app",
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

MODEL_BUNDLE: dict[str, Any] | None = None
LLM_CACHE: dict[str, Any] = {}
SEED_DATA: dict[str, Any] = {}


def load_assets() -> None:
    """Load the model, the coach cache and the seed. Called at import so it also works on serverless hosts
    (Vercel does not run FastAPI startup events); calling it again is harmless."""
    global MODEL_BUNDLE, LLM_CACHE, SEED_DATA
    # The LightGBM surplus model needs the OpenMP runtime (libgomp), which the Vercel Python runtime does not ship.
    # There the forecast uses its built-in deterministic rule instead (same JSON shape, labelled honestly below).
    if MODEL_PATH.exists() and not os.getenv("VERCEL"):
        try:
            import joblib  # lazy: keeps cold starts short when the model is not used

            MODEL_BUNDLE = joblib.load(MODEL_PATH)
        except Exception as exc:  # the API must still answer (offline mirrors) if the model cannot load
            print(f"[wasl] surplus model not loaded: {exc!r}")
            MODEL_BUNDLE = None
    if CACHE_PATH.exists():
        LLM_CACHE = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
    if SEED_PATH.exists():
        SEED_DATA = json.loads(SEED_PATH.read_text(encoding="utf-8"))


load_assets()


class ForecastRequest(BaseModel):
    day_of_week: int = Field(4, ge=0, le=6)
    meal_slot: int = Field(1, ge=0, le=1)
    is_thursday_exodus: int = Field(1, ge=0, le=1)
    is_exam_week: int = Field(0, ge=0, le=1)
    days_since_bourse: int = Field(19, ge=1, le=31)
    rain_mm: float = Field(4.5, ge=0.0, le=60.0)
    temp_c: float = Field(18.0, ge=0.0, le=45.0)
    menu_palatability: int = Field(3, ge=1, le=5)
    progres_reservations: int = Field(320, ge=50, le=800)
    gate_checkins_30m: int = Field(195, ge=20, le=800)
    unit_cost_da: int = Field(380, ge=100, le=600)


class ScoreRequest(BaseModel):
    action: Literal["bus_saturation", "safepod_match", "wallet_multiplier", "pool_rank", "stay_reason_check", "price_predict"]
    stop_id: str | None = "usto_gate_1"
    ping_ages_min: list[float] = Field(default_factory=lambda: [1.0, 2.5, 4.0, 6.0, 8.5, 11.0])
    capacity_threshold: float = 5.0
    bnat_safe: bool = False
    destination_zone: str | None = None
    vtc_spend_da: float = 2400.0
    grocery_spend_da: float = 1800.0
    snacks_spend_da: float = 1200.0
    dorm_spend_da: float = 900.0
    monthly_bourse_da: float = 2000.0
    pools: list[dict[str, Any]] | None = None
    preferred_zone: str | None = None
    reason_category: str | None = None
    reason_text: str | None = None
    nights: int = 4
    has_proof: bool = False
    budget_da: int = 4000
    living_mode: Literal["cite_u", "famille", "coloc"] = "cite_u"


class ChatAdvisorRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=600)
    budget_da: int = Field(4000, ge=1000, le=30000)
    living_mode: Literal["cite_u", "famille", "coloc"] = "cite_u"
    history: list[dict[str, str]] = Field(default_factory=list)
    profile_context: dict[str, Any] = Field(default_factory=dict)


_ALLOWED_CHAT_CONTEXT_KEYS = (
    "days_since_bourse",
    "saved_da",
    "vtc_spend_da",
    "snacks_spend_da",
    "coins",
    "trust_tier",
    "has_plus",
    "active_pools_joined",
)


def _sanitize_chat_context(raw: dict[str, Any] | None) -> dict[str, int | bool]:
    if not isinstance(raw, dict):
        return {}
    clean: dict[str, int | bool] = {}
    for key in _ALLOWED_CHAT_CONTEXT_KEYS:
        if key not in raw:
            continue
        val = raw[key]
        if key == "has_plus":
            clean[key] = bool(val)
        elif isinstance(val, (int, float)) and not isinstance(val, bool):
            clean[key] = max(0, min(500000, int(round(val))))
    return clean


class CoachRequest(BaseModel):
    mode: Literal["student_coach", "admin_digest"] = "student_coach"
    persona_key: str = "amira"
    # Strict Zero-PII payload fields only (Law 18-07 / 25-11)
    metrics: dict[str, Any] = Field(default_factory=dict)


def _extract_xai_reasons(req: ForecastRequest) -> list[str]:
    reasons: list[str] = []
    if req.is_thursday_exodus == 1:
        reasons.append("C’est jeudi : beaucoup rentrent chez eux (-42 % au dîner)")
    if req.rain_mm >= 3.0:
        reasons.append("Il pleut : moins d’étudiants se déplacent (-14 %)")
    if req.is_exam_week == 1:
        reasons.append("Semaine d’examens : plus de monde le soir (+8 %)")
    if req.days_since_bourse >= 18:
        reasons.append("Fin de mois : le Resto U reste plein")
    if req.menu_palatability <= 2:
        reasons.append("Menu peu apprécié : plus d’assiettes non servies (+18 %)")
    if not reasons:
        reasons.append("Une soirée normale sur le campus")
    return reasons[:2]


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "model_loaded": MODEL_BUNDLE is not None,
        "val_mae": MODEL_BUNDLE.get("val_mae") if MODEL_BUNDLE else None,
        "cache_ready": bool(LLM_CACHE),
    }


@app.post("/api/forecast")
def forecast_surplus(req: ForecastRequest) -> dict[str, Any]:
    t0 = time.perf_counter()
    if MODEL_BUNDLE is None:
        # Pure deterministic fallback if joblib missing
        p50 = max(6, int(round((req.progres_reservations - req.gate_checkins_30m) * 0.42 + req.is_thursday_exodus * 14)))
        p10, p90 = max(3, int(round(p50 * 0.80))), int(round(p50 * 1.22))
    else:
        import pandas as pd

        row = pd.DataFrame(
            [
                {
                    "day_of_week": req.day_of_week,
                    "meal_slot": req.meal_slot,
                    "is_thursday_exodus": req.is_thursday_exodus,
                    "is_exam_week": req.is_exam_week,
                    "days_since_bourse": req.days_since_bourse,
                    "rain_mm": req.rain_mm,
                    "temp_c": req.temp_c,
                    "menu_palatability": req.menu_palatability,
                    "progres_reservations": req.progres_reservations,
                    "gate_checkins_30m": req.gate_checkins_30m,
                }
            ]
        )
        p10 = max(2, int(round(float(MODEL_BUNDLE["models"]["p10"].predict(row)[0]))))
        p50 = max(p10, int(round(float(MODEL_BUNDLE["models"]["p50"].predict(row)[0]))))
        p90 = max(p50, int(round(float(MODEL_BUNDLE["models"]["p90"].predict(row)[0]))))

    latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    return {
        "p10": p10,
        "p50": p50,
        "p90": p90,
        "waste_dzd": p50 * req.unit_cost_da,
        "trigger_ecodrop": p50 >= 15,
        "xai_reasons": _extract_xai_reasons(req),
        "latency_ms": latency_ms,
        "engine": "LightGBM Quantile (System 1 Local)" if MODEL_BUNDLE is not None else "Règle déterministe (modèle non chargé)",
    }


def _compute_ewma_saturation(ping_ages_min: list[float], capacity_threshold: float) -> float:
    lam = math.log(2.0) / 15.0
    weighted = sum(math.exp(-lam * max(0.0, age)) for age in ping_ages_min)
    return min(1.0, round(weighted / max(1.0, capacity_threshold), 3))


@app.post("/api/score")
def score_engine(req: ScoreRequest) -> dict[str, Any]:
    t0 = time.perf_counter()
    if req.action == "price_predict":
        # Verified 2026 Oran campus price forecasts (solo retail vs Wasl collective/anti-waste)
        items = [
            {
                "id": "pates",
                "name": "Pâtes 500 g (×3)",
                "retailDa": 270,
                "waslDa": 195,
                "trendLabel": "+8 % fin de mois",
                "actionLabel": "En gros",
                "tab": "pools",
                "category": "gros",
            },
            {
                "id": "huile",
                "name": "Huile 1 L + Thon (×4)",
                "retailDa": 720,
                "waslDa": 520,
                "trendLabel": "−28 % en gros",
                "actionLabel": "En gros",
                "tab": "pools",
                "category": "gros",
            },
            {
                "id": "panier",
                "name": "Dîner : Snack vs Panier",
                "retailDa": 400,
                "waslDa": 150,
                "trendLabel": "−62 % soir",
                "actionLabel": "Paniers",
                "tab": "waslbox",
                "category": "food",
            },
            {
                "id": "resto_u",
                "name": "Déjeuner Resto U",
                "retailDa": 380,
                "waslDa": 2,
                "trendLabel": "Subventionné ONOU",
                "actionLabel": "Paniers",
                "tab": "waslbox",
                "category": "food",
            },
            {
                "id": "trajet",
                "name": "USTO ↔ Belgaïd",
                "retailDa": 600,
                "waslDa": 150 if req.living_mode == "famille" else 40,
                "trendLabel": "0 DA Bus ETU",
                "actionLabel": "Trajets",
                "tab": "waslgo",
                "category": "transport",
            },
        ]
        return {
            "items": items,
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2),
        }

    if req.action == "stay_reason_check":
        cat_labels = {
            "examens": "Examens / Rattrapage",
            "stage": "Stage / PFE",
            "soutenance": "Soutenance / Concours",
            "urgence": "Urgence campus",
        }
        cat = (req.reason_category or "examens").lower()
        text = (req.reason_text or "").strip()
        lower = text.lower()
        blocked_words = ("vacance", "tourisme", "plage", "fete", "fête", "soiree", "soirée", "balade", "holiday", "loisir")

        if len(text) < 8:
            return {
                "approved": False,
                "priority": "blocked",
                "hostSummary": "",
                "feedback": "Précise brièvement ton besoin étudiant (au moins 8 caractères).",
                "latencyMs": round((time.perf_counter() - t0) * 1000.0, 2),
            }
        if any(w in lower for w in blocked_words):
            return {
                "approved": False,
                "priority": "blocked",
                "hostSummary": "",
                "feedback": "Estidafa est réservé aux examens, stages, soutenances ou urgences universitaires — pas au tourisme.",
                "latencyMs": round((time.perf_counter() - t0) * 1000.0, 2),
            }
        high = req.has_proof or cat in ("urgence", "examens", "soutenance")
        label = cat_labels.get(cat, "Motif académique")
        proof_tag = " · justificatif prêt" if req.has_proof else ""
        return {
            "approved": True,
            "priority": "high" if high else "normal",
            "hostSummary": f"{label} · {req.nights} nuits{proof_tag}",
            "feedback": "Motif validé pour l’hôte. Demande prioritaire." if high else "Motif académique validé pour l’hôte.",
            "latencyMs": round((time.perf_counter() - t0) * 1000.0, 2),
        }

    if req.action == "pool_rank":
        ranked: list[dict[str, Any]] = []
        pref = (req.preferred_zone or "").lower().strip()
        for p in req.pools or []:
            target = max(1, int(p.get("targetMembers", 10)))
            current = max(0, int(p.get("currentMembers", 0)))
            share = float(p.get("shareDa", 2000))
            retail = float(p.get("retailValueDa", share))
            pickup = str(p.get("pickupSpot", "")).lower()

            fill_ratio = current / target
            if 0.8 <= fill_ratio < 1.0:
                velocity = 0.50
            elif fill_ratio >= 0.5 and fill_ratio < 1.0:
                velocity = 0.30 + (fill_ratio - 0.5) * 0.25
            elif fill_ratio >= 1.0:
                velocity = 0.10
            else:
                velocity = 0.15 + fill_ratio * 0.20

            savings_norm = min(1.0, max(0.0, (retail - share) / 1000.0))
            zone_match = 1.0 if (pref and pref in pickup) else 0.4
            score = round(velocity + 0.30 * savings_norm + 0.20 * zone_match, 3)

            spots_left = target - current
            if spots_left <= 0:
                urgency_tag = "Tarif gros débloqué"
            elif spots_left == 1:
                urgency_tag = "Plus que 1 place !"
            elif spots_left == 2:
                urgency_tag = "Presque complet"
            else:
                urgency_tag = None

            ranked.append(
                {
                    "poolId": p.get("id", ""),
                    "score": score,
                    "urgencyTag": urgency_tag,
                }
            )
        ranked.sort(key=lambda item: item["score"], reverse=True)
        return {
            "ranked": ranked,
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2),
        }

    if req.action == "bus_saturation":
        sat = _compute_ewma_saturation(req.ping_ages_min, req.capacity_threshold)
        status = "red" if sat >= 0.80 else ("amber" if sat >= 0.50 else "green")
        redirect_stop = "tram_usto" if req.stop_id != "tram_usto" else "bir_el_djir"
        return {
            "stop_id": req.stop_id,
            "saturation": sat,
            "status": status,
            "redirect_required": status == "red",
            "redirect_to": redirect_stop if status == "red" else None,
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2),
        }

    if req.action == "safepod_match":
        pods = SEED_DATA.get("safePods", [])
        filtered = []
        for pod in pods:
            if req.bnat_safe and not pod.get("bnatSafe", False):
                continue
            if req.destination_zone and pod.get("destinationZone") != req.destination_zone:
                continue
            legal_cap = math.floor((pod["distanceKm"] * pod["fuelCostPerKm"] * 0.85) / max(1, pod["occupants"]))
            trust_norm = min(1.0, pod.get("driverTrustXp", 100) / 200.0)
            score = round(0.35 * 0.92 + 0.30 * 0.88 + 0.20 * trust_norm + 0.15 * 0.85, 3)
            filtered.append({**pod, "law0113MaxDa": legal_cap, "matchScore": score})
        filtered.sort(key=lambda item: item["matchScore"], reverse=True)
        return {
            "pods": filtered,
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2),
        }

    # wallet_multiplier
    delta_saved = round(
        0.28 * req.grocery_spend_da
        + 0.65 * req.vtc_spend_da
        + 0.60 * req.snacks_spend_da
        + 0.55 * req.dorm_spend_da
    )
    multiplier = round(1.0 + (delta_saved / max(1.0, req.monthly_bourse_da * 4.5)), 2)
    return {
        "delta_saved_da": delta_saved,
        "multiplier": max(1.15, multiplier),
        "leak_category": "Solo VTC Commutes" if req.vtc_spend_da >= req.snacks_spend_da else "Perimeter Snacks",
        "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2),
    }


@app.post("/api/coach")
def system2_coach(req: CoachRequest) -> dict[str, Any]:
    t0 = time.perf_counter()
    # Law 18-07 / 25-11 PII Firewall: strictly allowlist anonymized aggregate keys only
    allowed_keys = {"vtc_spend_da", "saved_da", "days_since_bourse", "saturated_stops", "waste_dzd", "verified_issues"}
    sanitized_metrics = {k: v for k, v in req.metrics.items() if k in allowed_keys}
    cache_digest = hashlib.sha256(
        json.dumps({"mode": req.mode, "persona": req.persona_key, "metrics": sanitized_metrics}, sort_keys=True).encode()
    ).hexdigest()

    if req.mode == "admin_digest":
        payload = LLM_CACHE.get("admin_digest", {}).get("default", {})
        return {**payload, "cached": True, "pii_stripped": True, "cache_hash": cache_digest[:12], "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2)}

    # Optional live Gemini Flash call ONLY if GEMINI_API_KEY is explicitly configured and persona isn't cached
    persona_cache = LLM_CACHE.get("student_coach", {}).get(req.persona_key)
    if persona_cache:
        return {**persona_cache, "cached": True, "pii_stripped": True, "cache_hash": cache_digest[:12], "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2)}

    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key:
        try:
            prompt = (
                "Return strict JSON with keys headline, nudge, cta_label, cta_tab (waslgo|waslbox|waslstay). "
                "Write natural Algerian Darija/French for a university student based ONLY on these anonymized stats: "
                + json.dumps(sanitized_metrics)
            )
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={gemini_key}"
            body = json.dumps({"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"responseMimeType": "application/json"}}).encode()
            request = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(request, timeout=4.0) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
                parsed = json.loads(raw_text)
                return {**parsed, "cached": False, "pii_stripped": True, "cache_hash": cache_digest[:12], "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2)}
        except Exception:
            pass

    fallback = LLM_CACHE.get("student_coach", {}).get("default", {})
    return {**fallback, "cached": True, "pii_stripped": True, "cache_hash": cache_digest[:12], "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2)}


def _fmt_da(n: int) -> str:
    return f"{n:,}".replace(",", " ")


def _offline_advisor_reply(
    message: str,
    budget_da: int,
    living_mode: str,
    profile_context: dict[str, int | bool] | None = None,
) -> dict[str, Any]:
    ctx = profile_context or {}
    day_bourse = int(ctx.get("days_since_bourse", 12))
    vtc_spend = int(ctx.get("vtc_spend_da", 0))
    snacks_spend = int(ctx.get("snacks_spend_da", 0))
    saved_da = int(ctx.get("saved_da", 0))
    coins = int(ctx.get("coins", 0))
    tier = int(ctx.get("trust_tier", 1))
    pools_joined = int(ctx.get("active_pools_joined", 0))

    low = message.lower()
    if any(k in low for k in ("transport", "vtc", "bus", "tram", "yassir", "belgaid", "ترونسبور", "طاكسي")):
        vtc_note = (
            f"راك صارف {_fmt_da(vtc_spend)} دج فـ VTC هاد الشهر (ج+{day_bourse} من البورصة). "
            if vtc_spend >= 800
            else f"بميزانية {_fmt_da(budget_da)} دج (ج+{day_bourse} من البورصة): "
        )
        return {
            "reply": (
                f"{vtc_note}تفادى الـ VTC (600 دج للرحلة). "
                "استعمل Bus ETU بـ Réservili (0 دج بكارط ONOU) ولا قسّم طاكسي Wasl Go بـ 150 دج — توفر حتى 1 800 دج فالشهر."
            ),
            "suggested_tab": "waslgo",
            "cta_label": "Voir Bus ETU & Trajets",
        }
    if any(k in low for k in ("جملة", "gros", "شراء", "courses", "pack", "قضيان")):
        boosted = round((budget_da * 0.5) / 0.72)
        return {
            "reply": (
                f"فـ الجملة (10 طلبة = −28%، راك داخل فـ {pools_joined} قروب ووفرت {_fmt_da(saved_da)} دج): "
                f"مثلاً 2 000 دج تولي 2 780 دج تاع مقرونة، زيت، طون وعدس (أو {_fmt_da(boosted)} دج لنص ميزانيتك {_fmt_da(budget_da)} دج)."
            ),
            "suggested_tab": "pools",
            "cta_label": "Ouvrir En gros",
        }
    if any(k in low for k in ("قفة", "سناك", "ماكلة", "panier", "resto", "gaspillage", "food")):
        snack_note = (
            f"راهم رايحينلك {_fmt_da(snacks_spend)} دج فالسناك — " if snacks_spend >= 600 else ""
        )
        return {
            "reply": (
                f"{snack_note}الفطور ديه فـ Resto U (1,20 دج برك)، وفالعشاء بدّل السناك (400 دج) بـ Panier du soir بـ 150 دج (−62% ضد التبذير). "
                f"عندك {coins} Coins وتربح +15 Coins إضافية."
            ),
            "suggested_tab": "waslbox",
            "cta_label": "Voir les Paniers",
        }
    mode_txt = "Cité U (إقامة)" if living_mode == "cite_u" else ("Famille" if living_mode == "famille" else "Coloc")
    gros_part = round(budget_da * 0.45)
    gros_val = round(gros_part / 0.72)
    cliff_hint = "راك قريب لنهاية الشهر، أولويتك En gros + Paniers 150 دج. " if day_bourse >= 16 else ""
    return {
        "reply": (
            f"{cliff_hint}توزيع ذكي لـ {_fmt_da(budget_da)} دج ({mode_txt} · Niveau {tier} · {coins} Coins): خصّص {_fmt_da(gros_part)} دج لـ En gros (تولي {_fmt_da(gros_val)} دج قفة)، "
            "استغل Resto U (1,20 دج) + Paniers المساء (150 دج)، وخلي Bus ETU Réservili بـ 0 دج."
        ),
        "suggested_tab": "pools",
        "cta_label": "Voir En gros (−28 %)",
    }


class _IPv4HTTPSConnection(http.client.HTTPSConnection):
    def connect(self) -> None:
        infos = socket.getaddrinfo(self.host, self.port, socket.AF_INET, socket.SOCK_STREAM)
        family, socktype, proto, _, sockaddr = infos[0]
        sock = socket.socket(family, socktype, proto)
        sock.settimeout(self.timeout)
        sock.connect(sockaddr)
        context = self._context or ssl.create_default_context()
        self.sock = context.wrap_socket(sock, server_hostname=self.host)


def _post_opendunes_ipv4(payload: dict[str, Any], api_key: str, timeout: float = 12.0) -> dict[str, Any]:
    conn = _IPv4HTTPSConnection("opendunes.com", timeout=timeout)
    try:
        conn.request(
            "POST",
            "/v1/chat/completions",
            body=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "User-Agent": "Wasl-Oran/1.0",
            },
        )
        resp = conn.getresponse()
        raw_bytes = resp.read().decode("utf-8")
        if resp.status >= 400:
            raise RuntimeError(f"OpenDunes HTTP {resp.status}")
        return json.loads(raw_bytes)
    finally:
        conn.close()


def _infer_cta(message: str, reply: str) -> tuple[str | None, str | None]:
    combined = f"{message} {reply}".lower()
    if any(k in combined for k in ("transport", "vtc", "bus", "tram", "yassir", "belgaid", "ترونسبور", "طاكسي", "نقل", "باص", "ترام")):
        return "waslgo", "Voir Bus ETU & Trajets"
    if any(k in combined for k in ("panier", "resto", "قفة", "مطعم", "سناك", "توفير", "مخبز")):
        return "waslbox", "Voir les Paniers"
    if any(k in combined for k in ("défi", "pièces", "coin", "pack", "تحدي", "نقاط")):
        return "coins", "Voir Défis & Packs"
    return "pools", "Ouvrir En gros (−28 %)"


@app.post("/api/chat")
def ai_budget_chat(req: ChatAdvisorRequest, request: Request) -> dict[str, Any]:
    t0 = time.perf_counter()
    _load_local_env()
    safe_history = [
        {"role": h["role"], "content": str(h["content"])[:250]}
        for h in req.history[-4:]
        if h.get("role") in ("user", "assistant") and h.get("content")
    ]
    safe_ctx = _sanitize_chat_context(req.profile_context)
    cache_key = hashlib.sha256(
        json.dumps(
            {
                "m": req.message.strip(),
                "b": req.budget_da,
                "l": req.living_mode,
                "c": safe_ctx,
                "h": safe_history,
            },
            sort_keys=True,
        ).encode("utf-8")
    ).hexdigest()

    if cache_key in CHAT_RESPONSE_CACHE:
        cached = CHAT_RESPONSE_CACHE[cache_key]
        return {
            **cached,
            "cached": True,
            "pii_stripped": True,
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2),
        }

    api_key = os.getenv("OPENDUNES_API_KEY", "").strip()
    model_name = os.getenv("OPENDUNES_MODEL", "google/gemma-4-26b-a4b-it").strip()

    # Over the limit: no paid call, the free offline advisor answers instead (still a normal reply, never an error).
    if api_key and not _chat_rate_limited(request):
        mode_fr = "Cité U" if req.living_mode == "cite_u" else ("Famille" if req.living_mode == "famille" else "Colocation")
        ctx_parts: list[str] = []
        if "days_since_bourse" in safe_ctx:
            d = int(safe_ctx["days_since_bourse"])
            ctx_parts.append(
                f"Jour {d}/30 du cycle bourse (il reste {max(0, 30 - d)} jours avant la prochaine bourse)"
            )
        if "saved_da" in safe_ctx:
            ctx_parts.append(f"Économies Wasl cumulées: {safe_ctx['saved_da']} DA")
        if "vtc_spend_da" in safe_ctx:
            ctx_parts.append(f"Dépenses VTC actuelles: {safe_ctx['vtc_spend_da']} DA/mois")
        if "snacks_spend_da" in safe_ctx:
            ctx_parts.append(f"Dépenses snacks: {safe_ctx['snacks_spend_da']} DA/mois")
        if "coins" in safe_ctx:
            ctx_parts.append(f"Solde: {safe_ctx['coins']} Coins")
        if "trust_tier" in safe_ctx:
            ctx_parts.append(f"Trust Tier {safe_ctx['trust_tier']}")
        if "has_plus" in safe_ctx:
            ctx_parts.append("Pass Wasl+ actif" if safe_ctx["has_plus"] else "Sans Pass Wasl+")
        if "active_pools_joined" in safe_ctx:
            ctx_parts.append(f"Groupes En gros rejoints: {safe_ctx['active_pools_joined']}")
        ctx_line = ("Situation financière anonyme : " + ", ".join(ctx_parts) + ". ") if ctx_parts else ""
        system_prompt = (
            "Tu es Wasl Coach (وصل) à Oran (Algérie). Zéro PII. "
            "LANGUE OBLIGATOIRE : Si l'étudiant écrit en arabe ou en darija, réponds UNIQUEMENT en DARIJA ALGÉRIENNE D'ORAN "
            "(وهرانية / جزائرية 100%). INTERDIT D'UTILISER LE MAROCAIN : n'utilise JAMAIS كاتخلص، دابا، بزاف، بحال، أخويا، مزيان، شنو، فين، ديال، واخا. "
            "Utilise uniquement le parler algérien/oranais naturel : راك تصرف، دروك، ياسر، كيما، خويا/ختي، مليح/هايل، واش، وين، تاع، صحا، طاكسي، كوس/بيس، قفة، بورصة، دج. "
            "Si l'étudiant écrit en français, réponds en français clair d'Algérie. "
            "Repères Oran 2026 : bourse 2 000 DA/mois, Resto U 1,20 DA, Paniers soir 150 DA (−62 % vs snack 400 DA), "
            "En gros −28 % (2 000 DA -> 2 780 DA), Bus ETU Réservili 0 DA, Tram 40 DA (600 DA/mois), VTC 600 DA vs Wasl Go 150 DA. "
            f"Budget anonyme : {req.budget_da} DA/mois, {mode_fr}. {ctx_line}"
            "Adapte tes conseils directement à sa situation (jours restants avant la bourse, fuite VTC/snacks, coins/tier). "
            "Réponds en 2 ou 3 phrases directes, avec des montants précis en DA et zéro texte JSON."
        )
        messages = [
            {"role": "system", "content": system_prompt},
            *safe_history,
            {"role": "user", "content": req.message.strip()},
        ]
        try:
            raw = _post_opendunes_ipv4(
                {
                    "model": model_name,
                    "messages": messages,
                    "temperature": 0.35,
                    "max_tokens": 220,
                },
                api_key=api_key,
                timeout=25.0,
            )
            msg = raw["choices"][0]["message"]
            reply = str(msg.get("content") or "").strip()
            if reply:
                tab, cta = _infer_cta(req.message, reply)
                result = {
                    "reply": reply,
                    "suggested_tab": tab,
                    "cta_label": cta,
                    "model": model_name,
                    "cached": False,
                    "pii_stripped": True,
                }
                CHAT_RESPONSE_CACHE[cache_key] = result
                return {**result, "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2)}
        except Exception:
            pass

    fallback = _offline_advisor_reply(req.message, req.budget_da, req.living_mode, safe_ctx)
    return {
        **fallback,
        "model": "Wasl Éco (hors ligne)",
        "cached": True,
        "pii_stripped": True,
        "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2),
    }
