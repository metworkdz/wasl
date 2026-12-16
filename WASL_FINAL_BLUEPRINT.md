# WASL (وصل) — The Student Life Network (Oran Pilot • Bootcamp 1.0 Blueprint)

> **Tagline:** *Your campus, connected.*
>
> **Brand Identity:** A platform connecting students to the services, people, and opportunities they need in everyday university life — short, memorable, easy to pronounce in Arabic (`وصل`) and English (`WASL`), and built to grow beyond Oran and USTO-MB across all 58 wilayas.

**One clean, zero-3D student-to-student web platform** where verified students connect to **Move safely**, **Eat without waste or *hchouma***, find **Trusted Hosting (`استضافة`)**, automatically **manage & stretch their 2,000 DA bourse**, and **tell the `I9ama` what is actually happening**.

> **Core Thesis:** Individually, an Algerian university student on a **2,000 DA/month (~66 DA/day)** scholarship has zero economic leverage. Connected as a verified peer mass inside one fast 2D web app, students turn shared daily needs into safe mobility, zero-stigma food rescue, trusted short-stay hosting, automatic savings, and corroborated campus intelligence.

---

## 1. Executive Pitch & Challenge Card Alignment

This blueprint is locked 1:1 to the official **BOOTCAMP 1.0 • CAMPUS REBOOT_** challenge card, cutting 3D overhead and extra side-features so 100% of our 20–24h execution sharpens the 3 core problématiques:

| Bootcamp 1.0 Challenge Card | Our App Tab & Solution | Core Student Connection & "Wow" |
| :--- | :--- | :--- |
| **1. Covoiturage hyper-local**<br>*(trajets sécurisés entre campus, résidences et zones d'activité)* | **Tab 1 — `Move` (`SafePods`)** | Timetable/zone ride-splitting (`600 DA → 150 DA`), **Law 01-13** fuel-cap, **`Bnat-Safe`** verified-female mode, and `"Bus Full"` crowd redirects. |
| **2. Anti-gaspillage alimentaire**<br>*(invendus Resto U + paniers solidaires sans stigmatisation)* | **Tab 2 — `Eat` (`Sunset Eco-Drops`)** | 1 real ML model forecasting Resto U surplus 2h ahead + 50–65% off bakery baskets (`400 DA → 150 DA`), with **Zero-Stigma identical QR codes** (*hchouma* solved). |
| **3. Hébergement tampon**<br>*(colocation courte durée / urgence : stage, mobilité, examens)* | **Tab 3 — `استضافة / Host` (`I9ama Tampon`)** | Legal 2–14 day private homeowner/alumni stays (zero Cité U sublets), unlocked via **Trust Shield Tier 2**, with a **1-tap `"Share Safety Sheet with Parents"`**. |

**Plus 2 Integrated Smart Layers (Not Separate Cluttered Apps):**
- **Smart Layer A — Automatic `Bourse Saver`:** Tracks every dinar saved through peer connections (`+450 DA`, `+250 DA`, `+3,000 DA`) without manual expense logging, showing **Purchasing Power (`1.42x`)** and a **Darija/French AI Coach**.
- **Smart Layer B — `صوت الإقامة` (I9ama Feedback & Admin View):** 3-tap student issue reporting corroborated by **`>= 3` nearby peers (`"Me Too / تأكيد"`)** feeding a 1-click **`I9ama / ONOU Admin View`** with a 3-bullet AI Priority Digest.

**Why Zero 3D?** Dropping heavy 3D/WebGL guarantees instant loading on budget Android phones over campus 3G/4G, makes real corridor distances and walking times to the tramway crystal clear on a 2D map, and ensures rock-solid reliability during the live stage demo.

---

## 2. Oran & Algerian Economic Ground Truth

| Metric | Verified Oran & National Reality |
| :--- | :--- |
| **National Student Base** | **~1.8M** students (2025–2026); **63% female** (female safety & parental trust are core design requirements). |
| **Oran Corridor** | **80,000+** citywide students (**25,000+** at USTO-MB; **25,000–30,000** at Belgaid Pole). SETRAM tramway stops at USTO/Bir El Djir and does **not** reach Belgaid or industrial zones (Es-Sénia, Hassi Ameur, Arzew). |
| **On-Grid vs. Off-Grid Cliff** | Bourse = **2,000 DA/mo (~66 DA/day)**; Resto U = **1.20 DA** (real cost ~350–450 DA). Off-grid: VTC = **600 DA** avg (**900–1,600 DA** to industrial zones); perimeter snacks = **250–450 DA**; short-stay hotels = **4,500–13,000 DA/night**. |
| **Food Waste Signal** | ONOU digital pre-booking cut catering spend from **21B → 18B DA**, yet **15–20%** waste persists (Thursday exodus, no-shows) alongside **10–18%** nightly unsold stock at perimeter bakeries. |
| **Payment Reality** | **~23M** cards (~80% Edahabia/CCP); **Baridi Pay QR** (`100 DA` min); **~0 DA** student willingness to pay for SaaS subscriptions. |

---

## 3. Clean App UX (3 Main Tabs + 2 Smart Layers — Zero 3D)

```mermaid
flowchart TB
    HUD["Slim Top HUD: Trust Shield XP • Campus Coins • Bourse Saver (+3,850 DA • 1.42x) • Bnat-Safe • Student/Admin Toggle"]
    MAP["Shared 2D Oran Corridor Map (USTO-MB ↔ Belgaid ↔ Es-Sénia / Hassi Ameur)"]
    HUD --> MAP
    MAP --> T1["Tab 1: Move (SafePods)<br/>Carpool • Taxi Split • Bus Full Redirect"]
    MAP --> T2["Tab 2: Eat (Sunset Eco-Drops)<br/>ML Surplus Alert • Zero-Stigma Identical QR"]
    MAP --> T3["Tab 3: استضافة / Host (I9ama Tampon)<br/>Tier-2 Gate • Parent Safety Sheet"]
    MAP --> F1["Floating Button: Tell I9ama (صوت الإقامة)<br/>3-Peer Corroboration -> Admin Digest"]
```

### Tab 1 — `Move` (`SafePods` — Covoiturage Hyper-Local)
- **3 Practical Modes:**
  1. **Schedule-Matched Peer Carpool:** Matches verified students sharing campus/residence/internship timetables. Rider share is strictly fuel-capped below marginal cost (**Law 01-13**); student drivers earn non-cash **Campus Coins**.
  2. **Instant Gate Taxi/VTC Split:** Groups 4 students heading to the same destination (`600 DA → 150 DA` each).
  3. **`Zones d'Activité` Shuttle Pool:** Aggregates 12+ interns heading to Es-Sénia or Hassi Ameur at 08:00 into a **licensed private minibus** funded by corporate *Pack Stagiaire* contracts.
- **Safety & Live Redirection:** 1-tap **`Bnat-Safe`** toggle (verified female-only pods), mutual departure QR check-in, and 1-tap **`"Bus Full"`** alert that turns a congested stop Red in `<5 ms` and redirects students to an open `SafePod`.

### Tab 2 — `Eat` (`Sunset Eco-Drops` — Anti-Gaspi & Zero-Stigma)
- **Dual-Track Supply:**
  1. **Day-1 Perimeter Bakeries & Cafeterias:** Works immediately outside ONOU bureaucracy (`19:00–21:30` evening boxes at 50–65% off: `400 DA → 150 DA`).
  2. **Real-Time Resto U Surplus Track:** Our ML model predicts leftover portions 2 hours before close (accounting for Thursday exodus `-45%`, rain, and exam weeks) to trigger student confirmation nudges and clean redistribution.
- **Zero-Stigma Identical QR (*Hchouma* Engine):** A paying student (`150 DA`) and a CSR/sponsor-subsidized student (`0–50 DA` silently covered in the backend) receive the **visually identical green QR ticket** at pickup. Never label food features as "charity" or "aid for the poor."

### Tab 3 — `استضافة / Host` (`I9ama Tampon` — 2–14 Day Trusted Hosting)
- **Legal Supply & Filters:** Filter by **Exam Week (2–5 nights)**, **Internship near Zone d'Activité (7–14 nights)**, or **Urgent Same-Night Mobility**. Listings are strictly verified homeowners (*chez l'habitant*), alumni annexes, licensed micro-residences, or landlord-approved short colocations (**zero illegal Cité U sublets**).
- **Trust Gate & Parental Peace of Mind:**
  - **Locked until `Trust Shield Tier 2` (`100+ XP`):** Students earn trust through daily `Move` and `Eat` usage before requesting private stays.
  - **Verified Safety Dossier + 1-Tap `"Share Safety Sheet with Parents"`:** Displays verified lock/window/entrance photo checklist, mapped 2D walking minutes to the USTO Tramway, and **`Bnat-Safe Verified Host`** badge (no 3D tour needed).

### Smart Layer A — Automatic `Bourse Saver` (Smart Money Management)
- **Zero Manual Logging:** Every completed `SafePod`, `Eco-Drop`, or `استضافة` booking automatically updates the student's **Total DA Saved** in the Top HUD.
- **Financial Clarity & Darija AI Coach:** Clicking `+3,850 DA Saved • 1.42x Bourse` opens the **Bourse Saver Card**, showing:
  1. Top spending leak (e.g., *solo VTCs eating 60% of the monthly bourse*),
  2. **Effective Purchasing Power Multiplier** (e.g., **`1.42x`** — `2,000 DA` delivering `2,840 DA` of real utility),
  3. **1 short Darija/French AI Coach tip** with a 1-tap action CTA (*"انضم لـ SafePod Belgaid غدوة الصباح ووفر 450 دج"*).

### Smart Layer B — `صوت الإقامة` (Feedback System to Tell the I9ama What Happened)
- **3-Tap Student Reporting (5 Seconds):** Tap **`"Tell I9ama"` (`بلغ الإقامة`)** → choose category (`Heating / Water`, `Resto U Quality / Waste`, `Bus Overcrowded`, `Broken Security Light`) + pavilion/gate.
- **Anti-Spam Peer Quorum (`Me Too / تأكيد`):** A single report stays `PENDING (0 Coins)`. Once **`>= 3` independent verified students within `150m` and `15 min`** tap Confirm, it flips to **`VERIFIED`** (`+10 Trust XP` & `+10 Coins`).
- **1-Click `I9ama / ONOU Admin View`:** Shows campus/residence directors **only verified alerts** alongside live crowd-redirect arrows, daily DZD food waste prevented, and a **3-bullet AI Priority Digest** ranked by students impacted and DZD saved.

---

## 4. The Unifying Loop (Dual-Currency Trust & Rewards)

**Strict Separation Rule:** Safety reputation (**Trust Shield XP**) and spendable perks (**WASL Coins**) never share the same balance. Full economic study: **[06_TOKENOMICS_REWARDS_MARKETPLACE.md](file:///c:/Users/DELL/Documents/hackthone/fiches/06_TOKENOMICS_REWARDS_MARKETPLACE.md)**.

```mermaid
flowchart LR
    M["Move (SafePods)<br/>Driver: +25 Coins / +15 XP<br/>Rider: +10 Coins / +8 XP"] --> T["Trust Shield Tier 2 (100+ XP)<br/>4-Gate Lock for استضافة"]
    E["Eat (قفة Eco-Drop)<br/>+12 Coins • +5 XP"] --> T
    F["Tell I9ama (3/3 Verified)<br/>+10 Coins • +10 XP"] --> T
    C["WASL Coins Wallet<br/>(60/day • 250/wk Cap • 90d Expiry)"] -->|"0 DA Platform Cash Burn"| R["سوق المكافآت (4-Tier Marketplace)<br/>Coffee/Print • Formations • Free قفة • Stage Fast-Track"]
```

- **Trust Shield XP (Non-Spendable Safety Reputation):** Profile + bio (`+10 XP`, **`0 Coins`**) + Student ID/Progrès (`+30 XP`, **`0 Coins`**) = **`Tier 1 (40 XP)`**. Reliable actions (`+15` Drive, `+8` Ride, `+5` `قفة`, `+10` Verified `I9ama`, `+30` Host `4★+`) build toward **`Tier 2 (100+ XP)`**, which unlocks `استضافة` requests (also requires `VerifiedID == true`, `>= 3` actions with **`>= 2` distinct peers**, and `0` strikes in 30d). Penalties apply for no-shows (`-15 XP`), fake alerts (`-20 XP`), and `<3★` stays (`-40 XP` + Tier 2 freeze).
- **WASL Coins (Spendable Utility Tokens — Anti-Inflation Capped):** Hard-capped at **`60 Coins/day`** and **`250 Coins/week`** (with a max 2x/week same-pair cooldown and 90-day rolling expiry). Drivers (`+25`) and `4★+` Hosts (`+80`, cap-exempt) earn higher non-cash Coins to solve supply shortages without violating Law 01-13.

### 3-Track Adaptive Challenges (`تحديات الأسبوع`)
- **UI Placement:** A slim **Weekly Challenge Strip** inside the `Bourse Saver & Rewards` drawer (e.g., `2/3 Rides → +35 Coins`). Progress increments **only** on real QR scans or `3/3` peer quorums.
  1. **Universal Weekly (All Students):** `Zero-Gaspi & Green Week` (`2 قفة + 2 SafePods → +40 Coins / +10 XP`), `3-Ride Commute Squad` (`+35 Coins / +10 XP`), `Voice of the I9ama` (`2 verified alerts → +25 Coins / +10 XP`).
  2. **Role-Specific Pro:** `Super Host (ضيف)` Monthly (`2 stays @ 4★+ → +120 Coins / +30 XP`), `Belgaid Road Captain` Weekly (`4 drives → +60 Coins / +20 XP`).
  3. **Campus Boss Challenge:** `USTO + Belgaid 500-Meal Rescue` — when the campus hits `500/500`, every participant unlocks a **`-30%` partner *formation* voucher**.

### 4-Tier WASL Rewards Marketplace (`سوق المكافآت` — The Coin Sink)
Every reward is sponsor-funded or empty-capacity funded (`0 DA` platform cash burn), quota-capped monthly (`Restocks 1st of month`), and redeemed via single-use QR without reducing Trust XP:

| Tier | Cost | Example Perks (Oran Pilot) |
| :--- | :---: | :--- |
| **Tier 1 — Quick Wins** *(2–4 days)* | `80–150 Coins` | 30–50% off campus coffee/pastry, 20–30 pages free print, 15-min early `قفة` access |
| **Tier 2 — Weekly Utility** *(~1 week)* | `200–350 Coins` | `-30%` PFE print/binding, `-20–30%` partner *formations*, 1 Sponsor-Free `قفة` *(same green QR)* |
| **Tier 3 — Monthly Power** *(3–4 wks)* | `500–800 Coins` | 1 Free Night / `-30%` `استضافة` credit (*Pack Stagiaire*), 1-week coworking pass, `-1,500 DA` bookstore/tech voucher |
| **Tier 4 — Prestige & Career** *(Drivers/Hosts/Semester)* | `1,000–1,500 Coins` | Fast-track CV/interview with Es-Sénia/Hassi Ameur *Pack Stagiaire* employers, free bootcamp seat, VIP hackathon pass |

---

## 5. Lean, Zero-Overengineering AI Plan (3 Pieces — 4 Hours Total)

We **do not** force ML onto legal, safety, or simple threshold rules. Law 01-13 fuel caps, `Bnat-Safe` filtering, Tier 2 housing locks, `3-peer` I9ama quorums, and spending-leak classifications stay **100% deterministic code**.

| Piece | Technology | What It Actually Does | Latency / Cost |
| :--- | :--- | :--- | :--- |
| **1. Food Surplus Forecaster** *(1 Real Trained ML Model)* | `scikit-learn` (`HistGradientBoostingRegressor` saved as `surplus_model.joblib`) | Trained on 1,000 synthetic Oran days (`Thursday Exodus -45%`, rain, exam week, days since bourse). Outputs leftover boxes (`±15%` range), `waste_dzd`, and top 2 XAI tags. | `<5 ms` / `0 DA` |
| **2. Real-Time Scoring Math** *(Pure Code, No Training)* | Clean Python + TS mirror fallback | **EWMA** `"Bus Full"` saturation (`λ = ln(2)/15 min`, Red at `>= 0.80`), weighted `SafePod` & `استضافة` ranking, and `Bourse Saver` multiplier (`1.42x`). | `<5 ms` / `0 DA` |
| **3. Cached Zero-PII LLM** *(1 Function, 2 Prompts)* | Gemini Flash / Groq / DeepSeek + `llm_cache.json` | Receives anonymized stats only (**zero PII**). Generates **(A)** Darija/French `Bourse Saver` coach JSON and **(B)** 3-bullet `I9ama` Admin Priority Digest. Pre-cached for stage safety. | `0 ms` cached / `<20 DA` total |

### Lean Backend Structure (Just 3 Python Files + 3 Endpoints)
```text
ml_engine/
├── generate_oran_data.py   # Synthetic Oran curves (Thursday exodus, Day-20 cliff, bus bursts) -> oran_seed.json
├── train_surplus_model.py  # Trains HistGradientBoostingRegressor -> surplus_model.joblib
├── llm_cache.json          # Pre-warmed Darija Coach & Admin Digest JSON (offline-safe)
└── main.py                 # 1 FastAPI file exposing 3 endpoints
```
1. `POST /api/forecast` → Runs `surplus_model.joblib` (leftovers, DZD waste, 2 XAI tags).
2. `POST /api/score` → Runs EWMA bus saturation, Law 01-13 `SafePod` matcher, `استضافة` ranking, and `Bourse Saver` multiplier.
3. `POST /api/coach` → Runs cached zero-PII LLM (`mode: "student_coach" | "admin_digest"`).

---

## 6. Algerian Legal & Cultural Compliance

| Legal Area | Risk in Algeria | How Our App Enforces Compliance |
| :--- | :--- | :--- |
| **Law 01-13** *(Land Transport)* | Unlicensed for-profit rides (*clandestin*) carry fines & impoundment. | Hard-caps peer carpools at $\lfloor(\text{km} \times \text{fuel}_{DA/km} \times 0.85)/\text{occupants}\rfloor$ (zero cash profit; drivers earn Coins). High-volume internship routes use licensed minibuses. |
| **Civil Code Art. 467–507, ONOU & 7% IRG** | Subletting Cité U beds is illegal; subleasing without landlord consent violates Art. 505; untaxed rentals breach tax rules. | Zero Cité U sublets (hard-blocked). Supply is strictly verified homeowners (*chez l'habitant*), alumni annexes, and licensed micro-residences with digital stay agreement + **7% IRG Form G n°51** readiness. |
| **Law 18-07 / 25-11 (2025)** *(ANPDP Data Privacy)* | Sending student names, IDs, phones, or raw GPS to foreign LLM APIs is unlawful. | All forecasting, matching, and scoring run locally. External LLM calls pass through a PII stripper receiving **anonymized aggregate/behavioral JSON only**. |
| **Law 18-05, RC & Food Safety** | Unlicensed fund custody or unsafe food resale. | Direct payments via **Baridi Pay QR / Edahabia** or pay-on-pickup to RC-registered merchants; licensed bakeries enforce same-evening pickup (`19:00–21:30`). |
| **Day-1 ONOU Bypass** | Requiring ministry integration on Day 1 stalls launch indefinitely. | Operates 100% outside ONOU gates on Day 1 (private bakeries, ride-splits, private hosts, B2B sponsors) while offering ONOU a free read-only Admin Dashboard. |

---

## 7. Business Model & National Scale

- **Student Software Fee:** **`0 DA`** (forever free for verified students).
- **Stream 1 — B2B *Pack Stagiaire* (`~65%` revenue):** Es-Sénia, Hassi Ameur, Arzew employers & banks/telecoms pay **`~10,000 DA/intern/month`** (`60,000–150,000 DA/mo` SME packs). One corporate pack funds all 3 pillars for their intern: `SafePod`/minibus commute, CSR `Eco-Drop` lunches, and `استضافة` internship buffer credits.
- **Stream 2 — Perimeter Merchant Recovery (`~20%`):** Bakeries/cafeterias pay **`12%` commission** (or `3,500 DA/mo` flat SaaS) to turn `10–18%` nightly trash into revenue.
- **Stream 3 — Verified Buffer Stays (`~15%`):** **`10%` clearing fee** (`~150–250 DA/night`) + one-time host verification fee (`1,500–3,000 DA`).
- **Zero-Burn Rewards & Branded Challenges:** Partner training centers (*formations*), print shops, and *Pack Stagiaire* employers sponsor 15–30% student discounts via Campus Coins—and can sponsor **Branded Weekly Challenges** (e.g., *"Es-Sénia Green Commute Week"*)—for 0-CAC student acquisition.

### 3-Phase Rollout (Oran → 1.8M Students)
1. **Phase 1 — Oran Pilot (Months 1–4):** USTO-MB ↔ Belgaid ↔ Es-Sénia/Hassi Ameur (`80,000+` addressable students; target `5,000–10,000` active + 10–15 *Pack Stagiaire* employers).
2. **Phase 2 — Top 6 University Poles (Months 5–12):** Algiers (USTHB/Ben Aknoun), Constantine 3, Annaba, Sétif, Tlemcen, Béjaïa (`~600,000+` students).
3. **Phase 3 — National 58 Wilayas (Year 2+):** `1.8M` students — inter-wilaya `استضافة` mobility network for exams/stages + institutional MESRS/ONOU read-only analytics plug-in.

---

## 8. Clean Build Checklist for Aymen (20–24h MVP)

### Frontend (`web_app/` — `Vite + React + TS + Tailwind + 2D Leaflet Map`)
- **Shell & HUD:** `switchDemoPersona(id)` (*Amira Tier 2*, *Yacine Tier 1*, *I9ama Admin*), `toggleBnatSafeMode()`, `toggleViewMode("student" | "admin")`, `updateWalletAndTrust()`, `getFallbackOrApi()` (automatic `oran_seed.json` offline fallback).
- **2D Map:** `renderOranCorridorMap()`, `renderSemanticPins()`, `renderAdminMapOverlay()` (redirect vectors, DZD waste badges, verified issue clusters).
- **Tab 1 (`Move`):** `simulateRushHour()` (`16:00` Red EWMA trigger), `matchSafePods()`, `enforceLaw0113FuelCap()`, `joinSafePodAndCheckIn()`.
- **Tab 2 (`Eat`):** `getSurplusForecast()`, `listEcoDrops()`, `toggleSubsidyPreview("standard" | "csr")` *(Zero-Stigma identical QR proof)*, `claimEcoDrop()`.
- **Tab 3 (`استضافة`):** `checkHousingEligibility()` *(Tier 2 gate)*, `openHostSafetyDossier()`, `generateParentShareLink()`, `requestBufferStay()`.
- **Smart Layers:** `openBourseSaverModal()` (multiplier + Darija coach), `renderWeeklyChallenges()`, `incrementChallengeProgress(actionType)`, `claimWeeklyChallengeReward(challengeId)`, `openRewardsMarketplace()`, `redeemWaslCoins(rewardId)`, `enforceMintCapsAndCooldown()`, `submitI9amaFeedback()`, `corroborateI9amaFeedback()` (`1/3 → 3/3`), `getAdminExecutiveDigest()`.

### Build Order
1. **Hours 0–3:** Lock `oran_seed.json` + Top HUD + 3-Tab Shell + 2D Oran Map + `generate_oran_data.py`.
2. **Hours 3–10:** Wire `Move` (`Simulate 16:00 Rush` + `Bnat-Safe`), `Eat` (ML surplus + Zero-Stigma QR), and `train_surplus_model.py`.
3. **Hours 10–16:** Wire `استضافة` (Tier 2 gate + Parent Safety Sheet), `Bourse Saver` + cached Darija Coach, and `Tell I9ama` 3-peer quorum + Admin Digest.
4. **Hours 16–22:** Pre-warm `llm_cache.json`, test full flow **with Wi-Fi turned off**, and rehearse the 3-minute pitch.

---

## 9. 3-Minute Golden Stage Demo Script (4 Clicks)

1. **Click 1 — `Move` (`SafePods`):** Click **`"Simulate 16:00 Rush"`** at USTO Gate 1 → stop ring flips **Red** in `<5 ms`, draws redirect route on the 2D map, and spawns a `SafePod`. Toggle **`Bnat-Safe`** ON → show verified female-only pod with Law 01-13 fuel cap (`600 DA VTC → 150 DA`).
2. **Click 2 — `Eat` (`Sunset Eco-Drops`):** Show the `scikit-learn` surplus forecast (`"Thursday Exodus: -42%"`, `"Rain: -14%"`). Flip **Standard (`150 DA`) ↔ CSR-Subsidized (`0 DA`)** → prove **both generate the exact same green QR ticket** (*sans stigmatisation*).
3. **Click 3 — `استضافة / Host` (`I9ama Tampon`):** As **Amira (Tier 2)**, open a verified host near USTO Tramway and click **`"Share Safety Sheet with Parents"`**. Then 1-click switch to **Yacine (Tier 1)** to prove the Trust Shield gate protects hosts from unverified requests.
4. **Click 4 — `Bourse Saver` & `صوت الإقامة` Admin View:** Open **`+3,850 DA Saved • 1.42x Bourse`** in the Top HUD to show automatic savings + the **Darija AI Coach** tip. Then flip to **`I9ama Admin View`** showing corroborated residence/bus alerts (`3/3 Verified`), daily DZD food waste prevented, and the **3-bullet AI Priority Digest**.
