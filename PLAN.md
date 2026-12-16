# Wasl (وصل) — Project Plan

How Wasl wins the Bootcamp 1.0 *Campus Reboot* hackathon, and how the same code grows from one Oran corridor to 1.8 million students without a rewrite.

Read with: [WASL_FINAL_BLUEPRINT.md](WASL_FINAL_BLUEPRINT.md) (the locked spec) and the six [fiches](fiches/).

---

## 1. The idea in one paragraph

An Algerian student lives on a 2,000 DA/month bourse (about 66 DA a day). Alone, a taxi costs 600 DA, a bakery dinner 400 DA, a hotel night for an exam 6,500 DA. Together, verified students split the taxi (150 DA), buy the bakery's unsold evening basket (150 DA), and stay with a checked host (0–1,800 DA). Wasl is the trust layer that makes "together" safe: verified identity, points that measure reliability, a women-only filter (Bnat-Safe), and baskets whose QR code looks the same whether the student paid or a sponsor did. Students never pay for the app. Employers, merchants and hosts do.

## 2. Hackathon fit

| Challenge card | Wasl answer | Demo proof |
| :--- | :--- | :--- |
| Hyper-local carpooling | **Trajets**: fuel-capped shared rides (law 01-13), Bnat-Safe, "bus full" redirects | Simulate the 16:00 rush: stop turns red, a new shared ride appears |
| Food anti-waste, no stigma | **Repas**: ML forecast of Resto U surplus + bakery baskets, identical QR for paid and sponsored | Toggle "panier solidaire": the ticket does not change |
| Short-stay buffer housing | **Séjours**: 2–14 nights with verified hosts, unlocked at trust level 2 | Amira books, Yacine is blocked, parents get a safety link |
| *(bonus)* Campus voice | **La Cité**: reports confirmed by 3 students reach an admin dashboard | Confirm a report, switch to admin view |

The cross-cutting layer the jury should remember: **one trust score, earned in daily life, unlocks the riskier services.** Badges and points make that visible.

## 3. Where the build stands (15 Dec 2026)

Done in `web_app/` (React + Vite + Tailwind + Zustand + Leaflet) and `ml_engine/` (FastAPI + scikit-learn):

- French UI on a light, card-based design: home, Séjours, Trajets, Repas, Avantages, Portefeuille, La Cité, Profil, admin dashboard
- Works fully offline from `oran_seed.json`; the FastAPI backend is optional and the UI falls back silently
- Trust points, coins with daily/weekly caps, 5 ranks, weekly challenges, partner marketplace
- **New:** profile page and badge system (see §5)
- **New:** penalties can be demoed live: a ride no-show (−15 points, presence rate drops) and host ratings (4★+: +30 points and +80 coins; under 3★: −40 points and suspension)
- **New:** palette checked for contrast (all body text ≥ 4.5:1)

Still open before demo day:

| # | Task | Owner | Est. |
| :-- | :--- | :--- | :-- |
| 1 | Run the full 4-click demo with Wi-Fi off, twice | Everyone | 30 min |
| 2 | Pre-warm `llm_cache.json` for both personas and the admin digest, in French and Darija | AI | 1 h |
| 3 | ~~Add "no-show" and "host rating" actions~~ Done: "Démo : absent" on reserved rides, host rating on the profile | Full-stack | done |
| 4 | Real phone test (budget Android, 4G): first load under 3 s | Frontend | 30 min |
| 5 | Pitch deck: problem → demo → trust loop → money → scale (§8) | Product | 3 h |
| 6 | Fix the revenue-mix claim (§9, risk 1) before a judge does | Product | 15 min |

## 4. Architecture today (hackathon)

```
web_app (static SPA)  ──HTTP──▶  ml_engine (FastAPI)
  Zustand store                    /api/forecast  surplus model (joblib)
  oran_seed.json fallback          /api/score     bus saturation (EWMA)
                                   /api/coach     cached, PII-free LLM text
```

Right for a demo: zero infrastructure, offline-safe, every rule visible in one store file. Wrong for production: state lives in the browser, anyone can edit their own points, and every campus would share one seed file.

## 5. Points, coins and badges (the engagement system)

Three separate things, on purpose:

| | Trust points | Coins | Badges |
| :--- | :--- | :--- | :--- |
| Measures | Reliability | Contribution | Identity and progress |
| Spendable | Never | Yes, at partners | No |
| Can go down | Yes (no-show −15, fake report −20, bad stay −40) | Expire after 90 days | Never |
| Unlocks | Levels 1–2, Séjours, ranks | Marketplace perks | Social proof on the profile |
| Anti-abuse | Needs 2+ distinct students | 60/day, 250/week, 2 rewarded trips/week with the same person | Derived from verified actions only |

**Badges** (`web_app/src/lib/badges.ts`): 9 badges, each with bronze / silver / gold thresholds, e.g. *Covoitureur* 1 / 5 / 20 shared rides, *Anti-gaspi* 1 / 5 / 15 baskets, *Économe* 1,000 / 3,000 / 8,000 DA saved. A badge is **never stored**: it is a pure function of the student's activity ledger. A toast announces a new tier the moment it is reached.

Why that matters for scale: adding or re-tuning a badge is a code change, not a data migration, and every badge can be audited back to the actions that earned it. On the server the same functions run over the event log.

Next steps for the system:
1. Streaks (weekly, not daily: students go home on Thursdays)
2. Campus-level badges ("USTO saved 500 meals") to drive collective challenges
3. Sponsor-branded seasonal badges (e.g. *Es-Sénia Green Commute Week*) as a paid product for employers
4. Shareable badge card for Instagram/WhatsApp: free acquisition

## 6. Making it scalable

### 6.1 Product principles that scale
- **Corridor, not city.** Each launch is a corridor: one university pole + its residences + its activity zone. Oran = USTO ↔ Belgaïd ↔ Es-Sénia/Hassi Ameur. Algiers = USTHB ↔ Bab Ezzouar ↔ Rouiba, etc.
- **Day-1 without ONOU.** Every service works with private partners first (bakeries, hosts, employers). Institutions get a free read-only dashboard later.
- **Trust travels.** A level-2 student from Oran can book a stay in Constantine. This is the network effect that a local copycat cannot have.

### 6.2 Data model (multi-campus from day one)

```
Region ─< Campus ─< Corridor ─< Stop
Student (campus_id, verified_at, gender, level)            -- PII stays in-country
ActivityEvent (student_id, type, peer_id, campus_id, at)   -- append-only, source of points/coins/badges
Listing: Ride | Basket | Stay | Perk  (campus_id, partner_id, ...)
Partner: Merchant | Host | Employer | Sponsor
Report (campus_id, location, confirmations[], status)
```

Everything is keyed by `campus_id`, so a new campus is configuration (stops, partners, prices), not code. Prices, caps and thresholds move from constants to a per-campus config table.

### 6.3 Target architecture (after the hackathon)

| Concern | Hackathon | Pilot (≤ 10k students) | National (1.8M) |
| :--- | :--- | :--- | :--- |
| Frontend | Vite SPA | Same SPA as a PWA (installable, offline cache) | Same, plus a light Android wrapper |
| API | FastAPI, 3 endpoints | FastAPI monolith with modules per pillar | Same monolith, scaled horizontally; split only the matcher if needed |
| Data | JSON seed | PostgreSQL + PostGIS (stops, distances) | Postgres per region, read replicas |
| Points / badges | In the browser | Server-side from `ActivityEvent`, idempotent | Same, with a nightly recompute job |
| Real-time (bus full, quorum) | Local math | Redis for live counters | Redis cluster |
| ML | One joblib model | Retrain weekly per campus | Per-campus models, shared features |
| LLM | Cached JSON | PII stripper + cache, budget cap | Same; consider an Algerian-hosted model |
| Hosting | Laptop | Algerian cloud (law 18-07 data residency) | Same, multi-zone |
| Payments | None | Baridi Pay QR / Edahabia, pay at pickup | Same + B2B invoicing |

Keep it a **modular monolith** as long as possible. One team, one deploy, clear module boundaries (`rides`, `food`, `stays`, `trust`, `reports`). Micro-services would slow a small team down long before traffic does.

### 6.4 Rollout

| Phase | When | Scope | Exit criterion |
| :--- | :--- | :--- | :--- |
| 0. Hackathon | Now | Demo on seed data | Win, recruit 2–3 partner bakeries and 1 employer |
| 1. Oran pilot | Months 1–4 | USTO + Belgaïd, 20 merchants, 30 hosts, 10 employers | 5,000 active students, 40 % monthly retention |
| 2. Six poles | Months 5–12 | Algiers, Constantine, Annaba, Sétif, Tlemcen, Béjaïa | Each new campus live in < 4 weeks from a config file |
| 3. National | Year 2+ | 58 wilayas, inter-wilaya stays | Stay bookings across wilayas; ONOU/MESRS dashboard contract |

### 6.5 What to measure
- **North star:** DA saved per active student per month (already in the app)
- Weekly active students per campus; share reaching trust level 2
- Ride fill rate; basket sell-through per merchant; stay no-incident rate
- Reports confirmed within 30 min; time for the residence to act
- Cost per acquired student (target ≈ 0 via sponsor badges and referrals)

## 7. Legal guardrails that must survive scaling
- Ride price capped at shared fuel cost (law 01-13); drivers earn coins, never cash
- No Cité U sublets; hosts verified, short-stay agreement and 7 % IRG ready
- PII never leaves Algeria; the LLM only sees totals (law 18-07 / 25-11)
- Money moves through Baridi Pay / Edahabia or pay-at-pickup; Wasl never holds funds (law 18-05)

## 8. Pitch outline (3 minutes)
1. **Problem (20 s):** 66 DA a day. One taxi eats 9 days of bourse.
2. **Demo (100 s):** the four clicks of the blueprint §9, now ending on Amira's profile with her badges and savings.
3. **Trust loop (20 s):** points measure reliability, coins reward contribution, badges show it. Safe services unlock only with trust.
4. **Money (20 s):** free for students; employers' *Pack Stagiaire*, merchant commission, stay fees.
5. **Scale (20 s):** corridor playbook, campus = config, trust travels between wilayas.

## 9. Risks and answers

| Risk | Answer |
| :--- | :--- |
| 1. The fiches say B2B is ~65 % of revenue, but the month-4 table makes it ~93 % (2.5M of 2.68M DA) | Say "B2B-led" and show the table; plan to grow merchant and stay revenue in phase 2 |
| 2. "Isn't carpooling for money illegal?" | Fuel-cap formula enforced in code, coins not cash, licensed minibuses for big routes |
| 3. Safety incident on a stay | Level-2 gate, verified hosts, parent safety link, −40 points and freeze after a bad stay |
| 4. Points farming between friends | Distinct-peer rule, same-pair cap, daily/weekly coin caps, badges only from verified events |
| 5. Cold start in a new campus | Bakeries and employers first (supply), then students via sponsor challenges |
| 6. Live demo fails | Everything runs offline from the seed; rehearse with Wi-Fi off |
