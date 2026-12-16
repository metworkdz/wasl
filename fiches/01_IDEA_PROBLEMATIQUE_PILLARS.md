# Fiche 01 — Idea, Problématique & Student-Connection Pillars

## 1. Core Thesis
Individually, an Algerian university student living on a **2,000 DA/month (~66 DA/day)** scholarship has zero economic leverage against private off-grid expenses. Coordinated as a **verified mass (10 to 500+ students)** inside one lightweight web app, students turn shared daily constraints into collective bargaining power:
- Splitting unaffordable commutes into legal **150 DA** shared pods.
- Pooling **10 × 2,000 DA** stipends into **20,000 DA** wholesale grocery orders (**-25% to -35%**).
- Rescuing nightly campus-perimeter surplus food at **50–65% off** with **zero social stigma (*hchouma*)**.
- Passing dorm essentials Senior → Freshman inside the same pavilion at **0 DA** delivery cost.
- Turning scattered student complaints into **corroborated operational intelligence** for university/ONOU administrators.

---

## 2. Verified Algerian & Oran Economic Ground Truth

Every seed dataset, price, and workflow in **WASL (وصل) — Oran Pilot** is anchored in these exact market realities:

| Dimension | Verified Baseline (Oran & National) |
| :--- | :--- |
| **National Market** | **~1.8M** university students (2025–2026); **63% female** (female safety & parental trust are primary product requirements, not add-ons). |
| **Oran Corridor** | **80,000+** students citywide; **25,000+** at **USTO-MB**; **25,000–30,000** at **Belgaid Pole (Oran 2)**. The SETRAM tramway stops at USTO-MB / Bir El Djir and does **not** reach Belgaid or industrial internship zones (*zones d'activité*: Es-Sénia, Hassi Ameur, Oued Tlélat, Arzew). |
| **Subsidized On-Grid Costs** | Licence scholarship = **2,000 DA/month (~66 DA/day)**; Resto U meal = **1.20 DA** (real cost ~350–450 DA/meal, >99.6% subsidized); Cité U = **400 DA/year**; ONOU bus = **150 DA/year**; SETRAM student pass = **600 DA/month** (40 DA/ticket). |
| **Off-Grid Private Shock** | VTC (Yassir/InDrive) = **~600 DA** average ride (**900–1,600 DA** to industrial zones — 3–4 rides erase a full monthly scholarship); perimeter snacks = **250–450 DA**; short-term Oran hotels/rentals for 5–10 day PFE/internships = **4,500–13,000 DA/night** (a 10-day stay equals ~25 months of scholarship). |
| **ONOU & Perimeter Waste** | Mandatory digital pre-booking in 2026 cut ONOU's catering bill from **21B DA to 18B DA** (-3B DA / -14.3% in one year), yet **~15–20%** waste persists from no-shows/plate waste, alongside **10–18%** nightly unsold stock at private campus-perimeter bakeries and cafeterias. |
| **Payment Rails** | **~23M** payment cards (~80% Edahabia/CCP); **Baridi Pay QR** live (**100 DA** minimum); students have **~0 DA** willingness to pay for consumer SaaS subscriptions. |

---

## 3. Why Zero 3D? (Clean 2D Mobile-First Web App)

Dropping 3D/WebGL panoramas makes the platform **faster, more inclusive, and significantly more resilient**:
1. **Budget Phone & 3G/4G Compatibility:** Most students access the web on mid-range Android devices over campus 3G/4G. A clean 2D **Oran Corridor Map + 5-tab interface** loads in milliseconds with minimal battery and data usage.
2. **Real Spatial Clarity:** A 2D geospatial corridor map makes real distances, bus-stop saturation rings, 150m civic-report quorums, and walking distance from a Buffer Stay to the USTO Tramway immediately clear.
3. **20–24 Hour Execution Focus:** Engineering time goes directly into rock-solid matching, dual-currency trust mechanics, legal guardrails, and the 7-model AI pipeline rather than heavy 3D asset production.

---

## 4. The 4 Student-Connection Pillars

Every feature connects disconnected students around a specific campus bottleneck:

### Pillar 1 — Move Together (`SafePods`)
- **Problématique:** SETRAM ends at USTO/Bir El Djir; ONOU buses choke at `08:10`, `11:45`, and `16:05`; private VTCs cost `600–1,600 DA`; female safety is a constant barrier.
- **How Students Connect:**
  - **Timetable & Zone Ride-Split:** Matches students sharing residential zones, lecture end-times, and destinations (USTO, Belgaid, Es-Sénia ZI, Hassi Ameur) to split licensed taxis (`600 DA → 150 DA`) or join fuel-capped carpools.
  - **`Bnat-Safe` Filter:** 1-tap global toggle restricting pods strictly to verified female drivers/riders or safe female walking/bus groups.
  - **Crowd Redirect (`"Bus Full"`):** 1-tap ping feeds a live EWMA saturation ring (`Green / Amber / Red`). Once saturated (`>= 0.80`), the app redirects arriving students to an alternate gate or auto-spawns a 4-seat `SafePod`.

### Pillar 2 — Buy & Eat Together (`Wholesale Squads` & `Sunset Eco-Drops`)
- **Problématique:** Solo retail buying drains the 2,000 DA scholarship by Day 18–20; bakeries throw away nightly surplus; students refuse visible "charity" due to *hchouma* (social stigma).
- **How Students Connect:**
  - **10 × 2,000 DA Wholesale Squads (*شراء بالجملة*):** Connects 10 students in the same residence block to pool a **20,000 DA** bulk order directly from local *grossistes*, unlocking **-25% to -35% savings**. Visualized via an interactive **Squad Power Bar (`9/10 → 10/10 UNLOCKED`)** and **Solo Retail vs. Squad Wholesale Basket** comparison.
  - **Sunset Eco-Drops:** AI forecasts Resto U surplus 2–4h before closing and lets campus-perimeter bakeries publish 50–65% off evening boxes (`400 DA → 150 DA`).
  - **Invisible Subsidy Engine (Zero-Stigma / *Hchouma* Rule):** A standard student (`150 DA`) and a B2B/CSR-subsidized student (`0–50 DA` silently covered by sponsors) receive the **visually identical green QR pickup ticket** at the merchant counter. Never label food features as "charity" or "aid for the poor."

### Pillar 3 — Live & Pass It On (`Souk El-Cité` & `Verified Buffer Stays`)
- **Problématique:** Inter-wilaya students face `4,500–13,000 DA/night` hotel shocks for 2–14 day exams, PFE defenses, or internships; meanwhile, graduating seniors abandon dorm appliances that freshmen buy new at retail.
- **How Students Connect:**
  - **Souk El-Cité (Dorm Circular Resale):** Matches outgoing students selling kettles, mini-heaters, study lamps, lab coats, T-squares, and textbooks with incoming freshmen **in the same pavilion (`0 DA` delivery friction)** by faculty, year, budget, and season.
  - **Verified Buffer Stays (*Hébergement Tampon / الإقامة* — 2–14 Days):** Legal homeowner spare rooms (*logement chez l'habitant*) and alumni annexes—never illegal Cité U sublets. Requests are gated behind **Trust Shield Tier 2**. Each listing provides a **Verified Safety Dossier** (checked lock/window/entrance photo checklist, mapped lit walking distance to the Tramway, `Bnat-Safe Verified Host` badge) and a 1-tap **"Share Safety Sheet with Parents"** link (explicitly no 3D room tour).

### Pillar 4 — Speak Together (`صوت الإقامة` Civic Signals)
- **Problématique:** Individual complaints about bus overcrowding, broken heating/water/Wi-Fi, dark security lights, or Resto U queues are ignored or noisy.
- **How Students Connect:**
  - Any student can file a 3-tap geo-pinned report.
  - **Spatial Quorum Consensus:** Reports stay `PENDING (0 Coins)` until **`>= 3` independent verified students within `150m` and `15 minutes`** corroborate them.
  - Corroborated issues flip to **`VERIFIED`** (`Red Pulse` pin on map), warn peers immediately, and populate the read-only **Mass-Flow Admin View**.

---

## 5. Dual-Currency Gamified Economy

**CRITICAL RULE:** Never mix safety reputation and spendable rewards in one currency.

### Layer A — Trust Shield XP (Non-Spendable Safety Reputation)
Cannot be purchased or spent. Rises only through verified real-world reliability; drops on no-shows or policy violations.

| Verified Action | Trust Shield XP |
| :--- | :--- |
| Verify Student Card / Progrès ID | **+50 XP** |
| Complete a Timetable `SafePod` on time (mutual QR check-in) | **+15 XP** |
| Complete a `Wholesale Squad` payment reliably | **+20 XP** |
| Submit/corroborate a verified civic report | **+10 XP** |
| Complete a `Souk El-Cité` zero-ghosting handoff | **+15 XP** |

**Access Tiers:**
- **`Tier 0 (0–49 XP)`:** Browse the 2D Oran Corridor Map & listings only.
- **`Tier 1 (50–99 XP)`:** Join `SafePods`, `Wholesale Squads`, `Sunset Eco-Drops`, and `Souk El-Cité`.
- **`Tier 2 (100+ XP — Trusted Guest)`:** Unlocks **Request Verified Buffer Housing (*I9ama*)** — strictly requires `VerifiedID == true`, `AnomalyFlag == false`, and `CompletedPeerActions >= 2`.

### Layer B — Campus Coins (Spendable Utility Tokens)
Earned by generating collective value; spent on partner perks **without reducing Trust Shield XP**.

| Collective Value Action | Campus Coins |
| :--- | :--- |
| Claim & pick up a `Sunset Eco-Box` (QR scanned) | **+15 Coins** |
| Share a matched `SafePod` ride (mutual departure QR) | **+20 Coins** |
| Fill / organize a 10-student `Wholesale Squad` | **+30 Coins** |
| Corroborated civic issue report (`>= 3` peers) | **+10 Coins** |
| Host a verified student for exams / internship | **+100 Coins** |

**Streaks & Redemption Marketplace (Zero Cash Burn to Platform):**
- **Streaks:** `"Eco-Guardian"` (3x weekly food rescues → priority exam-week buffer queue) and `"Squad Captain"` (closing a 10-student grocery pool).
- **Redemptions:** **15–30% discounts** at partner training centers (*formations* in IT, design, languages — centers sponsor discounts for free to acquire qualified students), campus-perimeter coffee/print credits, and priority hackathon/club seats.
