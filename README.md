# WASL (وصل) — The Student Life Network

> **Your campus, connected.** *A platform connecting students to the services, people, and opportunities they need in everyday university life — short, memorable, easy to pronounce in Arabic and English, and built to grow beyond Oran and USTO-MB across Algeria.*

> **START HERE — Locked Final Blueprint:** Read **[WASL_FINAL_BLUEPRINT.md](WASL_FINAL_BLUEPRINT.md)** for the lean, final **BOOTCAMP 1.0 • CAMPUS REBOOT_** specification (**Zero 3D • 3 Main Tabs: Move, Eat, استضافة/Host • 2 Smart Layers: `Bourse Saver` & `صوت الإقامة` • 3-Piece Lean AI**).

> **Live demo:** https://wasl.metwork.dz (mobile-first; also works on desktop). Use the account switcher in the header to try the four demo accounts: **Amira** (Wasl Plus student), **Yacine** (free student), **Atlas Numérique** (employer: publishes jobs and sees applicants) and **Direction de la résidence** (admin view). All data in the prototype is example data; nothing is stored on a server.

> **Run or deploy the web app:** see [web_app/README.md](web_app/README.md).

## Copyright and permitted use

**© 2026 EURL METWORK. All rights reserved. / Tous droits réservés.**

Wasl (وصل), including its name, logo, brand assets, source code, design system, data, documentation and pitch material, is a product of **EURL METWORK**.

This repository is public **only so that the Bootcamp 1.0 *Campus Reboot* jury can read and evaluate the project**. Making it visible is not a licence. Without the prior written permission of EURL METWORK, you may not:

- use, run, host or deploy the app or any part of it, for any purpose, commercial or not;
- copy, modify, translate, redistribute or publish the code, designs, data, texts or brand assets;
- build a product or service that is based on or derived from Wasl;
- use the Wasl or METWORK names, logos or visual identity.

Viewing the repository on GitHub for evaluation is allowed. To ask for permission, contact EURL METWORK. See the [LICENSE](LICENSE) file for the full notice.

**Propriété.** Wasl (وصل), son nom, son logo, son code source, son design system, ses données et sa documentation sont la propriété de la **EURL METWORK**. Ce dépôt est public uniquement pour permettre au jury du Bootcamp 1.0 *Campus Reboot* d'évaluer le projet. Toute utilisation, copie, modification, diffusion ou exploitation, en tout ou en partie, sans l'autorisation écrite préalable de la EURL METWORK est interdite.

---

**A clean, zero-3D Collective Campus Intelligence & Student-Connection Web Platform for Algeria (Oran Pilot)**

> **Core Thesis:** Individually, an Algerian university student living on a **2,000 DA/month (~66 DA/day)** scholarship has zero economic leverage. Coordinated as a verified mass (**10 to 500+ students**), they unlock wholesale grocery pricing, eliminate food waste without social stigma (*hchouma*), solve hyper-local transport gaps legally, recirculate dorm essentials at **0 DA** delivery cost, and surface real-time operational intelligence for university and ONOU administrators.

---

## 1-Minute Executive Summary

- **Target Pilot Corridor:** Oran — **USTO-MB ↔ Tramway Terminus / Bir El Djir ↔ Belgaid Pole (Oran 2) ↔ Es-Sénia / Hassi Ameur Industrial Zones** (`80,000+` citywide students; national TAM `~1.8M` students, `63%` female).
- **Zero-3D Architecture:** Built as a fast, mobile-first **2D Web Application + Live Oran Corridor Map** (no heavy 3D/WebGL assets), ensuring instant load times on budget smartphones and 3G/4G connections.
- **4 Student-Connection Pillars:**
  1. **Move Together (`SafePods`):** Timetable/zone ride-splitting (`600 DA → 150 DA`), 1-tap `Bnat-Safe` female-only filter, and `"Bus Full"` crowd redirects.
  2. **Buy & Eat Together (`Wholesale Squads` & `Sunset Eco-Drops`):** `10 × 2,000 DA` bulk *grossiste* orders (`-25% to -35%`) plus 50–65% off evening bakery boxes with **Zero-Stigma identical QR codes**.
  3. **Live & Pass It On (`Souk El-Cité` & `Verified Buffer Stays`):** Same-pavilion Senior → Freshman dorm handoffs (`0 DA` delivery) and Trust-Tier-2-gated legal private short stays (`2–14 days`) with a parent-shareable **Verified Safety Dossier**.
  4. **Speak Together (`صوت الإقامة`):** Quorum-verified (`>= 3` nearby peers) civic alerts for transport, catering, and dorm maintenance feeding a read-only **Mass-Flow Admin View**.
- **Sovereign Two-Tier AI Engine:** 5 local ML/math models (`<15 ms`, `0 DA` API cost, 100% sovereign under Law 18-07/25-11) + 2 zero-PII SHA-256 cached LLM advisors (`<20 DA` total hackathon budget).
- **Revenue model (updated):** Wasl is free for students, with optional **Wasl Plus at 1 500 DA/month** (unlimited marketplace listings, featured ads, partner perks). **0 % fee** on student-to-student sales. Other sources: sponsors and merchants, employers publishing jobs and internships, partner commissions, and an annual licence for universities (prices not yet fixed, except Plus). The original B2B-first split below is kept in the fiches for reference.

---

## Project Fiches Index

| Fiche | Title | Primary Audience | What It Covers |
| :--- | :--- | :--- | :--- |
| **01** | [Idea, Problématique & Pillars](fiches/01_IDEA_PROBLEMATIQUE_PILLARS.md) | Founder, Product, Pitch Deck | Economic ground truth in Oran, why zero-3D wins, the 4 student-connection pillars, and the Dual-Currency Economy (`Trust Shield XP` vs. `Campus Coins`). |
| **02** | [Algerian Laws & Compliance](fiches/02_ALGERIAN_LAWS_COMPLIANCE.md) | Legal Defense, Jury Q&A, Ops | Exact legal guardrails enforced in code for Law 01-13 (transport), Civil Code Art. 467–507 & 7% IRG (housing), Law 18-07/25-11 (privacy), Law 18-05 (e-commerce), and Day-1 ONOU bypass. |
| **03** | [System Architecture & Functions](fiches/03_SYSTEM_ARCHITECTURE_FUNCTIONS.md) | Aymen, Full-Stack & Frontend Devs | Clean 5-tab + 2D Map UX, offline-first tech stack, complete frontend & backend function specs (`P0`/`P1`), `oran_seed.json` contract, and 20–24h team split. |
| **04** | [7-Model AI Architecture Guide](fiches/04_AI_ARCHITECTURE_GUIDE.md) | AI / ML Engineer, Technical Jury | System 1 (`<15 ms` local ML) vs. System 2 (zero-PII cached LLM), exact math/formulas for Models 1–7, and `generate_oran_data.py` behavioral curves. |
| **05** | [Scale, Business Model & Demo Script](fiches/05_SCALE_BUSINESS_MODEL.md) | Finance, Business Strategist, Pitch | Solving the "broke student" trap, Oran unit economics, 3-phase national expansion (`Oran → Top 6 Poles → 1.8M Students`), and the 3-minute stage demo script. |
| **06** | [Tokenomics & Rewards Marketplace](fiches/06_TOKENOMICS_REWARDS_MARKETPLACE.md) | Economy, Sponsors, Full-Stack | Anti-inflation `Trust XP` vs. `WASL Coins` (`60/day • 250/wk` caps), `2.5x` driver/host boost, 3-track challenges, and the 4-tier `سوق المكافآت` (`0 DA` cash burn). |

---

## High-Level System Flow (Zero-3D)

```mermaid
flowchart LR
    S["Verified Students<br/>(USTO-MB • Belgaid • Es-Sénia)"] -->|"Clean 5-Tab Web App<br/>+ 2D Oran Corridor Map"| UI["Frontend (Vite + React + Leaflet)<br/>Offline-Safe via oran_seed.json"]
    UI -->|"<15 ms Local Requests"| S1["System 1 AI Engine (FastAPI)<br/>Models 1–5: LightGBM, EWMA,<br/>Cosine, K-Means, Isolation Forest"]
    S1 -->|"Anonymized JSON Only<br/>(Zero PII — Law 18-07 / 25-11)"| CACHE{"SHA-256<br/>Response Cache"}
    CACHE -->|"Cache Miss"| S2["System 2 LLM Gateway<br/>Model 6: Darija Coach<br/>Model 7: Admin Digest"]
    CACHE -->|"Cache Hit (0 ms / 0 DA)"| UI
    S2 --> CACHE
    S1 -->|"Corroborated Alerts &<br/>Waste Forecasts"| ADMIN["Read-Only Mass-Flow Admin View<br/>(University / ONOU / B2B Sponsors)"]
```

---

© 2026 EURL METWORK. All rights reserved. Wasl is proprietary software; see [LICENSE](LICENSE).
