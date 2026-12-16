# Fiche 02 — Algerian Laws & Regulatory Compliance

This fiche maps every legal, regulatory, and cultural risk in Algeria to the exact **code-level and operational guardrails** built into **WASL (وصل) — Oran Pilot**.

---

## 1. Compliance Matrix (5 Core Guardrails)

### Guardrail 1 — Transport & Anti-Clandestin Compliance (**Law 01-13**)
- **The Legal Risk:** Under **Law 01-13** (*Orientation and Organization of Land Transport*), transporting passengers for commercial profit without an official taxi, VTC, or public-transport license (*transport clandestin*) exposes drivers to heavy fines and vehicle impoundment.
- **How We Enforce Compliance:**
  1. **Hard Fuel-Cost Cap in Code:** Peer carpooling (*covoiturage*) strictly caps every rider's contribution below marginal fuel cost so zero commercial profit is possible:
     $$\text{MaxContribution}_{DA} = \left\lfloor \frac{\text{Distance}_{km} \times \text{FuelCost}_{DA/km} \times 0.85}{\text{TotalOccupants}} \right\rfloor$$
  2. **Non-Cash Driver Incentives:** Student drivers never earn cash wages—they earn non-cash **Campus Coins** redeemable for partner perks.
  3. **Licensed Splits & Minibus Aggregation:** Taxi splits pair students inside already-licensed taxis/VTCs. High-volume industrial internship routes (Es-Sénia, Hassi Ameur, Arzew) aggregate 12–15+ interns into **licensed private minibuses** funded by corporate *Pack Stagiaire* contracts.

---

### Guardrail 2 — Buffer Housing, Subletting & Tax Compliance (**Civil Code Art. 467–507**, **ONOU Rules**, **7% IRG — Form G n°51**)
- **The Legal Risk:**
  - Subletting a subsidized **Cité U bed** violates ONOU internal regulations and leads to immediate disciplinary expulsion.
  - Under **Algerian Civil Code Art. 467–507** (specifically Art. 505), a tenant cannot sublease an apartment without written landlord authorization.
  - Undeclared short-term private lodging creates tax non-compliance.
- **How We Enforce Compliance:**
  1. **Zero Cité U Bed Sublets:** Hard-blocked at the data model and moderation level—no Cité U rooms can ever be listed for paid stays.
  2. **Verified Private Supply Only:** Day-1 short-stay supply (`2–14 days`) consists strictly of **verified homeowners (*logement chez l'habitant*)**, alumni annexes, and **licensed student micro-residences** with proof of ownership/authorization.
  3. **Contract & Tax Readiness:** Every confirmed booking auto-generates a **digital short-stay agreement** (verified student ID + host ID) and prepares a **7% IRG (Form G n°51)** tax summary for the host.
  4. **Institutional Plug-In:** Architecture includes a dedicated read/plug-in channel ready for official ONOU summer/mobility beds if partnered later.

---

### Guardrail 3 — Sovereign Data Privacy (**Law 18-07**, amended by **Law 25-11 of July 2025 — ANPDP**)
- **The Legal Risk:** Law 18-07 (and its 2025 strengthening under **Law 25-11**) strictly regulates the processing and cross-border transfer of Algerian citizens' Personally Identifiable Information (PII), including full names, national/student IDs, phone numbers, and raw GPS trails.
- **How We Enforce Compliance:**
  1. **100% Local System 1 Execution:** All ML forecasting, ride matching, recommender scoring, spending-leak clustering, and anti-abuse checks run locally (`FastAPI` + local models)—zero student records leave the sovereign server.
  2. **Zero-PII System 2 LLM Gateway:** External LLM calls (Models 6 & 7) pass through a strict **PII Stripper** and receive **anonymized aggregate or behavioral JSON only** (e.g., `persona_label`, `savings_multiplier`, `corridor_zone`). Names, NIN/Progrès IDs, phone numbers, and exact GPS coordinates are never transmitted.
  3. **Minimal Verification Storage (`Bnat-Safe`):** Student Card / Progrès verification extracts only a verified boolean, gender flag (with explicit consent for `Bnat-Safe`), and hashed identifier—raw documents are never exposed to peers.

---

### Guardrail 4 — E-Commerce, Payments & Food Hygiene (**Law 18-05**, **RC**, **Hygiene Standards**)
- **The Legal Risk:** Acting as an unlicensed merchant or holding third-party funds like an unregulated payment intermediary violates **Law 18-05** (E-Commerce) and Algerian banking rules; reselling stale food creates hygiene liability.
- **How We Enforce Compliance:**
  1. **Zero Unlicensed Fund Custody:** Payments route through licensed Algerian rails (**Baridi Pay QR / Edahabia / SATIM**) or direct pay-on-pickup to the merchant.
  2. **Registered Suppliers Only:** `Wholesale Squads` order bulk packs directly from **RC-registered local *grossistes*** who issue standard commercial invoices.
  3. **Same-Evening Food Rescue Windows:** `Sunset Eco-Drops` only onboard licensed perimeter bakeries and cafeterias, enforcing strict **same-evening pickup windows (`19:00–21:30`)** for freshly baked/prepared surplus.

---

### Guardrail 5 — Institutional Independence (**Day-1 ONOU Bypass**)
- **The Strategic Risk:** Building a startup that requires MESRS/ONOU procurement or API integration on Day 1 stalls for 12–24 months in administrative approval loops.
- **How We Enforce Compliance:**
  1. **100% Outside ONOU Walls on Day 1:** All initial revenue and student value happen in the private perimeter—private bakeries, private *grossistes*, peer ride-splits, verified private homeowners, and B2B corporate *Pack Stagiaire* employers.
  2. **Pull-Based Institutional Adoption:** Once student mass (`5,000–10,000+` active in Oran) creates undeniable signal quality, offer ONOU/MESRS a **free, read-only Mass-Flow & Waste Intelligence Dashboard**.

---

## 2. Jury Tough-Questions Cheat Sheet

| Likely Jury Question | Direct, Law-Backed Answer |
| :--- | :--- |
| **"Isn't peer carpooling illegal *clandestin* transport in Algeria?"** | "No. Under **Law 01-13**, commercial passenger transport without a license is illegal. Our matcher hard-caps rider contributions at `85%` of marginal fuel cost divided by occupants—zero profit is mathematically possible—and drivers earn non-cash Campus Coins. High-volume internship routes use licensed private minibuses." |
| **"How do you prevent illegal subletting of Cité U rooms?"** | "Cité U beds are hard-blocked. Day-1 buffer stays (`2–14 days`) are strictly verified homeowners (*chez l'habitant*) and licensed micro-residences with a digital stay agreement and **7% IRG Form G n°51** readiness—fully compliant with **Civil Code Art. 467–507** and ONOU rules." |
| **"Are you sending Algerian student data to foreign AI APIs?"** | "Never. All 5 core ML/routing models run locally with `<15 ms` latency. Our two LLM advisors receive only anonymized aggregate/behavioral JSON—zero names, IDs, phones, or GPS—compliant with **Law 18-07 as amended by Law 25-11 (2025)**." |
| **"Students won't use a 'poor student food aid' app because of *hchouma*."** | "Agreed—that's why there is zero 'charity' labeling anywhere. It's framed as anti-waste `Sunset Eco-Drops`. Whether a student pays `150 DA` or has `0–50 DA` silently covered by a B2B CSR sponsor, both display the **exact same green QR ticket** at the counter." |
| **"Will ONOU block you from operating inside residences?"** | "We don't need ONOU permission to launch. Day 1 operates 100% outside ONOU gates with private bakeries, *grossistes*, homeowners, and industrial employers—while exposing a free read-only Admin View that ONOU can adopt anytime." |
