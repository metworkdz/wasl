# Fiche 03 — System Architecture & Complete Function List (For Aymen & Engineering)

This is the exact technical blueprint for building **WASL (وصل) — Oran Pilot** as a clean, **zero-3D** web application in 20–24 hours.

---

## 1. Clean UI/UX Specification (Zero 3D)

**Design Direction:** Minimalist, crisp, high-contrast dark-slate interface (`slate-950` / `slate-900` surfaces) with **purposeful semantic color pins only** (`Blue` Transport, `Green` Food, `Orange` Living/Co-op, `Red` Civic Alerts). No generic AI sparkles, no rainbow gradients, no 3D canvas overhead.

### Navigation & Layout
1. **Slim Top HUD Bar (Always Visible):**
   - **Left:** Brand mark (`WASL (وصل) • ORAN`) + **Trust Shield Pill** (`Tier 2 • 125 XP`) + **Campus Coins** (`340 Coins`) + clickable **Smart Money Meter** (`+3,850 DA Saved • 1.42x`).
   - **Right:** **`Bnat-Safe` Lock Toggle** + **`Student ↔ Admin` View Switcher** + **1-Click Demo Persona Switcher** (replaces slow auth screens).
2. **Clean 5-Tab Workspace + Centerpiece 2D Corridor Map:**
   - **Tab 1 — `Home / Map`:** Full-width **2D Oran Corridor Map** (USTO-MB ↔ Tramway Terminus ↔ Belgaid Pole ↔ Es-Sénia / Hassi Ameur) with 4 pulsing pin layers. Clicking any pin opens a single **Right-Hand Sliding Context Drawer** (no leaving the map).
   - **Tab 2 — `Move` (`SafePods`):** Ride-split matcher, `Bnat-Safe` filter, Law 01-13 fare breakdown, and `"Bus Full"` / `"Simulate 16:00 Rush"` trigger.
   - **Tab 3 — `Buy & Eat`:** `Wholesale Squads (10 × 2,000 DA)` + `Sunset Eco-Drops` + **Zero-Stigma QR Toggle**.
   - **Tab 4 — `Living`:** `Souk El-Cité` same-pavilion dorm resale + `Verified Buffer Stays` (Tier-2 gated Safety Dossier + *"Share Safety Sheet with Parents"*).
   - **Tab 5 — `Profile & Coach`:** Dual-currency wallet history, streaks (`Eco-Guardian`, `Squad Captain`), **Coin Rewards Store**, and **Smart Money Coach** modal.
3. **Mass-Flow Admin Overlay:** Flipping `Student ↔ Admin` overlays crowd-redirect route arrows, predicted daily DZD waste saved, corroborated maintenance clusters, and the 3-bullet ONOU Executive Digest directly onto the 2D map.

---

## 2. Tech Stack & Offline-First Stage Strategy

| Layer | Choice | Why |
| :--- | :--- | :--- |
| **Frontend** | `Vite + React + TypeScript + Tailwind CSS` | Fast builds, zero SSR/WebGL complexity, shared state store. |
| **2D Map** | `Leaflet` (dark tile layer + SVG/canvas fallback) | Lightweight, works on budget phones; falls back cleanly to local corridor SVG/GeoJSON if tile CDN is offline. |
| **Backend / AI** | `Python 3.11 + FastAPI + LightGBM + scikit-learn + numpy` | Serves real System 1 predictions in `<15 ms` and exposes Swagger `/docs` for technical judges. |
| **Shared Contract** | `oran_seed.json` (copied/shared across `ml_engine/` & `web_app/`) | Guarantees UI and ML agree on personas, coordinates, prices, and items—and provides **100% offline stage fallback** if FastAPI or Wi-Fi drops. |

---

## 3. Complete Function List (Ready for Aymen)

Priority tags: **`P0`** = Must ship for the 3-minute stage demo | **`P1`** = Secondary depth & polish.

### A. App Shell, Personas & Global State (`web_app/src/store/`)
- **`switchDemoPersona(personaId)` `[P0]`** — 1-click switches between:
  - *Amira (Tier 2 • 125 XP • Female — Buffer Housing unlocked + `Bnat-Safe`)*
  - *Yacine (Tier 1 • 65 XP • Male — proves Buffer Housing Tier-2 lock)*
  - *ONOU / Campus Admin*
- **`toggleBnatSafeMode(enabled)` `[P0]`** — Global filter restricting `SafePods` and `Buffer Stays` strictly to verified female drivers/riders/hosts.
- **`toggleViewMode("student" | "admin")` `[P0]`** — Flips the 2D map and dashboard between Student Utility and Mass-Flow Admin Intelligence.
- **`updateWalletAndTrust({ xpDelta, coinsDelta, daSavedDelta })` `[P0]`** — Mutates Top HUD counters live with toast feedback and recalculates `Tier 0 / Tier 1 / Tier 2`.
- **`getFallbackOrApi(endpoint, payload)` `[P0]`** — Calls `http://localhost:8000/api/...` with a short timeout and seamlessly returns local `oran_seed.json` deterministic math on failure.

### B. 2D Oran Corridor Map (`web_app/src/components/OranMap.tsx`)
- **`renderOranCorridorMap()` `[P0]`** — Initializes dark-slate 2D map centered on USTO-MB (`35.7058, -0.5798`), Belgaid (`35.7365, -0.5310`), and Es-Sénia ZI (`35.6310, -0.6180`).
- **`renderSemanticPins(pins, filters)` `[P0]`** — Draws Blue (Transport/Saturation Ring), Green (Eco-Drops), Orange (Squads/Souk/Buffer), and Red Pulse (Civic Alerts).
- **`selectMapPin(pinId)` `[P0]`** — Centers map smoothly on selected pin and opens the right-hand `ContextDrawer`.
- **`renderAdminMapOverlay(redirectVectors, wasteHotspots, civicClusters)` `[P0]`** — Renders live crowd-redirect polylines, DZD waste badges, and corroborated maintenance clusters in Admin Mode.

### C. Pillar 1 — Move Together (`SafePods`)
- **`submitBusFullPing(stopId, userId)` `[P0]`** — Submits a `"Bus Full"` timestamp ping to Model 2A.
- **`simulateRushHour(stopId)` `[P0]`** *(Demo Trigger)* — Injects a `16:00` burst at USTO Gate 1 so EWMA saturation crosses `>= 0.80` (Red) in `<15 ms`, draws a redirect vector to an alternate gate, and spawns a 4-seat `SafePod`.
- **`matchSafePods(userZone, endTime, destination, bnatSafeOnly)` `[P0]`** — Calls Model 2B to return ranked ride-splits (`600 DA VTC → 150 DA split`).
- **`enforceLaw0113FuelCap(distanceKm, occupants)` `[P0]`** — Computes and displays the legal cap `floor((distanceKm * fuelCostPerKm * 0.85) / occupants)` with a Law 01-13 compliance badge.
- **`joinSafePodAndCheckIn(podId)` `[P0]`** — Reserves seat, simulates mutual departure QR scan, awards **`+15 Trust XP`** + **`+20 Campus Coins`**, and increments `+DA Saved`.

### D. Pillar 2 — Buy & Eat Together (`Wholesale Squads` & `Sunset Eco-Drops`)
- **`getSurplusForecast(locationId, context)` `[P0]`** — Fetches Model 1 `[p10, p50, p90]` forecast, DZD waste, and top 2 XAI tags (e.g., `["Thursday Exodus: -42%", "Rain: -14%"]`).
- **`listEcoDrops(locationId)` `[P0]`** — Lists 50–65% off evening bakery boxes (`400 DA → 150 DA`) with countdown and remaining boxes.
- **`toggleSubsidyPreview("standard" | "csr_subsidized")` `[P0]`** *(Demo Centerpiece)* — Toggles payment view (`150 DA` vs `0 DA CSR-covered`) while generating the **exact same green Eco-Drop QR code** to prove Zero-Stigma (*Hchouma*).
- **`claimEcoDrop(dropId, paymentMode)` `[P0]`** — Generates pickup QR, increments `"Eco-Guardian"` weekly streak, awards **`+15 Coins`**, and updates rescued meals counter.
- **`listWholesaleSquads(residenceId)` `[P0]`** — Calls Model 3 to list open `10 × 2,000 DA` squads sorted nearest to completion (`9/10`, `8/10`).
- **`compareSoloVsSquadBasket(squadId)` `[P0]`** — Renders item-by-item price comparison (`Solo Retail Basket` vs. `20,000 DA Squad Share`, `-25% to -35%`).
- **`joinWholesaleSquad(squadId)` `[P0]`** — Moves bar **`9/10 → 10/10 UNLOCKED`**, simulates Baridi Pay QR checkout, awards **`+20 Trust XP`** + **`+30 Coins`**, and adds savings to Top HUD.
- **`submitMealQualityPing(locationId, rating, queueLevel)` `[P1]`** — 3-tap Resto U quality/queue ping.

### E. Pillar 3 — Live & Pass It On (`Souk El-Cité` & `Verified Buffer Stays`)
- **`checkHousingEligibility(user)` `[P0]`** — Enforces **Trust Shield Tier 2 Gate** (`XP >= 100`, `VerifiedID == true`, `AnomalyFlag == false`, `CompletedPeerActions >= 2`). Shows exact lock requirements when switched to Yacine (Tier 1).
- **`openHostSafetyDossier(hostId)` `[P0]`** — Opens legal homeowner/annex card (never Cité U) with verified lock/window/entrance photo checklist, mapped lit walking distance to Tramway, `Bnat-Safe Verified Host` badge, and Form G n°51 / digital stay agreement readiness.
- **`generateParentShareLink(hostId)` `[P0]`** — Opens/copies a clean read-only **"Share Safety Sheet with Parents"** summary card.
- **`requestBufferStay(hostId, checkIn, checkOut, purpose)` `[P1]`** — Submits 2–14 day exam/PFE/internship request.
- **`getRecommendedDormItems(userProfile, season)` `[P1]`** — Calls Model 3 to rank kettles, mini-heaters, lamps, lab coats, T-squares, and textbooks prioritizing **Same Pavilion (`0 DA` delivery)**.
- **`reserveDormItem(itemId)` `[P1]`** — Reserves item for pavilion lobby handoff (`+15 Trust XP` on completion).

### F. Pillar 4 — Speak Together (`صوت الإقامة`) & Admin View
- **`submitCivicReport({ category, location, description, photoTag })` `[P1]`** — Logs geo-pinned report as `PENDING (0 Coins)`.
- **`corroborateCivicReport(reportId)` `[P1]`** *(+ Demo `"Simulate 3 Peers"` button)* — Triggers Model 5 `150m / 15 min` spatial quorum (`>= 3` peers → flips to `VERIFIED`, awards **`+10 XP` + `+10 Coins`**, alerts Admin View).
- **`getAdminDashboardMetrics()` `[P0]`** — Returns students redirected today, total DZD waste prevented, active verified maintenance issues, and *Pack Stagiaire* utilization.
- **`getAdminExecutiveDigest()` `[P0]`** — Renders Model 7's 3-bullet ONOU action plan ranked by **students impacted** and **DZD saved**.

### G. Dual-Currency & Smart Money Coach
- **`openSmartMoneyModal(userId)` `[P0]`** — Displays Model 4 spending persona, counterfactual monthly recovery (`ΔSaved_DA`), **Effective Purchasing Power Multiplier** (`1.42x`), and Model 6's cached Darija/French coach card (`headline`, `nudge`, `cta_action`).
- **`openCoinRewardsStore()` & `redeemCampusCoins(rewardId)` `[P1]`** — Lists sponsor-funded *formation* discounts, print credits, and café perks; deducts Coins without reducing Trust Shield XP.

### H. Backend FastAPI Endpoints (`ml_engine/main.py`)
1. `POST /api/ml/food-forecast` — Model 1 (`LightGBM` Quantile surplus + XAI tags) `[P0]`
2. `POST /api/ml/bus-saturation` — Model 2A (EWMA saturation & red redirect) `[P0]`
3. `POST /api/ml/safepod-match` — Model 2B (Law 01-13 + `Bnat-Safe` matcher) `[P0]`
4. `POST /api/ml/recommend` — Model 3 (`Souk El-Cité` cosine + `Wholesale Squad` ranker) `[P1]`
5. `POST /api/ml/money-profile` — Model 4 (`K-Means` persona + counterfactual savings) `[P0]`
6. `POST /api/ml/trust-check` — Model 5 (Spatial quorum + `Isolation Forest` + Tier-2 gate) `[P1]`
7. `POST /api/llm/money-coach` — Model 6 (Zero-PII SHA-256 cached Darija/French coach) `[P0]`
8. `POST /api/llm/admin-digest` — Model 7 (Zero-PII SHA-256 cached 3-bullet Admin digest) `[P0]`

---

## 4. Target Clean Project Structure (Zero 3D)

```text
wasl-oran/
├── ml_engine/
│   ├── generate_oran_data.py    # Synthetic Oran behavioral curves + exports oran_seed.json
│   ├── model_1_food_lgbm.py     # LightGBM quantile surplus + XAI reason tags
│   ├── model_2_mass_router.py   # EWMA bus saturation + Law 01-13 SafePod matcher
│   ├── model_3_recommender.py   # Souk El-Cité cosine ranker + Squad velocity
│   ├── model_4_money_kmeans.py  # K-Means personas + counterfactual DZD math
│   ├── model_5_trust_guard.py   # Spatial quorum + Isolation Forest + Tier 2 gate
│   ├── model_6_7_llm_layer.py   # PII-free SHA-256 cached Darija Coach & Admin Digest
│   └── main.py                  # FastAPI server (<15ms System 1)
└── web_app/
    ├── src/
    │   ├── store/useCampusStore.ts
    │   ├── data/oran_seed.json  # Shared offline-safe contract
    │   └── components/
    │       ├── TopHudBar.tsx
    │       ├── OranMap.tsx          # Clean 2D Leaflet map + Admin vector overlay
    │       ├── ContextDrawer.tsx    # Contextual right-hand drawer
    │       ├── SafePodPanel.tsx
    │       ├── WholesaleSquad.tsx   # 9/10 -> 10/10 bar + Solo vs Squad basket
    │       ├── ZeroStigmaQR.tsx     # Standard vs CSR-subsidized identical QR proof
    │       ├── BufferSafetyCard.tsx # Tier 2 gate + Safety Dossier + Parent share
    │       ├── SoukElCitePanel.tsx
    │       ├── MoneyCoachModal.tsx
    │       └── AdminOverlay.tsx
    └── package.json
```

---

## 5. 20–24 Hour Build Plan & 3-Person Team Split

| Time Window | Full-Stack / AI Engineer | Frontend / UI Designer (Aymen) | Product / Data / Pitch Strategist |
| :--- | :--- | :--- | :--- |
| **Hours 0–2** | Lock `oran_seed.json` schema + scaffold `ml_engine/` & `web_app/`. | Build `TopHudBar`, 5-tab shell, `OranMap` 2D base + 4 pins. | Validate Oran coordinates, wholesale vs. solo DZD baskets, Law 01-13 numbers. |
| **Hours 2–8** | Build `generate_oran_data.py`, Model 2 (EWMA + SafePod), Model 1 (LightGBM). | Build `ContextDrawer`, `SafePodPanel` (`Simulate 16:00 Rush`), `ZeroStigmaQR`. | Write authentic Darija/French AI coach copy + host Safety Dossier text. |
| **Hours 8–14** | Build Models 3, 4, 5 + SHA-256 cached Models 6 & 7 + `main.py` FastAPI. | Build `WholesaleSquad (9/10→10/10)`, `BufferSafetyCard` (Tier-2 lock), `MoneyCoachModal`. | Populate realistic `oran_seed.json` items (40 dorm goods, 3 personas, alerts). |
| **Hours 14–19** | Connect frontend API hooks + verify `<15 ms` System 1 & offline fallback. | Build `AdminOverlay` vectors/digest, `SoukElCitePanel`, coin/XP toasts. | Build pitch deck (economics, 5 laws, B2B *Pack Stagiaire* ROI). |
| **Hours 19–24** | Pre-warm SHA-256 LLM cache; test full flow with **Wi-Fi turned off**. | UI polish, responsive mobile check, zero console errors. | Dry-run 3-minute stage demo + jury Q&A prep. |
