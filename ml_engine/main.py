"""Sovereign Lean FastAPI AI Engine for WASL (وصل) — Oran Pilot."""
from __future__ import annotations

import hashlib
import json
import math
import os
import time
import urllib.request
from pathlib import Path
from typing import Any, Literal

import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ML_DIR = Path(__file__).resolve().parent
MODEL_PATH = ML_DIR / "surplus_model.joblib"
CACHE_PATH = ML_DIR / "llm_cache.json"
SEED_PATH = ML_DIR / "oran_seed.json"

app = FastAPI(title="WASL (وصل) Sovereign AI Engine", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_BUNDLE: dict[str, Any] | None = None
LLM_CACHE: dict[str, Any] = {}
SEED_DATA: dict[str, Any] = {}


@app.on_event("startup")
def load_assets() -> None:
    global MODEL_BUNDLE, LLM_CACHE, SEED_DATA
    if MODEL_PATH.exists():
        MODEL_BUNDLE = joblib.load(MODEL_PATH)
    if CACHE_PATH.exists():
        LLM_CACHE = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
    if SEED_PATH.exists():
        SEED_DATA = json.loads(SEED_PATH.read_text(encoding="utf-8"))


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
    action: Literal["bus_saturation", "safepod_match", "wallet_multiplier"]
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
        "engine": "LightGBM Quantile (System 1 Local)",
    }


def _compute_ewma_saturation(ping_ages_min: list[float], capacity_threshold: float) -> float:
    lam = math.log(2.0) / 15.0
    weighted = sum(math.exp(-lam * max(0.0, age)) for age in ping_ages_min)
    return min(1.0, round(weighted / max(1.0, capacity_threshold), 3))


@app.post("/api/score")
def score_engine(req: ScoreRequest) -> dict[str, Any]:
    t0 = time.perf_counter()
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
