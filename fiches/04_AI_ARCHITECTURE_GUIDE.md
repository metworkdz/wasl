# Fiche 04 — 7-Model AI Architecture & Data Guide

## 1. Core AI Design Philosophy

**Rule #1: Do NOT use an LLM for math, routing, forecasting, or ranking.**
Using an LLM for everything is slow (`1–4 seconds`), expensive, hallucinates numbers, and violates Algerian data privacy if PII is sent abroad. Instead, **WASL (وصل)** uses a production-grade **Two-Tier Sovereign AI Architecture**:

- **System 1 (Models 1–5 — Local ML & Math):** Runs locally inside Python (`FastAPI` + `LightGBM` / `scikit-learn` / `numpy`) with an in-browser TypeScript fallback.
  - **Latency:** `<15 ms` | **API Cost:** `0 DA` | **Privacy:** 100% sovereign (zero external calls).
- **System 2 (Models 6–7 — Zero-PII Cached LLM):** Calls a fast structured-JSON model (e.g., `DeepSeek V4 Flash` or `Llama 4 Scout`) strictly through a **PII Stripper + SHA-256 Deterministic Cache** + offline fallback.
  - **Total Hackathon API Spend:** `<20 DA` out of `~500 DA` budget.

---

## 2. End-to-End AI Data Flow

```mermaid
flowchart TD
    ACT["Student Action<br/>(Bus Ping, Claim Box, Join Squad, Spend Log)"] --> S1["System 1 Local Engine (<15 ms, 0 DA)<br/>Models 1–5"]
    S1 -->|"Real-time Decisions"| UI["Clean 2D App & Map Updates"]
    S1 -->|"Aggregated Stats Only"| PII["PII Stripper<br/>(Removes Names, IDs, Phones, Raw GPS)"]
    PII -->|"SHA-256(normalized_json)"| CACHE{"Deterministic Cache<br/>Hit?"}
    CACHE -->|"Yes (0 ms / 0 DA)"| COACH["System 2 Output<br/>Darija Coach & Admin Digest"]
    CACHE -->|"No"| LLM["Budget LLM (<120 tokens JSON)"]
    LLM -->|"Store in Cache"| CACHE
```

---

## 3. Detailed Specification of All 7 Models

### Model 1 — Food Surplus & Waste Forecaster (System 1)
- **Problem Solved:** Resto U and perimeter bakeries throw away `10–20%` of food because they don't see attendance drops 2–4 hours ahead.
- **Algorithm:** `LightGBM` Quantile Regressor (`alpha = 0.10, 0.50, 0.90`).
- **Inputs:** Cyclical `day_of_week`, `meal_slot`, `is_thursday_exodus` (`-45%` dinner drop), `is_exam_week`, `days_since_bourse`, `rain_mm`, `temp_c`, `menu_palatability_index` (`1–5`), `progres_reservations_t_minus_2h`, `gate_checkins_30m`.
- **Outputs:**
  - Quantile surplus portions: $[\hat{y}_{p10}, \hat{y}_{p50}, \hat{y}_{p90}]$
  - Estimated DZD waste: $\hat{y}_{p50} \times 380\text{ DA}$ (Resto U) or $\hat{y}_{p50} \times 250\text{ DA}$ (bakery)
  - Top 2 **Explainable XAI Reason Tags** (e.g., `["Thursday Exodus: -42%", "Rain: -14%"]`)
- **Automated Trigger:** If $\hat{y}_{p50} \ge 15$ portions 2 hours before close → auto-spawns a `Sunset Eco-Drop` pin and triggers Progrès reservation reminders.

---

### Model 2 — Mass-Movement & SafePod Optimizer (System 1, `<10 ms`)
- **Problem Solved:** Eliminates blind bus waiting at USTO/Belgaid chokepoints and matches compatible ride-shares legally and safely.

#### 2A. Bus Saturation State Machine (EWMA)
Applies an Exponentially Weighted Moving Average to `"Bus Full"` student pings with a 15-minute half-life:
$$S_i(t) = \min\left(1,\; \frac{\sum_{k \in \text{pings}(i)} w_k \cdot e^{-\lambda(t - t_k)}}{C_i}\right), \quad \lambda = \frac{\ln 2}{15\text{ min}}$$
- **`< 0.50`:** Green (Normal flow)
- **`0.50 – 0.79`:** Amber (Filling up)
- **`>= 0.80`:** **Red Pulse Mass Redirect** — reroutes incoming students to the lowest-saturation nearby gate/stop, auto-spawns a 4-seat `SafePod`, and raises a transport alert in the Admin View.

#### 2B. Constrained SafePod Graph Matcher
- **Hard Pre-Filters (Never Violated):**
  1. **Female Safety:** If `bnat_safe == True`, strictly require `driver.gender == 'F' AND verified == True`.
  2. **Law 01-13 Fuel Cap:**
     $$\text{MaxContribution}_{DA} = \left\lfloor \frac{\text{Distance}_{km} \times \text{FuelCost}_{DA/km} \times 0.85}{\text{TotalOccupants}} \right\rfloor$$
- **Compatibility Score:**
  $$\text{Score}(u,v) = 0.35\,\text{GeoProx} + 0.30\,\text{TimeOverlap} + 0.20\,\text{TrustNorm} + 0.15\,\text{SameFaculty}$$

---

### Model 3 — `Souk El-Cité` & `Wholesale Squad` Recommender (System 1)
- **Problem Solved:** Connects graduating/moving seniors with incoming freshmen in the exact same pavilion (`0 DA` delivery) and speeds up `10 × 2,000 DA` grocery pool closures.
- **Dorm Resale Formula (Contextual Cosine Ranker):**
  $$R(u, i) = 0.35\,\mathbb{I}(\text{SamePavilion}) + 0.30\,\frac{\vec{u}\cdot\vec{i}}{\Vert\vec{u}\Vert\Vert\vec{i}\Vert} + 0.20\,\text{BudgetFit}(u,i) + 0.15\,\text{SellerTrust}(i)$$
  - Applies a **`1.4x` seasonal boost** (e.g., mini-heaters and kettles in winter) and prioritizes graduating M2 move-out kits for incoming L1 students in the same faculty (Architecture T-squares, Medicine lab coats, CS/Finance textbooks).
- **Wholesale Squad Velocity Ranker:** Prioritizes open `10 × 2,000 DA` squads closest to completion (`9/10`, `8/10`) in the user's residence block so pools lock quickly.

---

### Model 4 — Behavioral Money & Spending-Leak Analyzer (System 1)
- **Problem Solved:** Students don't realize how solo VTCs, daily retail snacks, and solo groceries erase a `2,000 DA` scholarship—or how much collective coordination saves.
- **Algorithm:** `K-Means` clustering ($k = 4$) + deterministic counterfactual savings engine.
- **4 Student Spending Personas:**
  1. `Commute Bleeder` (high VTC/taxi leakage)
  2. `Retail Leakage Shopper` (high solo mini-market grocery/snack spend)
  3. `Day-15 Cliff Student` (wallet `< 300 DA` before Day 18)
  4. `Collective Optimizer` (actively using SafePods, Squads, and Eco-Drops)
- **Counterfactual Monthly Recovery Formula:**
  $$\Delta\text{Saved}_{DA} = 0.28\,S_{\text{grocery}} + 0.65\,S_{\text{vtc}} + 0.60\,S_{\text{snacks}} + 0.55\,S_{\text{dorm}}$$
- **Headline KPI:** **Effective Purchasing Power Multiplier** (e.g., **`1.42x`** — meaning `2,000 DA` delivers **`2,840 DA`** of real monthly utility).

---

### Model 5 — Trust Shield & Anti-Abuse Guard (System 1)
- **Problem Solved:** Prevents fake civic alerts, coin-farming loops, and unverified Buffer Housing requests.
- **3 Built-In Safety Mechanisms:**
  1. **Spatial Quorum Consensus:** Any civic report remains `PENDING (0 Coins)` until **`>= 3` independent verified student IDs within `150m` and `15 minutes`** corroborate it → flips to `VERIFIED (+10 Coins)` and alerts Admin View.
  2. **Coin-Farming Detector (`Isolation Forest`):** Evaluates `[rides_same_partner_7d, reports_per_hour, qr_claim_to_pickup_ratio, session_velocity]`. When anomaly score **`> 0.75`**, coin minting is automatically paused.
  3. **Tier 2 Housing Gate:** Enforces `TrustXP >= 100`, `VerifiedID == 1`, `AnomalyFlag == 0`, and `CompletedPeerActions >= 2` before any Buffer Housing request is allowed.

---

### Model 6 — Darija / French Smart Money Coach (System 2 Cached LLM)
- **Problem Solved:** Raw charts don't motivate behavior change; culturally natural Darija/French nudges do.
- **Inputs (Zero PII per Law 18-07/25-11):** Anonymized Model 4 JSON only (`persona`, `days_since_bourse`, `top_leak_category`, `potential_savings_da`, `multiplier`).
- **Output:** Strict compact JSON (`<120` output tokens):
  ```json
  {
    "headline": "راك تصرف 65% من البورصة في الطرونسبور!",
    "nudge": "انضم لـ SafePod USTO–Belgaid غدوة الصباح ووفر 450 دج في الرحلة.",
    "cta_action": "open_safepod_tab"
  }
  ```
- **Caching:** Keyed by `SHA-256` of normalized Model 4 inputs. Stage demo scenarios are pre-cached (`0 ms` response).

---

### Model 7 — ONOU / Campus Admin Executive Digest (System 2 Cached LLM)
- **Problem Solved:** Campus/ONOU officials get overwhelmed by raw logs and need a clear daily priority list.
- **Inputs (Zero PII):** Aggregated 24h outputs from Models 1, 2A, and 5 (`predicted_waste_dzd`, `saturated_stops`, `corroborated_maintenance_clusters`).
- **Output:** Strict 3-bullet operational action plan ranked by **students impacted** and **DZD saved** (e.g., *1. Deploy extra 16:00 bus / SafePod spillover at USTO Gate 1 (420 students impacted); 2. Trigger Thursday dinner reduction alert at Resto U (-68,400 DA waste); 3. Dispatch maintenance to Residence B2 heating cluster (14 corroborated reports)*).

---

## 4. Synthetic Oran Behavioral Data Generator (`generate_oran_data.py`)

Never seed flat random numbers. `generate_oran_data.py` generates realistic Oran campus dynamics exported to `oran_seed.json`:
1. **Thursday Exodus Curve:** Multiplies Resto U Thursday dinner turnout by `0.55` and spikes departure gate bus saturation between `11:30–14:30`.
2. **Day-20 Bourse Cliff:** Simulates **200 Oran students over 30 days**—Days `1–12` show higher solo retail/snack spend; Days `18–30` show balances `< 300 DA`, triggering measurable spikes in `Wholesale Squads`, `Sunset Eco-Drops`, and `Souk El-Cité` activity.
3. **Lecture Chokepoint Pulses:** Injects realistic `"Bus Full"` bursts at **`08:10`, `11:45`, and `16:05`** at USTO Gate 1 and Belgaid Pole to trigger live Model 2A redirects.
4. **Faculty Dorm Inventory:** Seeds **40 realistic items** (kettles, mini-heaters, desk lamps, Wi-Fi routers, lab coats, T-squares, textbooks) mapped across USTO/Belgaid pavilions and faculties (Architecture, CS, Medicine, Finance).
