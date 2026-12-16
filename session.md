# Session log — Wasl (وصل)

Running log of every change Claude Code makes to this project. **Read this first in every new session. Add an entry after every change.** Newest entries go at the top of the log.

---

## Starting on a new device (read this first)

1. **Copy the whole `hackthone` folder** (skip `web_app/node_modules`; `web_app/dist` is optional). Everything the app needs is inside it: logos in `web_app/public/brand/`, fonts in `web_app/public/fonts/`, seed data in `web_app/src/data/oran_seed.json`. The original zips (logos, Satoshi, KO Sans) and the Airbnb inspiration video were in the old machine's Downloads folder and are **not needed** any more.
2. **Install Node.js** (built with Node 24; Node 20+ should work), then in `web_app/` run `npm install`.
3. **Run the app:** `npm run dev` in `web_app/` → http://127.0.0.1:5173. In Claude Code, the `wasl-web` entry in `.claude/launch.json` does the same (it runs `npm --prefix web_app run dev` from the project root).
4. **Check before finishing any work:** `npx tsc -b` and `npm run build` in `web_app/`.
5. **Backend (Live AI Coach + ML endpoints):** Python 3.12+, `pip install -r ml_engine/requirements.txt`, then from `ml_engine/` run `python -m uvicorn main:app --host 127.0.0.1 --port 8000`. Both `ml_engine/.env` (`OPENDUNES_API_KEY`, `OPENDUNES_MODEL=google/gemma-4-26b-a4b-it`) and `web_app/.env.local` (`VITE_API_BASE=http://127.0.0.1:8000`) are included in this private repo for immediate setup. When the backend is off, the web app falls back to `web_app/src/data/oran_seed.json` and local offline Coach replies. Note: `ml_engine/oran_seed.json` is the **old English seed** used only by legacy backend endpoints; the web app always reads `web_app/src/data/oran_seed.json`.
6. **Claude Code memory is per machine.** The rule "read `session.md` first and log every change" is in `CLAUDE.md`, which travels with the folder, so nothing else needs restoring.
7. **Demo state is not saved:** a page refresh resets everything to the seed.

### Where we stopped (2026-12-16)
- Last finished work (committed & pushed to branch `trajets-bus-live`):
  - **En gros (`WholesalePoolsTab.tsx`)**: Replaced the wallet modal with interactive 10-student collective grocery pools (student-customizable target `>= 2 000 DA`), visual basket boost comparisons, and 3-action Home quick-access shortcuts.
  - **Budget & Prix IA (`BudgetAdvisorTab.tsx`, `ml_engine/main.py`, `web_app/src/lib/api.ts`)**: Added anti-waste budget distributor (`2 000–8 000+ DA`), Oran 30-day price predictor (`POST /api/score` action `price_predict`), and **Coach IA Wasl** powered by OpenDunes (`google/gemma-4-26b-a4b-it`) speaking authentic Algerian/Oran Darija (`وهرانية`) or French, fed strictly with anonymized profile context (zero PII), animated thinking steps, and a word-by-word typewriter reveal.
  - **Trajets (`WaslGoTab.tsx`, `BusView.tsx`, `BusMap.tsx`, `busNetwork.ts`, `cards.tsx`)**: Added **Réservili · Bus ETU** booking at the top of `Bus & tram` with `X places libres · occupied/45`, moved `OranMap` to the bottom of `Covoiturage`, and formatted baseline VTC/seat labels with `tabular-nums`.
  - **Brand, Sponsors & Gamification**: Updated partner offers with official sponsor logos (`public/sponsors/`, Metwork `−30 % Formation & Coworking`), wired `wasl-coin.png`, animated brand assets (`public/brand/animated/`), 10 Algerian dorm stay photos (`public/photos/stays/s01..s10.jpg`), and a gamified `ProfileTab` with streaks, badges, and quests.
  - **Private repo setup for Mohamed / Metwork**: (2026-12-16, after the merge into `main`: both `ml_engine/.env` and `web_app/.env.local` were **removed from git tracking** and are git-ignored again; they exist only on disk. They were committed on `trajets-bus-live` and are still in GitHub history, so rotate those keys.) Run `npm install && npm run dev` in `web_app/` and `python -m uvicorn main:app --host 127.0.0.1 --port 8000` in `ml_engine/`. Both `npx tsc -b` and `npm run build` in `web_app/` pass cleanly.

---

## Current state (keep this section up to date)

- **What it is:** Wasl, a student app for Oran built for the Bootcamp 1.0 *Campus Reboot* hackathon: shared rides, anti-waste food baskets, short stays with verified hosts, rewards, and campus problem reports. Spec: `WASL_FINAL_BLUEPRINT.md` and `fiches/`. Plan: `PLAN.md`.
- **Language:** the whole UI and the demo data are in **French** (Darija kept for the AI coach text).
- **Brand:** official logos in `web_app/public/brand/`, palette navy `#00293b` / emerald `#10b981` / orange `#ec9a29` (see `index.css` `@theme`). One accent for every service (emerald); orange for rewards. Keep screens simple: no block that repeats the bottom menu or another page.
- **Design:** light, card-based, modeled on the reference artifact https://claude.ai/artifact/3nEm5Abv9DWvpPis1qg6sE (green accent, sand cards, black highlight cards, floating bottom menu, illustrated covers).
- **Run it:** `npm --prefix web_app run dev` (or `.claude/launch.json` `wasl-web`, default `http://127.0.0.1:5173`) + `python -m uvicorn main:app --host 127.0.0.1 --port 8000` inside `ml_engine/` for live OpenDunes Coach IA & ML scoring. `.env` (`ml_engine/.env`) and `.env.local` (`web_app/.env.local`) are already configured for this private repo.
- **Checks:** `npx tsc -b` and `npm run build` inside `web_app/` both pass.
- **Git branch:** Active work is pushed on `trajets-bus-live` at `origin` (`https://github.com/metworkdz/wasl.git`). Original English seed backup remains in `backups/oran_seed.original-english.json`.
- **Fonts:** Satoshi variable (Latin, 300–900 + italic) and KO Sans (Arabic only, via `unicode-range`), self-hosted in `web_app/public/fonts`. Don't convert or subset Satoshi (license).
- **Demo accounts:** Amira (level 2, can book stays, **Wasl Plus member**, pass `WPLUS-AMIRA-7F3K`), Yacine (level 1, blocked, not Plus), Direction de la résidence (admin view). Switch from the people icon in the header (demo-only menu).
- **Navigation:** 5 tabs in the bottom menu: Accueil, Séjours, Trajets, Paniers, Marketplace (student resale). Trajets has two modes (Covoiturage / Bus & tram). Top right: coins chip → Coins page, Messages button, profile avatar. Profil → name card → `progress` page (level, points, badges). Profil / Marketplace → `plus` page.
- **Pricing rule:** stays are **100 % free** (no price anywhere). Rides and food baskets have a price. **Baskets are NOT free** (decided 2026-12-16): the student pays the reduced bakery price at pickup. The only exception is the sponsor-funded solidarity basket (Profil toggle / Paniers page), which a partner pays: the screens say "Payé par un partenaire", never "Gratuit", and the ticket is identical for everyone. Wasl Plus is 1 500 DA/month (marketplace has no fee, 2 free listings/month, unlimited and featured with Plus); subscribing is a **demo toggle**, no payment is taken.

### Design system (repo root `design-system/`)
Tokens, components, logos and brand book for the app and for pitch/social supports; start at `design-system/README.md`. Published copy: https://claude.ai/artifact/HGH5ipKP8TqGfyJ4WPmqYT. Change `tokens.json` first, regenerate `tokens.css`, mirror in `web_app/src/index.css`.

### Key files (web_app/src)
| File | Role |
| :--- | :--- |
| `App.tsx` | Shell: `h-dvh` column (header + scrolling content), swipe strip for the 5 menu pages, single pages for the rest, bottom dock, toasts, badge-unlock hook |
| `components/PagerView.tsx`, `PageShell.tsx`, `lib/tabs.ts` | Horizontal scroll-snap strip of the 5 menu pages (swipe, dock sync, arrow keys, inert inactive pages); shared banner + column + footer; `DOCK_TABS` |
| `store/useWaslStore.ts` | All state and actions (Zustand), French toast text |
| `types/wasl.ts` | Types. `TabKey` = home, profile, progress, plus, waslgo, waslbox, waslstay, waslwallet, market, coins, messages, lacite. Also `AppSettings`, `MarketPack`, `Persona.plus` |
| `data/catalog.ts` | Stay features (search tags), endless-feed stay generator, packs, Wasl Plus price/benefits/partners, sponsor slides. Add a Plus partner = add one entry to `PLUS_PARTNERS` |
| `index.css` | Design tokens (`@theme`, incl. gold `plus`) and shared classes `w-card` (elevated), `w-tile` (flat), `w-raise`, `w-plus-badge`, `w-plus-card`, `w-tag-row` (one-line tags), `w-btn`, `w-chip`, `w-rail`… plus `html.w-large-text / w-contrast / w-reduce-motion` |
| `lib/badges.ts` | Badge catalogue, stats from the activity ledger, points rules and penalties |
| `lib/useBadgeUnlockToasts.ts` | Toast when a badge tier is reached |
| `lib/api.ts` | Backend calls with offline fallbacks (French reasons and admin digest) |
| `components/AppHeader.tsx` | Logo, search (filters every page), coins → Coins page, demo account switcher, Messages button (unread badge), profile avatar (gold ring for Plus). Exports `Avatar` |
| `components/BottomDock.tsx` | Floating, elevated 5-tab menu with sliding pill: Accueil, Séjours, Trajets, Paniers, Marketplace |
| `components/Brand.tsx` | Animated logo mark, header logo, service logos (Wasl Go, Box, Stay, Win, Wallet) |
| `components/HomeTab.tsx` | Home page: small Bonjour/Bonsoir card with level and savings chips, sponsor slides, 2 sponsor cards, rails |
| `components/promo.tsx` | `SponsorSlides` (auto-rotating sponsor/pack/Plus slides) and `AdCard` (small orange sponsor card) |
| `components/ProfileTab.tsx` | Profile: name + badges card, Wasl Plus card, stays to rate, favourites, settings (Paramètres, Les Paniers, Accessibilité, Aide) |
| `components/ProgressTab.tsx` | Ma progression: level, ranks, badges, points table, host checks, history |
| `components/PlusTab.tsx` | Wasl Plus: subscribe page, partner perks (members only), QR pass (`PlusPass`), partner pass check |
| `components/cards.tsx` | StayCard (swipe gallery, no price, no tags), BoxCard, PerkCard, PackCard, RideCard (time block stretches with the card), FavoriteButton |
| `components/Illustration.tsx` | Flat SVG card covers and the item → picture mapping |
| `components/BadgeMedal.tsx` | Badge medal (bronze/silver/gold/locked) |
| `components/ui.tsx` | Section headers, carousel rail, empty state, page intro, `ModeSwitch` + `FlipPanel` (animated two-mode switch), `Portal` (overlays must use it: the animated page traps `position: fixed`), `formatDa`, `matchesQuery` |
| `components/WaslStayTab.tsx` / `WaslGoTab.tsx` / `WaslBoxTab.tsx` | Séjours (search pill + step sheet, one-line tag filters, endless feed, detail sheet) / Trajets (`ModeSwitch`: Covoiturage \| Bus & tram) / Paniers pages |
| `components/BusView.tsx` / `BusMap.tsx` / `data/busNetwork.ts` | Trajets → Bus & tram: A→B journey planner (Départ/Arrivée selects → ranked direct + transfer trips, route highlighted on a live Oran map). 7 lines + stations + `planJourneys`. Data model reverse-engineered from the TrakiBus app (API contract in the log entry); positions simulated, no live scrape |
| `components/HostMode.tsx` / `HostWizard.tsx` | Séjours host mode: my listing (on/off switch, edit, preview), requests (accept/refuse), 14-day availability grid / 4-step publish & edit wizard (no price field, stays are free) |
| `DEPLOY_GUIDE.md` | Step-by-step GitHub + Vercel guide (private repo, Vercel import with Root Directory `web_app`, no env vars needed, optional CLI token flow, leak response) |
| `lib/config.ts` / `vercel.json` / `.env.example` | `VITE_API_BASE` (empty = offline, no network calls) / security headers + CSP + caching / placeholders only (real values go in git-ignored `.env.local`) |
| `components/ItemCard.tsx` | Marketplace listing card, shared by Home and Marketplace |
| `data/hosting.ts` | Host wizard choices, `buildHostStay` (listing → stay shown to guests), Amira's seed listing (`stay-amira`) and 2 seed requests |
| `components/MarketplaceTab.tsx` | Student resale marketplace: buy / my listings, item sheet, sell form with photo upload, contact seller |
| `components/MessagesTab.tsx` | Messages inbox + chat between students (auto-replies in the demo) |
| `components/CoinsTab.tsx` | Coins page: balance, level progress, how to earn (with CTAs), challenges, rewards shop (old Win shop), Plus banner |
| `components/WaslWalletModal.tsx` / `LaCiteDrawer.tsx` | Portefeuille / La Cité pages |
| `data/market.ts`, `data/people.ts`, `data/photos.ts`, `components/Photo.tsx` | Marketplace seed listings, name → portrait map, photo paths for stays / baskets, image with illustration fallback. Files in `public/photos/` |
| `components/AdminDashboardPanel.tsx`, `OranMap.tsx`, `TicketQrModal.tsx` | Admin view, map, QR ticket |

### Rules that must keep holding
- Paid and sponsored baskets show the **same** ticket and label (no stigma).
- Points (trust, never spent) and coins (spendable, 60/day, 250/week caps) stay separate.
- Badges are **computed** from `xpLedger` actions, never stored.
- Ledger actions in use: `profile_bio`, `verify_id`, `safepod_join`, `safepod_ride`, `safepod_drive`, `safepod_noshow`, `waslbox_claim`, `lacite_verified`, `host_stay_4plus`, `waslstay_request`, `stay_rated_good`, `stay_rated_ok`, `stay_rated_bad`, `mobility_vouch`, `challenge_reward`.
- Stays never show a price; tags never appear on stay cards (only in the search tool) and stay on one line; no place names in tags or filters.
- Large and medium cards are elevated (`w-card`), small cards are flat (`w-tile`). Sponsor cards use the orange accent.
- Contrast: body text ≥ 4.5:1. White text only on `leaf-deep`. The logo emerald `brand` (#10b981) is for fills, never text.

### Open items
- Pitch deck and Wi-Fi-off rehearsal (PLAN.md §3)
- Fix the revenue-mix claim before the pitch: the fiches say B2B is about 65 %, but the month-4 table works out to about 93 % (PLAN.md §9)
- Pre-warm `llm_cache.json` in French and Darija (when the backend is online, the coach and admin summary still come from this static cache, not the live numbers)
- No persistence: a page refresh resets the demo (option: Zustand `persist`)
- Confirm the KO Sans license allows web embedding (no license file in the zip)
- (Closed 2026-12-16: baskets are not free, see the pricing rule above.)
- Wasl Plus has no real payment or backend check; `verifyPlusPass` runs in the browser for the demo

---

## Log

### 2026-12-16 — Pushed, deployed, wasl-api disconnected from GitHub
- Pushed `main` (`10a6adb..d559e9e`): Jobs crash fix, README/LICENSE (EURL METWORK), docs fixes. Site `wasl` auto-deployed (Ready); production audit clean.
- `wasl-api` had also been triggered by the push and failed (root directory not `ml_engine`; harmless, last good API deployment stayed live). On the user's request ran `npx vercel git disconnect` in `ml_engine/`: **`wasl-api` no longer deploys on pushes.** Only `wasl` (the site) does. To update the API, deploy manually from `ml_engine/` with `npx vercel deploy --prod`, only when asked. The Vercel project `wasl` is still connected to GitHub.

### 2026-12-16 — Copyright notice (EURL METWORK)
- `README.md`: new section "Copyright and permitted use" under the title (English and French) saying Wasl is a product of EURL METWORK, the repo is public only for the hackathon jury to evaluate, and use, copying, modifying, hosting or building on it without written permission is forbidden; copyright line added at the very bottom.
- New `LICENSE` file: proprietary "All rights reserved" notice (English and French), with a note that third-party libraries and the Satoshi font keep their own licences. Not an open-source licence on purpose.
- Not pushed yet. No address, registration number or contact email added (not provided).

### 2026-12-16 — Full debug and hackathon-readiness check
- **Bug fixed (production crash):** opening Emplois & stages as any student with no saved jobs (e.g. Yacine) blanked the whole app ("getSnapshot should be cached", React #185). Cause: `useWaslStore((s) => s.savedJobsByPersona[id] ?? [])` in `JobsTab.tsx` returned a new array each read. Now uses a stable `NO_SAVED_JOBS` constant. Found by an automated browser audit on https://wasl.metwork.dz; the fix is committed locally and **needs a push to reach production**.
- Audit (scratchpad `audit.mjs`, headless Chrome, mobile 375 and desktop 1280, 4 personas, every dock tab, Go modes, sheets, quick-access, messages, profile): no JS exceptions after the fix, no horizontal overflow, no unnamed buttons, no missing alt/labels, no broken images, no failed requests on production (dev only shows the local API at 127.0.0.1:8000 being off, which the app tolerates).
- Functional checks as Yacine: apply to a job works; marketplace free-listing quota (2/month) blocks the 3rd listing with the Plus message.
- `npx tsc -b` and `npm run build` pass; `npm audit --omit=dev`: 0 vulnerabilities; no secrets in tracked files; env files not tracked; production serves manifest, robots, OG image, fonts, CSP and HSTS headers; API reachable through `/api` (422/405 on empty probes = alive).
- Docs: `README.md` and `WASL_FINAL_BLUEPRINT.md` had links to a local Windows path (`file:///c:/Users/DELL/...`, broken on GitHub, leaked a local username) → now relative links. README "0 DA student subscription" line replaced by the current revenue model (Plus 1 500 DA, 0 % fee, other sources); added a "Live demo" block with the four demo accounts. `web_app/index.html` OG/Twitter image URL made absolute (https://wasl.metwork.dz/og-image.png) so link previews work.

### 2026-12-16 — Pushed and deployed (on the user's explicit go)
- Pushed local `main` to `origin/main` (`f51a5fa..a541c86`): Phase 0 (Plus 1 500 DA, marketplace quota, no family hosts, pull to refresh, splash), Phase 1 (Go: propose a ride, shared taxi), Phase 2 (Emplois & stages), bus reservation removed, deck log. No branches to merge: `update-2` and `trajets-bus-live` have nothing that `main` lacks.
- Site: Vercel project `wasl` auto-deployed production from the push (Ready). API: `npx vercel deploy --prod` in `ml_engine/` (project `wasl-api`, aliased https://wasl-api-nine.vercel.app), which carries the seed change and the removed Réservili / Bus ETU wording.

### 2026-12-16 — Bus reservation (Réservili) removed from Wasl Go
- Requested by the user. `Bus & tram` is now only the trip planner (départ/arrivée, journeys with duration, price and correspondances, line map). Removed the "Réservili · Bus ETU" seat-booking block from `components/BusView.tsx`, and `etuBusReservations` / `reserveEtuBus` (state, action, persistence) from `store/useWaslStore.ts`. Old saved demo data with that key is simply ignored.
- Removed the word "Réservili" from the budget coach fallback texts (`web_app/src/lib/api.ts`) and from `ml_engine/main.py` (text only; **the API on Vercel needs a redeploy to show it**, together with the earlier seed change). "Bus ETU 0 DA (pass ONOU)" is still mentioned as budget advice; say if that should go too.
- Also removed the "Bus ETU 0 DA (pass ONOU)" budget advice (Budget & Prix IA card hint and trend label, coach fallback replies and CTA label in `lib/api.ts` and `ml_engine/main.py`); the budget card now says "Tram + Wasl Go". Resto U "Subventionné ONOU" is unchanged.
- Pitch deck: bus slide rewritten (planner, correspondances, price shown), new bus screenshot, universities card "Transport" now cites stop crowding; republished. `tsc` and build pass. Nothing pushed.

### 2026-12-16 — Pitch deck rebuilt, Y Combinator style, Satoshi, new screenshots (deck artifact only)
- Artifact https://claude.ai/artifact/Nrgbvf4pcPY5yfeNWFzuWC, 16 → **21 slides**: cover (La super app des étudiants algériens), problème, solution (super app), produit (4 services), Stay (student hosts only), **Go** (propose a trip, "partage des frais d'essence", never profit, law 01-13), **Go taxi partagé**, **Go bus & tram** (now live, no longer "en développement"), Box, Market (0 % de frais), **Intelligence** (coach IA, Budget & Prix IA, forecast model, En gros), **Wasl Win** (pièces), **Emplois et stages**, **modèle économique** (6 sources: Plus 1 500 DA/mois, partenaires, sponsors, commerçants, employeurs, universités), Plus, entreprises, **Universités** (annual licence; each card says "Dans le prototype" or "À construire"), **signalement par QR** (affiche PDF, scan, e-mail + notification, marquer résolu; labelled "À construire", nothing built in the app), **croissance** (Oran 80 000 → 6 pôles ≈600 000 → 58 wilayas 1,8 M, dossier estimates; opening Stays to the public later), canvas (updated), démo + QR. Removed slides `apport`, `marche` (the 100 DA + 5 % fee).
- **Font: Satoshi** (Regular, Medium, Bold, Black woff2 from the supplied zip, uploaded as assets) replaces Stem everywhere in the deck. The repo `design-system/` and the published design-system artifact were already Satoshi-only (checked: no Stem), so nothing to change there.
- **New screenshots** of the updated app (mobile 375×812 @2x, Amira) for home, stay, go, taxi, bus, box, market, jobs, budget, coins. Script: `scratchpad/shoot4.mjs`; deck generator `scratchpad/v2/build4.mjs`, local renderer `render4.py` (scratchpad, not in the repo).
- No invented numbers: only Plus 1 500 DA has a price; licence, publication and partner commission prices are stated as "à définir". **Not in the deck yet (needs the user):** team slide and the ask (amount, use of funds, timeline).
- Could not open the live artifact in the browser pane (it asks to sign in), so the visual check is from local renders of every slide.

### 2026-12-16 — Phase 2: Emplois & stages (web app)
- **New page "Emplois & stages"** (`components/JobsTab.tsx`, new `TabKey` `jobs`, lazy route in `App.tsx`): filters Tout / Stages / Emplois / Alternance / Bourses / Enregistrées, offer cards with save, detail sheet (about, profile, deadline, message the employer, Postuler or Déposer mon dossier). 9 example offers in `data/jobs.ts` with **fictional employers** (nothing is a real company or opening; the page says so).
- **Home:** a wide banner "Trouve ton stage ou ton job étudiant" right **under the sponsor slides** (shows the open-offer count and 3 titles) plus a new **Emplois** quick-access circle (the row is now 6 on wide screens).
- **Employer account** (demo persona `employeur`, "Atlas Numérique", in the account switcher; opening it lands on the jobs tab): console with counters, "Publier une offre" (`components/JobForm.tsx`), own offers with applicants (message each), Clôturer.
- **Admin:** new section in the dashboard "Offres publiées pour des entreprises": the admin publishes on behalf of a company (`publishedBy: "wasl"`, shown on the offer as "publiée par Wasl pour le compte de…"). The fee is only stated as a paid service (price to be defined, none invented).
- Mobile polish: the 3-way Trajets switch now fits on one line (label "Taxi"), seat chips no longer overflow in the propose sheet.
- Fixed while testing: a store selector that returned a freshly filtered array made the admin panel loop (white screen); select the raw list and filter outside the selector.
- Store: `jobs`, `jobApplications`, `savedJobsByPersona`, `toggleSaveJob`, `applyToJob`, `publishJob`, `closeJob`. Types `JobOffer`, `JobApplication`, `JobKind`, `Persona.isEmployer`. Saved demo state version 4. Reporting QR posters / email / database stay out of the app by decision (pitch deck only).

### 2026-12-16 — Phase 1: Wasl Go, propose a ride and shared taxi (web app)
- **Trajets now has three modes:** Covoiturage (students with a car), **Taxi partagé** (students without a car), Bus & tram.
- **Proposer un trajet** (`components/ProposeRide.tsx`, store `publishRide`, `removeMyRide`): a student with a car picks departure, arrival, time, 1-4 seats, car, ticks "permis valide et assurance" (Wasl verifies before the first departure, demo only), and women can make it Bnat-Safe. The price is the **fuel cost split between all occupants, driver included** (`fuelSharePerPerson`, 85 % cap, law 01-13), shown next to the taxi price; the wording says "frais d'essence partagés", never profit. Own rides show "Ton trajet" with a Retirer button; filter "Mes trajets"; the old "Je conduis" button was removed (the action still exists in the store). Publishing gives +15 points and up to +25 coins (daily and weekly caps apply).
- **Taxi partagé** (`components/TaxiShare.tsx`, `data/taxi.ts`, `data/routes.ts`, store `taxiGroups`, `createTaxiGroup`, `joinTaxiGroup`, `leaveTaxiGroup`, `confirmTaxiGroup`, `findTaxiMatches`): a taxi or Yassir costs the same for 1 or 4, so students going to the same place within 20 minutes are grouped. The sheet "Je cherche un taxi à partager" lists matching groups (live) or creates one; each card shows the price ladder (seul / à 2 / à 3 / à 4), members, Bnat-Safe groups (women only), message the organizer, and the organizer's "Je commande le taxi" (needs 2 students; everyone pays their share to the organizer at departure). Joining adds the saving to "économisé". 5 seeded groups.
- Seeded `taxi_split` pods are hidden from Covoiturage (they now live in the taxi tab); distances (`GO_ZONES`, `routeKm`) and fares (`taxiFareDa` = 100 + 52 DA/km, rounded to 50) are **estimates for the demo**.
- Types: `TaxiGroup`, `SafePod.vehicle`, `Persona.vehicle`. Saved demo state version 3. `tsc` and build pass. Nothing pushed.

### 2026-12-16 — Phase 0 and loading experience (web app)
- **Wasl Plus price 1 500 DA / month** (`PLUS_PRICE_DA`, Profile and Coins banners, type comment). Perks list now starts with unlimited featured listings and the gold "+" next to the seller's name.
- **Marketplace: 0 % fee, free quota.** Members without Plus can publish **2 listings per calendar month** (`FREE_LISTINGS_PER_MONTH`, `countListingsThisMonth`, `addMarketItem` now returns false when the quota is used and toasts a Plus invitation). Plus members: unlimited. Plus sellers (real demo accounts, plus 3 seeded sellers via `plusSeller`) get a gold "+" (`PlusMark`) next to their name on cards and in the detail sheet, an "À la une" tag, and come first in the buy list. The sell form shows the remaining free listings. No transaction fee anywhere (sales stay cash, hand to hand).
- **Stays: no more family hosts.** Removed the "Famille d'accueil" filter, the "Chez l'habitant" host type, family wording in seed stays (`stay-301` is now "Chambre en colocation étudiante", features without `family`) in `web_app/src/data/*` and `ml_engine/oran_seed.json`. Only students (and the existing alumna room) host; public hosting goes in the scaling plan. The Budget coach "Famille" living mode (a student living with their family) is unrelated and kept.
- **Pull to refresh** (`components/PullToRefresh.tsx`, wired in `App.tsx` and `PagerView.tsx`): pulling down on any page at its top shows a card (Wasl "W" icon, then the animated Wasl loading icon) and, past 72 px, reloads the page content (remount, so data is fetched again). Touch only; sideways swipes between menu pages still work.
- **Opening animation:** the splash now starts its timer when the animation file has loaded and stays 2.5 s (was 1.45 s, which cut the logo drawing at about 1.5 s); once per browser session.
- Saved demo state version bumped to 2 (seed changed). `tsc` and `npm run build` pass. Nothing pushed.

### 2026-12-16 — AI coach and ML backend hosted online (second Vercel project) and wired to the site
- **Architecture:** the FastAPI backend (`ml_engine/`) is now its own Vercel project **`wasl-api`** (root = `ml_engine`, Python 3.12, https://wasl-api-nine.vercel.app). The site project `wasl` proxies `/api/*` to it with a rewrite in `web_app/vercel.json`, so the browser only talks to the site's own domain (CSP `connect-src 'self'` unchanged, no CORS needed). `VITE_API_BASE=https://wasl.metwork.dz` is set in the `wasl` project's Production env (local dev keeps `http://127.0.0.1:8000` in `.env.local`).
- **Secrets:** `OPENDUNES_API_KEY` / `OPENDUNES_MODEL` live only in the `wasl-api` project (Production, secret). Removed from the static `wasl` project where they were useless. Deployment protection is off on `wasl-api` (the API must be public); it is read-only apart from the rate-limited chat.
- **`ml_engine/main.py`:** assets load at import (Vercel does not run FastAPI startup events); CORS limited to the site, `*.vercel.app` previews of this team and localhost; in-memory limit of 12 live LLM questions per IP per 10 min (beyond that the free offline advisor answers, never an error); heavy libs (`joblib`, `pandas`) imported lazily; model load failure no longer crashes the API.
- **LightGBM surplus model is NOT loaded on Vercel** (it needs `libgomp`, which the runtime lacks). `/api/forecast` there uses its built-in deterministic rule and says so in `engine`. Everything else (`/api/chat` live Gemma via OpenDunes, `/api/coach`, `/api/score`, `/health`) works online. `requirements.txt` was missing `lightgbm` (added, 4.6.0; only matters for local runs).
- New files: `ml_engine/vercel.json` (maxDuration 40 s), `.python-version`, `.vercelignore`, `.gitignore`. `web_app/src/lib/api.ts`: default request timeout 1.2 s → 5 s (cold starts); chat stays 28 s.
- Backend deploys are separate: after changing `ml_engine/`, run `npx vercel deploy --prod` inside `ml_engine/` (the `wasl-api` project is not connected to GitHub).
- Tested on the deployed API: `/health`, `/api/forecast`, `/api/coach`, `/api/score`, and `/api/chat` with a live LLM answer (about 4 s).

### 2026-12-16 — Pushed the merge to main, env vars set in Vercel, env.local.txt git-ignored
- On the user's explicit go: pushed local `main` (merge of the other device's work + pitch logs) to `origin/main`; Vercel auto-deploys production from it.
- `.gitignore` now also ignores `env.local*` (the user's file `web_app/env.local.txt`, which has `OPENDUNES_API_KEY` and `OPENDUNES_MODEL`). All env files (`.env`, `.env.local`, `env.local.txt`) are ignored; only `.env.example` is tracked.
- From that file, `vercel env add` (values via stdin, never printed) created `OPENDUNES_API_KEY` and `OPENDUNES_MODEL` in the Vercel **Production** environment (type Secret). The deployed site is a static Vite app with no server, so it does not read them; the AI coach runs in `ml_engine` (not on Vercel). `VITE_API_BASE` is deliberately NOT set in Vercel (its local value points at 127.0.0.1), so the deployed app stays in offline mode.

### 2026-12-16 — Pulled the other device's work (merge of origin/main) and untracked the env files
- Fetched GitHub: `origin/main` had moved (PR #1 `trajets-bus-live`: En gros pools, Budget & Prix IA, Réservili ETU bus booking, sponsors, new brand files, `ml_engine/main.py`). Local `main` had 3 unpushed commits (design-system titles, pitch deck logs). Merged `origin/main` into local `main` (no rebase); only conflict was `session.md`, resolved by keeping both sides' log entries.
- `ml_engine/.env` and `web_app/.env.local` had been **committed** on the other device despite `.gitignore`. Ran `git rm --cached` on both: files stay on disk, are ignored, and are no longer tracked. They remain in GitHub history (commit `08795e2`), so those keys should be treated as exposed and rotated. My old local `web_app/.env.local` (short-lived Vercel OIDC token) was set aside out of the repo before the merge.
- `npm install`, `npx tsc -b` and `npm run build` in `web_app/` all pass on the merged code. Nothing pushed. Pitch deck not yet updated for the new features (waiting for the user's go).

### 2026-12-16 — Pitch deck: super app story, revenue model, business model canvas, QR code
- Deck artifact only (https://claude.ai/artifact/Nrgbvf4pcPY5yfeNWFzuWC, 9 → 16 slides, French). No app, design-system or repo code touched; nothing pushed.
- New story: cover "La super app de la vie étudiante"; new slides "Une seule app" (mobile home screenshot, one account, one search bar) and "Ce que Wasl t'apporte" (moins cher, plus simple, plus sûr, récompensé).
- Wasl Go: new slide for the planned **bus / transport-mode finder tab** (Citymapper style), labelled "En développement", conceptual route schema, not a screenshot (the tab is being built on another device, to be pushed to GitHub later).
- Revenue model (user's 3 streams): overview slide; **Wasl Plus** slide (1 900 DA / mois, the prototype's `PLUS_PRICE_DA`; perks from `PLUS_BENEFITS` plus unlimited and featured listings and a gold "+" next to the seller's name); **Marketplace fee 100 DA + 5 %** slide with a worked example (4 500 DA → 325 DA) and free vs Plus table (2 listings/month vs unlimited); **sponsored ads** slide (home promo packs, baskets "Payé par un partenaire", partner offers).
- **Business model canvas** slide (9 blocks).
- Market slide cost line updated (2 free listings/month, unlimited with Plus, fee 100 DA + 5 %), replacing "Aucun frais pour l'étudiant". Stays stay free.
- Website changed to **wasl.metwork.dz** (closing slide); static QR code (inline SVG made with `qrcode.react`, decoded back to `https://wasl.metwork.dz` with macOS CoreImage). `liens` slide removed.
- Open: the domain must point to the Vercel app before the pitch (live site is still wasl-virid.vercel.app). The new revenue model differs from the spec ("student software fee = 0 DA", Pack Stagiaire B2B) — spec files not updated. Who pays the 100 DA + 5 % fee (buyer or seller) is not stated in the deck.

### 2026-12-16 — Pitch deck restyled: Stem font, more mint, website look
- Font changed to **Stem** (Regular, Medium, Bold) from the user's Metwork Design System (`project/fonts/Stem-*.otf`), copied into the deck as assets. Kept to the deck only: the Wasl design system and the app still use Satoshi.
- Deck rebuilt to look like the website, not a generic template: white header bar with the Wasl logo and chips ("Bootcamp 1.0 · Campus Reboot", slide number); navy rounded hero cards with the giant faint W and an orange full stop (cover, closing); mint pill tags; mint ground on the four service slides and the links slide; emerald panels holding the app screenshot in a phone with floating UI chips (Hôte vérifié, Bnat-Safe, Payé par un partenaire…); the floating pill dock at the bottom with the active service in mint; pastel stat cards (mint, peach, navy); the four white titles in pills on the cover. Lucide icons (same set as the app). Same 9 slides and copy.
- Source of the deck is generated by a scratch script (not in the repo); deck artifact https://claude.ai/artifact/Nrgbvf4pcPY5yfeNWFzuWC. No app code touched; nothing pushed.

### 2026-12-16 — Service titles added to the design system, first pitch deck built
- The user supplied `Wasl Titles` (Wasl Stay, Go, Box, Market; dark and white; SVG + PNG). Validated (valid XML, no text/image/font references, navy `#00293B` or white lettering + emerald book sign). Copied to `design-system/assets/ServiceTitles/` as `wasl-title-{stay,go,box,market}-{dark,white}.{svg,png}` with a `README.md` (what each service is, dark on light / white on `night`, sizes, rules: one title per page, same height when shown together, never recolour).
- `design-system/assets/Services/README.md` now says that group is the earlier set (kept for Win and Wallet). `design-system/DESIGN_SYSTEM.md`: new "Service titles" paragraph in the Logo section and a "Service slides" rule in "Pitch deck and other supports".
- Published design system artifact (https://claude.ai/artifact/HGH5ipKP8TqGfyJ4WPmqYT) updated: new `ServiceTitles` group with the 16 files, new READMEs. The upload service rejects Illustrator SVGs with an XML prolog, so the uploaded SVGs are copies with the prolog stripped (repo originals untouched).
- **New artifact: Wasl pitch deck** (https://claude.ai/artifact/Nrgbvf4pcPY5yfeNWFzuWC, private), 9 slides in French, 16:9: cover, problem (80 000 students, 2 000 DA bourse, VTC 600 DA, hotel from 4 500 DA, Resto U waste 15 to 20 %), overview of the four titles (white, on `night`), one slide each for Stay / Go / Box / Market (dark title, what it is, who, how, cost to the student, app screenshot), what links them (verified students, trust level, Pièces, Bnat-Safe), demo link. Uses the design system tokens and the DM Sans web font (Satoshi cannot be served from a shared page, licence). Figures are the spec's estimates; stays stay free, baskets say "Payé par un partenaire", no revenue slide on purpose.
- App code untouched (no `tsc`/build needed). Nothing pushed.

### 2026-12-16 — Transport Layout Reorder, Number Polish, Gemma 4 26B & Algerian Darija
- **`web_app/src/components/WaslGoTab.tsx` & `web_app/src/components/cards.tsx`**: Moved `OranMap` to the bottom of `Covoiturage` below filters, ride cards, and Law 01-13 note; formatted baseline VTC prices with `formatDa(...)` + `tabular-nums` and displayed `Complet` / `places libres` cleanly.
- **`web_app/src/components/BusView.tsx`**: Moved `Réservili · Bus ETU` to the top above the trip planner, journey results, and `BusMap`; added explicit `remaining` seat labels (`X places libres · occupied/45`) with `tabular-nums` and balanced the swap button (`h-11 w-11`).
- **`ml_engine/.env` & `ml_engine/main.py`**: Switched Coach IA to `google/gemma-4-26b-a4b-it` (`max_tokens: 220`, `temperature: 0.35`), fixed bourse remaining-days phrasing, and enforced strict 100% Algerian/Oran Darija (`وهرانية`) prohibiting Moroccan expressions.

### 2026-12-16 — Metwork Copy, Profile-Aware Coach IA & Thinking/Writing Animations
- **`web_app/src/data/catalog.ts`**: Updated Metwork partner card & home promo banner copy from sessions/bootcamps to **Formation & Coworking** (`−30 % formations & coworking`).
- **`ml_engine/main.py` & `web_app/src/lib/api.ts`**: Extended `/api/chat` (`ChatAdvisorRequest.profile_context` + `_sanitize_chat_context`) to ingest anonymized student profile telemetry (`days_since_bourse`, `saved_da`, `vtc_spend_da`, `snacks_spend_da`, `coins`, `trust_tier`, `has_plus`, `active_pools_joined`) into both DeepSeek V4 Flash prompts and offline Darija/French fallbacks (zero PII, cached by SHA-256).
- **`web_app/src/components/BudgetAdvisorTab.tsx`**: Synced live anonymized persona context into `Coach IA Wasl`, upgraded the thinking bubble with cycling Oran analysis steps + bouncing dots, and added a word-by-word `<TypewriterText>` reveal animation (respecting `settings.reduceMotion`).

### 2026-12-16 — Quick Access Budget IA, Price Predictor & OpenDunes DeepSeek Chatbot
- Added **Budget IA** (`web_app/src/components/BudgetAdvisorTab.tsx`) accessible from the Quick Access strip on `Accueil` (`HomeTab.tsx`) and routed via `"budget"` in `App.tsx` + `wasl.ts`.
- Built an anti-waste Algerian student budget distributor (`Cité U`, `Famille`, `Coloc` modes across `Resto U`, `Paniers soir`, `En gros −28 %`, and `Bus ETU`), a 30-day Oran **Prédiction des prix** list (`price_predict`), and a live **Coach IA Wasl** Darija/French chatbot (`POST /api/chat`).
- Wired OpenDunes (`deepseek/deepseek-v4-flash`) server-side in `ml_engine/main.py` using git-ignored `ml_engine/.env` (`OPENDUNES_API_KEY`) and `web_app/.env.local` (`VITE_API_BASE=http://127.0.0.1:8000`), wrapped in a SHA-256 response cache + zero-PII prompt + offline Algerian-economy fallback.

### 2026-12-16 — Wasl coin icon, Sponsor logo offers, Gamified Profile & Réservili ETU Bus
- Copied `wasl-coin.png` into `web_app/public/brand/` and sponsor logos (`metwork.png`, `yassir.png`, `djezzy.png`, `ooredoo.png`, `mobilis.png`, `cevital.png`, `setram.png`, `algerie-poste.png`, `sonatrach.png`) into `web_app/public/sponsors/`.
- Added `<WaslCoinIcon />` in `Brand.tsx` and applied it across `AppHeader.tsx`, `CoinsTab.tsx`, `cards.tsx`, and `ProfileTab.tsx`.
- Wired official sponsor logos into `PLUS_PARTNERS`, `SPONSOR_SLIDES` (`catalog.ts`), `PlusTab.tsx`, `promo.tsx`, and a new **Offres partenaires** showcase in `CoinsTab.tsx` (featuring Metwork `−30 %` sessions, Yassir `−15 %`, Djezzy `+10 Go`, Ooredoo, Mobilis, Cevital `−25 %`, and SETRAM).
- Redesigned `ProfileTab.tsx` top section to match the gamified reference layout (centered Avatar + name + uppercase level, 3 stat boxes for `Série`, `Points`, `Pièces`, 4-medal `Badges` row, and `Succès` progress cards) using Wasl's official palette.
- Added **`Réservili · Bus ETU`** inside `BusView.tsx` + `reserveEtuBus` / `etuBusReservations` in `useWaslStore.ts`, issuing a `Pass Bus ETU · Réservili` QR ticket (`0 DA · Pass ONOU`) and `+5 pièces / +5 points`.

### 2026-12-16 — Bus mode redesigned as an A→B journey planner (+ 2 lines)
- **Why:** the user asked for a Départ→Arrivée trip chooser and a cleaner UI (the first bus screen felt busy), and to pull TrakiBus's real lines via the extracted key.
- **Declined the key use:** using TrakiBus's embedded `X-TRAKIBUS-KEY` to query `api.trakibus.com` from Wasl means impersonating their app to their backend (they gate it with `403 CLIENT_APP_FORBIDDEN` + a Turnstile captcha) and re-serving their data without permission — not ours to authorise. So the planner runs on **our own Oran network**, and the live-data path stays a drop-in (official GTFS / a TrakiBus partnership). Told the user.
- **Network expanded** in `data/busNetwork.ts`: 5 → **7 lines** (added **14** USTO–Université d'Es-Sénia and **27** Centre-ville–Bir El Djir), which also makes USTO / CHU / Hai Sabah / Es-Sénia real transfer hubs.
- **Journey planner** (new in `busNetwork.ts`): stops within ~200 m are clustered into **stations** (`buildStations` → `STATIONS`, `STATION_OPTIONS`); `planJourneys(fromStationId, toStationId)` returns up to 5 options — **direct lines first, then single transfers** — each with per-leg ride time (segment distance ÷ operator speed + headway/2), stop count, transfer penalty (4 min) and summed fare. Mirrors TrakiBus's `/transport/options/from-position-toPosition`, computed locally.
- **UI redesign (`components/BusView.tsx`, full rewrite):** a clean **"D'où à où ?"** card (Départ / Arrivée `<select>`s + swap button), then a ranked list of journey cards (line-badge chain, total min, Direct/correspondance, fare). Tapping a card expands leg-by-leg detail and highlights the route on the map. Removed the old cluttered stack (line-chip row, nearby-stops list, live-vehicles list). Kept one live touch: the fare card shows "N véhicules en direct sur ta ligne".
- **Map (`components/BusMap.tsx`, rewrite):** now takes a `journey` prop. With a journey it draws only that trip's legs in their line colours, Départ/Arrivée pills, a transfer dot, and live buses on the involved lines, and fits to the route; with none it shows all lines faint with live buses. (Removed the per-line stop-pin/selected-line mode.)
- **Simulation unchanged:** 1 s `setInterval` advances bus positions (reduced-motion disables it); still the stand-in for the real `/topic/bus/positions` socket.
- **Checks:** `npx tsc -b` and `npm run build` pass. Browser-checked: Belgaïd→USTO shows 1 direct (O2, 34 min, 25 DA) + 4 transfers ranked by time; selecting 23→T expands both legs (correspondance à Hai Sabah) and the map redraws the two-colour route with Départ/Arrivée pins; swap works; no console errors.

### 2026-12-16 — Trajets → "Bus & tram" live public-transport mode (TrakiBus reverse-engineering)
- **Why:** give students the cheapest way to campus — follow Oran buses/tram live and leave the residence just in time. The user supplied the TrakiBus Android app (`trakibus_1.0.19_APKPure.xapk`) and asked to reverse-engineer it and integrate bus tracking into Trajets.
- **Reverse-engineering (TrakiBus `com.trakibus.app` 1.0.19, Flutter):** unpacked the XAPK → base APK → `assets/flutter_assets/assets/conf/`. Findings, kept in `web_app/src/data/busNetwork.ts` as the source contract:
  - Map centre: Oran `lat 35.641234, lng -0.634432` (from `app_config.json`); real-time city = `oran`.
  - REST base `https://api.trakibus.com/api/v1`; socket `wss://api.trakibus.com/ws-native`; bus-position topic prefix `/topic/bus/positions`, ETA topic `/topic/eta/`.
  - Endpoints (from `libapp.so` strings): `/stops/nearby`, `/stops/nearby/grouped-by-bus`, `/stops-with-directions`, `/stops-for-bus`, `/buses/with-directions/page`, `/buses/eta-ready`, `/buses/search`, `/timetables/`, `/routes/from-position-toPosition`, `/transport/options/from-position-toPosition`, `/places/details`, `/mobile/notifications`, `/mobile/installations/register`.
  - Auth: the API is gated by a **client-app check** — headers `X-TRAKIBUS-KEY` (value = the `trakibusClientKey` in the bundled `.env`) + `X-App-Platform`, plus a Cloudflare **Turnstile** captcha (`mobile-turnstile.html`). A direct GET without the header returns `403 CLIENT_APP_FORBIDDEN`.
- **Did NOT scrape their live data.** Hitting the API needs that embedded key; an authenticated pull was blocked by the safety classifier and not worked around. So the Bus mode runs on **realistic hand-authored Oran data** modeled on the TrakiBus contract, not a copy of TrakiBus's database. Live positions are **simulated** in the browser by interpolating along each line's stop geometry (same `{lat,lng,heading,speed}` shape a real `/topic/bus/positions` frame carries).
- **New files:**
  - `data/busNetwork.ts` — 5 Oran lines (Tram **T** Es-Sénia↔Sidi Maârouf; bus **11** USTO↔Centre-ville; **23** Belgaïd↔Centre-ville; **31** Es-Sénia/aéroport↔Centre-ville; **O2** M'dina Jdida↔Belgaïd), each with ordered stops+coords, operator, fare (25–40 DA), headway and service window. Geometry helpers (`haversineM`, `pointAlong`, `nearbyStopEtas`, `seedLiveBuses`, `etaMinutes`). Student poles tagged `campus`/`résidence`/`centre`.
  - `components/BusMap.tsx` — Leaflet map centred on Oran: colored route polylines, animated live bus markers (line-code badge), student-origin dot, stop pins for the selected line; OSM-tile fallback to a schematic line list.
  - `components/BusView.tsx` — runs the 1 s simulation loop, line filter chips, the map, a selected-line **timetable** with aller/retour direction toggle, **"Arrêts proches de toi"** list (distance + next-bus ETA + fare, mirrors `/stops/nearby/grouped-by-bus` + `/topic/eta/`), and a live-vehicles list (plate + occupancy). Respects reduced-motion (no loop). Origin = CHU Oran area.
- **Changed files:**
  - `components/WaslGoTab.tsx` — added a `ModeSwitch` (Covoiturage / Bus & tram) in a `FlipPanel`; the existing carpool/taxi view is unchanged under "Covoiturage". `goMode` is local component state (not persisted).
  - `index.css` — `.wasl-bus-dot` / `.wasl-bus-wrapper` live-marker styles (1 s linear transition, disabled under reduced motion).
- **To make it real in production:** replace the `setInterval` in `BusView.tsx` with a STOMP subscription to `wss://api.trakibus.com/ws-native` (topic `/topic/bus/positions`, city `oran`) for positions and `/topic/eta/` for ETAs, and seed lines/stops from `/buses/with-directions/page` + `/stops/nearby`. That needs either a TrakiBus partnership/API key or Wasl's own GTFS feed for Oran (ETO) — do not ship the extracted `X-TRAKIBUS-KEY`.
- **⚠ Security note for the user:** TrakiBus ships its API client key **and** a key named like a Brevo/Sendinblue secret (`xkeysib-…`) in plain text inside the APK's `assets/conf/.env`. That is a real leak on their side; nothing of ours uses it. Flagged for awareness only.
- **Checks:** `npx tsc -b` and `npm run build` pass (new chunks `BusView` 14.2 kB, `BusMap` 4.1 kB). Browser-checked on the dev server: switch to Bus & tram, live markers move on the Oran map, line select shows stops + timetable + direction toggle, nearby-stops ETAs update live, no console errors.

### 2026-12-16 — Flex-pinned BottomDock footer on mobile
- Changed `BottomDock.tsx` from `position: fixed` to a `shrink-0` flex footer inside `App.tsx`'s `h-dvh` shell on `< sm` mobile viewports (keeping fixed floating pill on `sm:` desktop), so mobile browsers and device viewports can never clip or push the nav bar offscreen. Adjusted `PageShell.tsx` mobile bottom padding to `pb-10 sm:pb-36`.

### 2026-12-16 — BottomDock mobile persistence, Home chips & 3-visible Quick Access
- Portaled `BottomDock.tsx` into `document.body` (`<Portal>`) with `ResizeObserver`, `translate3d`, `env(safe-area-inset-bottom)` padding, and smooth CSS icon transitions so the nav bar never clips, flickers, or disappears during mobile tab switches or scrolling (`index.css` smooth `300ms` pill slide).
- Updated `HomeTab.tsx` greeting card chips to include XP points (`Niveau {tier} · {rank} · {xp} pts`) and `"Nouveau pack pour toi"` (opening `coins`).
- Replaced the 5-button Quick Access bar with a mobile-first 3-visible-button horizontal strip (`Défi semaine`, `En gros`, `Vendre`, `Trajet`).

### 2026-12-16 — Brand titles, animated assets, Quick Access circles & Estidafa AI reason check
- Extracted official dark SVGs (`wasl-box.svg`, `wasl-go.svg`, `wasl-stay.svg`, `wasl-market.svg`) from `Wasl_Titles.zip` into `web_app/public/brand/` and added `"market"` to `SubBrand` (`Brand.tsx`).
- Updated `PageIntro` (`ui.tsx`) so sub-branded pages render only the Wasl Title SVG (screen-reader `h1.sr-only`) without duplicate text titles; updated `ModeSwitch` to span `w-full` cleanly on mobile and smoothed `FlipPanel` transitions in `index.css`.
- Removed the `"Prototype Bootcamp 1.0 Campus Reboot"` banner and disclaimer footer in `PageShell.tsx`.
- Added an Algerian mobile-first **Quick Access Circle Bar** (`En gros`, `Paniers`, `Trajets`, `Estidafa`, `Souk`) in `HomeTab.tsx`.
- Color-coded `WholesalePoolsTab.tsx` categories (`Courses` emerald, `Petit-déj` gold, `Examens` violet, `Hygiène` navy) and trimmed redundant card text/buttons.
- Added required **Estidafa (`استضافة`)** stay reason + local AI screening (`stay_reason_check` in `ml_engine/main.py` and `checkStayReasonLocal` / `fetchStayReasonCheck` in `lib/api.ts`) inside `WaslStayTab.tsx`.
- Extracted `Animated_Assets.zip` GIFs into `web_app/public/brand/animated/` (`splash.gif` first-session splash + `loading-full.gif` Suspense loader in `App.tsx`, and `loading-icon.gif` AI reason check indicator in `WaslStayTab.tsx`).

### 2026-12-16 — Option A placement & > 2 000 DA wholesale visualizer
- Embedded **Achats groupés** directly inside **Paniers** (`web_app/src/components/WaslBoxTab.tsx`) via `ModeSwitch` (`Paniers` | `En gros`, with open-pools badge) + `FlipPanel`, synced with `boxMode` and `openWholesalePools()` in `web_app/src/store/useWaslStore.ts`.
- Added a featured **Achats groupés près de toi** horizontal rail on **Accueil** (`web_app/src/components/HomeTab.tsx`) and wired the Home chip and `ProfileTab.tsx` shortcut straight into `Paniers → En gros`.
- Upgraded `WholesalePoolsTab.tsx` + `joinWholesalePool` to support contributions **above `2 000 DA`** (up to `10 000 DA`):
  - Interactive `1 000–10 000 DA` stepper + quick picks (`2 000`, `3 000`, `4 000`, `5 000 DA`) in the hero visualizer scaling exact grocery quantities (`paquets pâtes`, `L huile`, `boîtes thon`, `kg lentilles`) live.
  - Multi-part selector (`1 part / 2 parts / 3 parts`) in the pool `Détail` sheet and custom `1 000–10 000 DA` share in `Ouvrir un groupe`.

### 2026-12-16 — Mobile-first Achats groupés (replacing Portefeuille)
- Deleted `BudgetPoolVisualizer.tsx` and `WaslWalletModal.tsx` (removed the personal expense-tracking wallet view).
- Replaced `waslwallet` with `pools` (`web_app/src/components/WholesalePoolsTab.tsx`), designed mobile-first (`390×844`):
  - Interactive top deal visualizer (`2 000 DA → 2 780 DA` with 5 vs. 10-student toggle and bonus grocery icons).
  - Live student wholesale pools feed (`wholesalePools` in `web_app/src/store/useWaslStore.ts`), seeded with Oran residence packs including `9/10` ("Plus que 1 place !").
  - One-tap join (`joinWholesalePool`) unlocking `"Tarif gros débloqué !"` QR pass (`kind: "pool"`), +20 points / +25 pièces, plus `"Détail"` item-by-item *"Seul vs En groupe"* sheet and `"Ouvrir un groupe"` creation sheet (`createWholesalePool`).
- Added `pool_rank` completion-velocity ranker in `ml_engine/main.py` (`POST /api/score`) and offline TypeScript mirror `rankWholesalePoolsLocal` in `web_app/src/lib/api.ts`; cleaned up old `budget_optimize` code.
- Wired entry points in `App.tsx`, `HomeTab.tsx` (`Achats groupés · 9/10` chip), and `ProfileTab.tsx`.

### 2026-12-16 — Released to production
- On the user's explicit go: `update-2` fast-forwarded into `main` (`94c9140`) and pushed; Vercel auto-deployed production at https://wasl-virid.vercel.app (rounds 2 phases 1 to 5 + new room photos). Branch `update-2` still exists on GitHub (safe to delete).

### 2026-12-16 — Room photos replaced with the 11 AI-generated Algerian rooms
- The user supplied `WASL_Algerian_Rooms_11_Photos` (11 PNGs, AI-generated, 1152×864 and 2336×1752). Converted to 1000 px wide JPEGs (quality 76, 120 to 200 KB each) and saved as `web_app/public/photos/stays/r01.jpg` to `r11.jpg`; the 10 old Unsplash `s01` to `s10.jpg` stayed removed. **New file names on purpose**: `vercel.json` caches `/photos/*` as immutable for a year, so reusing `sNN` would keep serving old pictures to returning visitors.
- `data/photos.ts`: pool is now 11 (`STAY_POOL_SIZE`); seed stays have explicit pictures instead of a start index: Chambre chez une famille r01 family room, r02 balcony, r03 desk; Chambre solidaire d’ancienne r04 alumni annex, r05 women's dorm, r06 dorm; Studio indépendant r07 Es-Sénia studio, r08 Belgaïd residence, r09 shared room; Chambre calme pour réviser r10 evening lamp, r03, r07; Amira's room r09, r02, r10. Generated stays still cycle through the pool by id.
- Marketplace, people and food photos untouched. The photos are AI-generated: keep the "Toutes les données sont des exemples" banner, and do not present them as real listings.
- Checked: Séjours feed shows only `r01` to `r11` (144 cards after scrolling), no broken images, no old `sNN` references. `npx tsc -b` and `npm run build` pass.

### 2026-12-16 — Phase 5 (round 2): tests and private preview
- **Tests (dev server, Amira / Yacine / admin, 375, 768, 1280 px):** all five menu pages and the header pages (Pièces, Messages, Profil) load, no horizontal overflow, no broken images, no console errors; strip stays aligned and only the shown page is not `inert`; dock tap, wheel scroll, arrow keys, rapid taps; admin view is a single scrolling page without dock. Baskets never show "Gratuit" (solidarity mode shows "Payé par un partenaire"). Secret scan of `web_app/dist`, `design-system/` and `web_app/src`: clean; `web_app/.env.local` is git-ignored. `npx tsc -b` and `npm run build` pass.
- **Seen, not changed:** the Trajets shuttle "Navette stage n°4" is listed as "Gratuit" (shuttle seed, shown with "1400 DA en solo"); the baskets-are-not-free rule only covers baskets, so it was left. Decide if shuttles may be free.
- **Release:** branch `update-2` pushed to GitHub (Phases 1 to 4 + 3 commits); Vercel built a **Preview** deployment (protected, asks for a Vercel login). Production (`main`, https://wasl-virid.vercel.app) is untouched and still serves the old build. To release: merge `update-2` into `main` (PR https://github.com/metworkdz/wasl/pull/new/update-2), which auto-deploys production. Only on the user's explicit go.

### 2026-12-16 — Phase 4 (round 2): Wasl design system
- **New folder `design-system/`** (repo root, outside the app): `DESIGN_SYSTEM.md` (brand book: voice, colour, type, shape, motion, icons, logo, pitch/social rules), `tokens.json` (32 colours with usage + contrast notes, 3 type groups Product / Pitch and print / Arabic, spacing, radius, shadows, layout), `tokens.css` (generated from it), `components/` (`bundle.css` + Button, Chip, ModeSwitch, BottomDock, Card, Badge, ProgressBar, Input, Toast, each with `preview.html` + `README.md`, plus `Cover/preview.html`), `assets/` (Logos, Services, AppIcons, each with a README; copies of `web_app/public` files, new white-W icon included), `FONTS.md`, `README.md`.
- **Published copy** (private): https://claude.ai/artifact/HGH5ipKP8TqGfyJ4WPmqYT (Design System type, slug `83b4491e-88ee-4169-9f30-2a7318392480`). The uploader rejected the Illustrator XML prolog of the big SVGs, so the uploaded copies have it removed; the repo copies are untouched.
- **Fonts are deliberately not bundled.** Satoshi's licence (ITF FFL) forbids passing the files on or serving them to third parties from a shared page; KO Sans has no licence file. The system names both in `type.families` (fallback `system-ui`); `FONTS.md` says where to download. Previews therefore show the fallback face unless Satoshi is installed.
- **Choices to confirm:** logo clear space / minimum sizes, the pitch scale (1920×1080, 72/44/26/22 px) and the Pitch and print type styles are proposals, not taken from the app. Known gaps flagged in the system: `line` borders are 1.2:1 (input edge below WCAG 3:1); the app's own high-contrast mode keeps `line` at 1.75:1.
- No app code changed. `npx tsc -b` and `npm run build` unaffected. Preview pages checked in headless Chrome (all 10 render, tokens and logos correct). Work is on branch `update-2` (not pushed).

### 2026-12-16 — Phase 3 (round 2): swipe between the five menu pages
- **Swipe strip.** Accueil, Séjours, Trajets, Paniers and Marketplace now sit side by side in a horizontal scroll-snap strip (`components/PagerView.tsx`): swipe or scroll sideways to move between them, like the reference artifact. Each page scrolls up/down on its own and keeps its place when you leave and come back. Inactive pages are `inert`. Tapping the bottom menu scrolls the strip (smooth, instant under reduced motion); swiping updates the menu (`setActiveTab`, store stays the source of truth). A "menu-driven move" flag stops the scroll events of that animation from being read as a swipe (ends on `scrollend`/stillness). Left/right arrow keys change page unless typing in a field or a dialog is open. Pages mount lazily (shown + neighbours now, the rest when idle); resize keeps the shown page aligned.
- **Layout change.** The app is now an `h-dvh` column: header (`shrink-0`, no longer sticky) + a content area. The window no longer scrolls; each page scrolls inside a `data-scroll` container. The demo banner moved from the header into `components/PageShell.tsx` (banner + centred column + footer), so it scrolls with the page. Header pages (Messages, Pièces, Profil, Progression, Plus, Wallet, La Cité) and the admin view stay single full-screen pages without swiping (`App.tsx`). `lib/tabs.ts` holds `DOCK_TABS`.
- **Side fixes.** `store/useWaslStore.ts` `setActiveTab` no longer calls `window.scrollTo` (each page keeps its own scroll). Séjours endless feed: `IntersectionObserver` now uses the page's `data-scroll` container as root. `index.css`: `.w-strip` (no scrollbar, no overscroll chaining). Pages open from another tab (a Home stay card → Séjours sheet) still work.
- **Checked in the browser** at 375 and 1280 px: dock tap, wheel scroll, smooth/rapid taps, arrow keys (blocked in search field and when a dialog is open), per-page scroll kept, endless feed loads more, Voyageur/Hôte switch inside the pane, Home stay card opens the Séjours sheet, header pages and admin view, no broken images. `npx tsc -b` and `npm run build` pass. Work is on branch `update-2` (not pushed).

### 2026-12-16 — Phase 2 (round 2): white W on the green icon
- **W is now white** (`#FFFFFF`), tile `#10B981` and orange dot unchanged, all other lettering stays navy `#00293B`: `web_app/public/brand/wasl-icon.svg` (this is the favicon), `wasl-logo.svg` and `wasl-wordmark.svg` (the W path `M106.87,118.372…`; the wordmark's tile is outside its viewBox, changed for consistency), and `WaslMark` in `components/Brand.tsx` (animated header mark). Not changed: service logos (`wasl-stay/go/box/win/wallet`), `wasl-stacked.svg` (no tile), `wasl-logo-white.svg` (already white W). Home's decorative green `MARK_W` stays.
- **PNG icons regenerated** from the new SVG with macOS `qlmanage`: `icon-192.png`, `icon-512.png`; `apple-touch-icon.png` is now an opaque full-bleed green square (iOS shows transparent corners as black); new `icon-maskable-512.png` (mark at 80 % in the safe zone) used by `manifest.webmanifest`. `og-image.png` already used the white-W logo: unchanged.
- **Cache fix**: `index.html` links carry `?v=2` (favicon, apple-touch-icon, manifest; manifest icons too). `vercel.json`: `/brand/*` now `max-age=3600, must-revalidate` (was 1 year immutable); fonts and photos stay immutable. Bump `?v=` if an icon changes again.
- Checked: header mark renders white W on green; favicon SVG has no navy; tsc + build pass. White on `#10B981` is about 2.5:1, fine for a logo only (body text on green stays navy). Committed on `update-2`, not pushed.

### 2026-12-16 — Phase 1 (round 2): baskets are not free
- Decision: food baskets are paid (reduced bakery price at pickup). Pricing rule in "Current state" rewritten; the open question is closed. Work is on branch `update-2` (not pushed): a push to `main` deploys production.
- `cards.tsx`: a basket with price 0 (solidarity mode) now shows "Payé par un partenaire" instead of "Gratuit". `WaslBoxTab.tsx`: the solidarity switch says "Un partenaire paie ton panier" instead of "Tes paniers sont gratuits". `ProfileTab.tsx`: hint now "Un sponsor paie ton panier, même code au comptoir".
- Checked the app for other free-basket wording: none. Packs still list "1 panier anti-gaspi offert" (a partner gift inside a coin-paid pack), left as is.

### 2026-12-16 — Plan published for the next round (no code changed)
- User asked for: baskets are not free (answer to the open pricing question), left/right swiping between pages like the first artifact (scroll-snap strip), white W on the green icon (favicon + app icons too, other text stays navy), then a Wasl design system for the pitch.
- Plan artifact (private): https://claude.ai/artifact/BWuEX5DktVerLYZRruMFA5 . Phases: 1 baskets rule, 2 white W (`wasl-icon.svg`, `wasl-logo.svg` path 20, `Brand.tsx` `WaslMark`, PNG icons, cache fix for `/brand`), 3 swipe strip for the 5 dock pages, 4 design system (page + `design-system/` folder), 5 tests + release (branch + Vercel preview, since a push to `main` now deploys production). Waiting for the user's approval and decisions A to F.

### 2026-12-16 — Deployed to Vercel from the CLI (user asked Claude to do it)
- The user pushed the repo to GitHub (private `wasl`, commit "Wasl: students super app") but Vercel's import list did not show it (the Vercel GitHub app was not granted that repo). Claude used the already logged-in Vercel CLI instead: `vercel link --yes --project wasl` in `web_app/` (created the project `wasl`) and `vercel deploy --prod --yes`.
- **Live**: https://wasl-virid.vercel.app (status Ready, public, all 6 security headers present). `wasl.vercel.app` belongs to someone else, do not use it.
- `vercel link` could not connect the GitHub repo (no access for the Vercel GitHub app), so **pushes to GitHub do not deploy yet**. To fix: GitHub -> Settings -> Applications -> Vercel -> Configure -> Repository access: add `wasl`; then Vercel project -> Settings -> Git -> Connect, and set **Root Directory = `web_app`** (the project has none, because the CLI deployed from inside `web_app/`).
- Side effects: `web_app/.vercel/` (git-ignored) and `web_app/.gitignore` (`.vercel`, `.env*`) were created by the CLI; `web_app/.env.local` got a short-lived `VERCEL_OIDC_TOKEN` from `vercel link` (git-ignored, not read by Claude). Redeploy manually with `cd web_app && vercel deploy --prod`.

### 2026-12-16 — Phase 6: full test pass and deploy guide
- **Checks**: tsc and build pass (no warnings). Leftover grep: no `waslwin`, no hard-coded local address, no console.log/TODO, no secret-looking strings in the folder or in `dist/`.
- **Pages tested** (Home, Séjours, Trajets, Paniers, Marketplace, Messages, Pièces, Profil) as Amira at 375 / 768 / 1280 px and as Yacine at 375 px, plus the admin dashboard at 375 px: no page-level horizontal overflow, no broken images, no empty page. Home overflow is only inside its scroll rails.
- **Switches**: Séjours (Voyageur / Hôte) and Marketplace (Acheter / Vendre): thumb slides, flip out -> in -> idle, ArrowRight selects the other tab, `aria-selected` updates; with "Réduire les animations" on, the swap is instant.
- **Host publish flow** (from an empty state): Continuer is disabled until type, zone and walk are chosen, the title is pre-filled, a photo uploaded in the browser shows in the wizard and on the host card, publishing makes the stay appear first in the guest feed.
- **Production build** served with the `vercel.json` headers: only two origins are contacted (the site and tile.openstreetmap.org), no CSP violation, no console message, map tiles load, state saved to `localStorage`.
- **Fixes**: the coach text still said "Wasl Win" (page removed) -> "صفحة Pièces"; "Partager la fiche avec mes parents" copied a link to a non-existent `wasl.dz` page -> it now copies the stay's safety sheet as plain text ("Fiche copiée, envoie-la à tes parents").
- **Docs**: new `DEPLOY_GUIDE.md` at the project root.
- Not done on purpose: no `git init`, no commit, no push, no Vercel deployment (waiting for the user).

### 2026-12-16 — Phase 5: production hardening for Vercel
- **Config**: new `src/lib/config.ts` + `vite-env.d.ts`. The backend address is no longer hard-coded: `VITE_API_BASE` (empty by default) turns the Python backend on; empty means no network call at all and the offline mirrors answer (checked: no request to port 8000).
- **Speed**: every page except Home is lazy-loaded (`React.lazy` in `App.tsx`, prefetched when the browser is idle so tab changes stay instant); the Leaflet map (`OranMap`) is its own chunk with a placeholder. Main bundle 604 kB -> 365 kB, no more chunk-size warning. `ItemCard`/`ItemArt` moved from `MarketplaceTab.tsx` to `ItemCard.tsx` so Home no longer pulls the whole Marketplace page.
- **Saved demo**: the store uses Zustand `persist` (`localStorage` key `wasl-demo`, version 1, memory fallback when storage is blocked). Not saved: toasts, open ticket/thread, tab, search, backend flag. Browser-only `blob:` photos are dropped on save. **Profil -> Données de démonstration -> Réinitialiser la démo** (asks twice) clears it and reloads (`resetDemo`). Bump `STORAGE_VERSION` when seed data changes shape.
- **Head and PWA**: `index.html` has description, Open Graph / Twitter card, apple-touch-icon, manifest. New in `public/`: `og-image.png` (1200x630), `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `manifest.webmanifest`, `robots.txt`.
- **Vercel**: `web_app/vercel.json` (Vite, `dist`, headers: CSP allowing only this site + `tile.openstreetmap.org`, nosniff, no framing, Referrer-Policy, Permissions-Policy, HSTS; immutable cache for `/assets`, fonts, photos, brand). Checked the headers locally with a small static server: map tiles load, no CSP violation, no console error.
- **Secrets hygiene**: root `.gitignore` (`.env*` except `.env.example`, `.vercel`, `node_modules`, `dist`, `*.zip` so the Figma zip stays out, `.claude/settings.local.json`; tested in a scratch repo). `web_app/.env.example` has empty placeholders; an empty `web_app/.env.local` exists for the user to fill (never opened by Claude). Secret-pattern scan of the folder found nothing.
- **Docs**: new `web_app/README.md` (run, env table, deploy settings, demo data, credits) and a pointer in the root README. Photo credits line added to Profil -> Aide.
- tsc + build pass.

### 2026-12-16 — Phase 4: Séjours Guest / Host mode
- **Switch**: Séjours now opens with the shared `ModeSwitch` (Voyageur / Hôte, badge = pending requests) and the `FlipPanel` flip; the title gets a "Mode hôte" tag. The switch is hidden for the admin account. The endless-feed sentinel became a callback ref (the list remounts on each flip).
- **Host mode (`HostMode.tsx`)**: locked card with progress if the student is not yet level 2 (verified ID + 100 points + 2 peers, same rule as booking); empty state with 3 perks + "Publier mon logement"; with a listing: card (photo, status, on/off `role="switch"`, Modifier, Aperçu), **Demandes reçues** (Accepter / Refuser, warning when nights overlap blocked days), **Disponibilités** (14 days, tap to block). Accepting blocks the nights automatically and writes the answer into the guest's inbox.
- **Wizard (`HostWizard.tsx`)**: 4 steps (type / zone / walk → bed / max nights / audience → amenities / rules → photos ≤ 3, title ≥ 6, description ≥ 20, consent checks; residence rooms also need the written agreement). Used to publish and to edit. Bnat-Safe is only offered to women hosts and only granted for "étudiantes uniquement"; men cannot request such a listing. No price anywhere.
- **Store / data**: `hostListings`, `stayRequests`, `publishHostListing`, `setHostLive`, `toggleBlockedDay`, `answerStayRequest`; `bookWaslStay` creates a host request + inbox message when the stay has an `ownerId` and refuses own stays. `WaslStayHost` got `ownerId`, `paused`, `photos`; types `HostListing`, `StayRequest`. Amira's seed listing "Ma chambre calme près du tramway" (`stay-amira`) is in the feed for other students; own and paused listings are hidden from the guest feed and Home.
- **Checked**: tsc and build pass; Amira accepts a request (nights blocked, status pill), pauses/resumes the listing, edits it to women-only (Bnat-Safe badge appears); Yacine unlocks, requests, Amira accepts, answer arrives in Yacine's inbox with the unread badge; admin sees no switch. Fixed on the way: a selector returning a new array each render (infinite loop) and stale-state checkbox toggles in the wizard.

### 2026-12-16 — Phase 3: Marketplace seller mode with offers
- **Seller mode ("Vendre")**: the page title gets a "Mode vendeur" tag (new optional `tag` prop on `PageIntro`) and the "Vendre" tab shows a badge with the number of offers to handle. The screen is now a small shop: counters (online / sold / earned), **Offres reçues** (buyer portrait, amount, % below asking price, time, Accepter / Refuser, or an Acceptée / Refusée pill), **Mes annonces** (mark sold / remove, with its own "Vendre un objet" button) and a "Comment vendre en sécurité" card. "Encaissé" counts the agreed offer amount when an item was sold through an offer.
- **Buyer side**: "Faire une offre" in the listing sheet, with quick prices (−10 / −20 / −30 %, rounded to 50 DA) or a free amount (must be below the asking price), and a status line (waiting / accepted / refused). Contacter still works.
- **Store** (`useWaslStore.ts`): `marketOffers`, `makeOffer`, `answerOffer`, `deliverMessage` (puts a message in a student's inbox without opening it). `MarketOffer` type in `types/wasl.ts`; 3 seeded offers for Amira in `data/market.ts` (`OFFER_SEED`). Removing a listing removes its offers.
- **Rules of the demo**: an offer to a seller without an account is answered after about 2 s (accepted from 85 % of the asking price, otherwise refused with a counter-price) and the answer arrives in Messages with a toast. An offer to a demo account (Amira) waits in her shop and lands in her inbox; accepting marks the item sold, refuses the other pending offers, and writes the answer into the buyer's thread (with the unread badge, also for Yacine).
- Checked in the browser: Amira accepts/refuses offers, items turn sold and the totals update; Amira's offer on Sofiane's sneakers is answered; Yacine's offer on Amira's item shows up in her shop and her acceptance reaches Yacine's inbox. `npx tsc -b` and `npm run build` pass. Next: phase 4 (Séjours Guest / Host).

### 2026-12-16 — Phase 2: shared animated switch (sliding pill + flip panel)
- `components/ui.tsx`: new `ModeSwitch` (pill with a dark thumb that slides 280 ms, `tablist` / `tab` roles, arrow keys, optional icon and counter badge) and `FlipPanel` (old content flips out 200 ms, new content flips in 300 ms, around the vertical axis; instant swap when "reduce motion" is on in Profil or in the system; overflow clipped sideways so the page never scrolls during the flip).
- `index.css`: `.w-switch-thumb`, `.w-flip-out`, `.w-flip-in` keyframes, inside the existing reduce-motion rules.
- First use: the Marketplace mode toggle is now `ModeSwitch` + `FlipPanel` ("Acheter" / "Vendre"). The seller side is still the old listings screen; phase 3 turns it into the shop with offers. Séjours gets its switch in phase 4.
- Small fixes: the "Encaissé" counter showed "Gratuit" at 0 DA (now "0 DA"); the CopyTech slide said "dans le Marketplace" (now points to the Pièces page).
- Checked in the browser (thumb slides, panel flips out then in, returns to idle, arrow keys switch tabs). `npx tsc -b` and `npm run build` pass. Next: phase 3.

### 2026-12-16 — Phase 1: sponsored cards removed from Home
- Removed the two orange sponsored cards (Café El Najah, CopyTech) under the carousel in `HomeTab.tsx`, and deleted the now-unused `AdCard` component from `promo.tsx`. The `SponsorSlides` carousel is unchanged.
- `npx tsc -b` and `npm run build` pass. Next: phase 2 (shared `ModeSwitch` + `FlipPanel`).

### 2026-12-16 — Integration plan published (no code changed)
- Published the plan artifact https://claude.ai/artifact/X4Sjb1Cvy4zcxmLF8SyNoy for the next round: remove the 2 `AdCard`s under the Home carousel, animated Guest/Host switch in Séjours (new host mode), animated Buyer/Seller switch in the Marketplace (seller shop + offers), production hardening, and a safe GitHub + Vercel guide with secrets in a git-ignored `.env.local`.
- **Waiting for the user's approval** before any work. Decisions A to F are listed in the artifact (default = the recommended answer). No `git push` or `vercel deploy` without an explicit go.

### 2026-12-16 — Marketplace = student resale, Messages, Coins page, photos everywhere
From the user's feedback: the Marketplace had been merged with the rewards shop. It is now what the reference artifact describes, and rewards live on their own page.
- **Marketplace (`MarketplaceTab.tsx`, tab `market`)**: students sell used goods (shoes, blankets, PCs, phones, books, appliances…) to other students, cheaper than new, paid in cash hand to hand. Buy mode (category chips, item cards with photo / condition / price / seller / zone), item sheet with gallery and "Contacter", "Mes annonces" (active / sold / earned, mark as sold, remove), and a "Vendre un objet" form with real photo upload (≤ 3, `URL.createObjectURL`). Seed: 18 listings in `data/market.ts` (titles match their photos). Home gets a "Nouveau sur le Marketplace" rail (`ItemCard` is exported). Favourites (heart) also work on listings and show in Profil.
- **Messages (`MessagesTab.tsx`, tab `messages`)**: new button left of the profile avatar in `AppHeader` with an unread badge. Inbox + chat (two panes on desktop, one at a time on mobile), context chip (Marketplace / Séjour / Trajet), quick replies. The other student answers automatically after ~1.4 s (canned French replies in the store); if the thread is closed the reply becomes an unread count + toast. Entry points: "Contacter" on a listing, "Écrire" in the stay sheet, a chat icon on ride cards (`startThread`). Seed threads for Amira (Sofiane, Sara, Khadija) and Yacine.
- **Coins page (`CoinsTab.tsx`, tab `coins`)**: the header coins chip now opens it (before it opened the old Marketplace). Shows balance, today x/60 and week y/250, "encore N pièces pour <next reward>", level / points left to the next rank, stays-unlock status, "Comment gagner des pièces" cards with CTA buttons to Trajets / Paniers / La Cité / Séjours, weekly challenges, the rewards shop (packs, perks), Plus banner, last gains.
- **Removed** `WaslWinModal.tsx` and the `waslwin` tab. Sponsor slides / ads that pointed to it now point to `coins`. Profil FAQ text updated.
- **Photos (all local, work offline)**: `public/photos/people` (26 portraits from randomuser.me), `stays` (11 AI-generated Algerian student rooms, `r01` to `r11`, see the 2026-12-16 log entry), `market` (18 objects), `food` (4), all from Unsplash (free licence), vetted by eye. `data/people.ts` maps first names to portraits (`personPhoto`, `displayFirstName`), `data/photos.ts` maps stays / baskets / market categories, `components/Photo.tsx` falls back to the flat illustration if a file is missing. `Avatar` now shows the portrait (initials fallback) and is used for hosts, ride drivers, sellers and chats.
- Store (`useWaslStore.ts`): `marketItems`, `threadsByPersona`, `activeThreadId`, `addMarketItem`, `removeMarketItem`, `markItemSold`, `openThread`, `startThread`, `sendMessage`. Types: `MarketItem`, `ChatThread`, `ChatMessage`, `ChatContext`; `TabKey` gains `market`, `coins`, `messages` and loses `waslwin`.
- Checked in the browser (375 px): Marketplace grid and photos, Messages inbox → chat → send → auto-reply, coins button → Coins page, stay sheet with photo gallery + host portrait + "Écrire". `npx tsc -b` and `npm run build` pass.

### 2026-12-16 — Set up on the MacBook Pro (macOS arm64)
- The copied `web_app/node_modules` came from a Windows machine (win32 binaries for esbuild, rollup, lightningcss, tailwind oxide). Deleted it and ran `npm install` again on macOS (89 packages, 0 vulnerabilities).
- Recreated `.claude/launch.json` (it did not travel with the folder): `wasl-web` → `npm --prefix web_app run dev`, port 5173.
- Checked: `npx tsc -b` and `npm run build` pass. Dev server runs at http://localhost:5173 (also reachable at 127.0.0.1:5173) with no console errors.
- Machine: Node v26.8.1 (Homebrew; nvm also has 20, 22, 24), npm 11.19, Python 3.13.0. The backend was **not** installed: `ml_engine/requirements.txt` pins numpy 2.0.1 / pandas 2.2.2, which have no Python 3.13 wheels, so it needs Python 3.12 (or newer pins). The web app does not need it.
- No source code changed.

### 2026-12-16 — session.md ready for a new device
- Added "Starting on a new device" and "Where we stopped" sections at the top of this file.
- Moved the original English seed backup out of the temp folder into `backups/oran_seed.original-english.json`.
- Added `ml_engine/requirements.txt` (the backend had none) with the versions it last ran with.

### 2026-12-16 — 5-tab menu, Marketplace back, Wasl Plus, free Stays, new profile
From the "UI/UX Improvements" spec (with an Airbnb screen recording used only as layout inspiration).
- **Navigation:** bottom menu has 5 tabs (Accueil, Séjours, Trajets, Paniers, Marketplace), bigger and elevated. Profile moved to the avatar at the top right; the favourites heart left the header. A separate people icon holds the demo account switch and admin view. Coins chip opens the Marketplace. (`AppHeader.tsx`, `BottomDock.tsx`, `App.tsx`)
- **Profile:** new `ProfileTab.tsx`: name + verified tick + badges card (opens new `ProgressTab.tsx`, which holds the old level/points/badges/history content), gold Plus badge, Wasl Plus card, stays to rate, Favourites card, and settings groups Paramètres / Les Paniers / Accessibilité / Aide (FAQ). Settings live in the store (`settings`, `setSetting`); accessibility ones toggle `html` classes; "panier solidaire par défaut" is read by `WaslBoxTab`.
- **Wasl Plus:** new `PlusTab.tsx`: 1 900 DA/month page with benefits and a demo subscribe button (no payment), partner perks (Volz −10 %, Yassir −15 %, hotels −15 %, restaurants) visible only to members, personal QR pass (`WASL-PLUS|code|id`), and a partner check form (`verifyPlusPass`). Store: `subscribePlus`, `cancelPlus`; seed: Amira is a member.
- **Home:** greeting is now a small "Bonjour/Bonsoir {name}" card with two chips (level, savings); added `SponsorSlides` and two small orange sponsor cards (`promo.tsx`).
- **Marketplace:** `WaslWinModal.tsx` restored as the "Marketplace" page with the first version's concept: sponsor slides, new Packs rail (`PackCard`, `redeemPack`, pack tickets), 4-tier shop + "Conducteurs et hôtes" shelf, Plus banner, weekly challenges. Mobility pack set to 200 coins so a demo account can afford one.
- **Stays:** all prices removed (seed `pricePerNightDa: 0`, `bookWaslStay` is free and no longer adds savings). Page header is only the Wasl Stay logo; a search pill opens a step sheet (Où ? / nuits / filtres); one-line universal tag filters (`STAY_FEATURES`: Bnat-Safe, Hôte vérifié, Chambre privée…); endless feed (`loadMoreStays`, IntersectionObserver, 8 generated stays at start, capped at 240); full-width elevated cards with swipe gallery and dots, no tags, no price; new detail sheet (gallery, host, features, checks, nights, "Envoyer la demande").
- **Rides:** place-name filters replaced by universal ones (Places libres, Covoiturage, Taxi partagé, Navette, Bnat-Safe); the time block stretches to the card height and scales with the card width (container queries).
- **Cards:** `w-card` elevated (`--shadow-card`), `w-tile` flat, rails got room so shadows aren't clipped. Overlays now render through `Portal` (fixes sheets opening off-screen inside the animated page).
- Checked: `npx tsc -b` and `npm run build` pass; browser checks on desktop and 375 px mobile (free booking ticket, pack 240→40 coins, pass check valid/invalid, QR pass, endless feed 13→49 stays, Bnat chip on/off, no horizontal scroll).

### 2026-12-16 — Logo colours everywhere, brand greeting, simpler home and header
- Colours: the per-service colours (blue Trajets, terracotta Séjours, gold Avantages) are gone. `go*` and `stay*` tokens now equal the emerald `leaf*`; `gold` is a darkened logo orange (`#b45309`, text-safe) with `gold-soft` `#fdf1df`. Button hovers updated. Card illustrations (`Illustration.tsx` tones) recoloured to emerald, navy and orange tints. Grey sub-panels on dark cards (`#1d1d1d`, `#2b2b2b`, `#a3a3a3`) replaced with navy-friendly `white/10`, `white/15`, `#a3b3bb`. Amber map/wallet bars use `sun`. Only semantic colours stay: red for alerts, violet for Bnat-Safe, bronze/silver for medals.
- Home (`HomeTab.tsx`): the greeting is one navy brand card — "مرحبا بيك" in emerald, "Salut Amira." with the orange logo dot, a big faded logo W, and two tiles (level → profile, savings → wallet). Removed: the 4 shortcut tiles (same as the bottom menu), the separate savings card and tip, the perks rail (Avantages tab has it). Rides on home limited to 2.
- Header (`AppHeader.tsx`): the breadcrumb row is gone (it repeated the page title); coins and heart moved into the top row next to the account button. Bnat-Safe chip hidden on phones.

### 2026-12-16 — Fixes from the live test report
- Header heart is now a button: it opens the profile and scrolls to a new **Mes favoris** section (stays and baskets). Favourites are kept per demo account (`favoritesByPersona` in the store). The account menu now sits above the heart (`z-20`).
- Toasts moved to the bottom right, just above the bottom menu, so they no longer cover the header.
- Home stay cards open that stay's detail sheet (`openStayId` / `openStay` in the store, read by `WaslStayTab`).
- "Simuler l'heure de pointe" ride is in French: driver "Adel H." / "Lina R.", departure = now + 10 min, "Toutes facultés"; Bnat-Safe only when the driver is a woman.
- Trajets: reserved rides get an **Annuler** button (`cancelSafePod`): seat freed, the booking's points, coins, savings and challenge progress taken back, no penalty. The no-show toast now points to it. Pods remember their booking via `joinEntryId`.
- Repas: one basket per account (`claimedBy` on `WaslBoxDrop`), button shows "Réservé". Forecast: local estimate updates instantly, the server is called only 300 ms after the last slider move.
- La Cité: alerts record `reporterId` and `confirmedBy`; you can't confirm your own report ("Ton signalement · en attente d'autres étudiants") or confirm twice ("Tu as confirmé"). The demo shortcut still works.
- `lib/api.ts` offline texts use live numbers: the Darija coach shows the real savings and multiplier (and says Wasl Go / Wasl Win instead of SafePod / WaslWin); the admin summary uses the live saturated stops, food saved and confirmed reports.
- Ride pass: the Bnat-Safe badge is violet like everywhere else.
- `oran_seed.json`: "Bus bondé" and "Attente au Resto U" alerts moved slightly so their admin map pins no longer sit on the USTO gate and Resto U pins.

### 2026-12-16 — New Wasl logo, brand palette, page animations, Profil tab
- Logos from `Wasl Logos.zip` copied to `web_app/public/brand/`: `wasl-icon.svg` (app mark only, also the favicon), `wasl-logo.svg` / `wasl-logo-white.svg` (lockups), `wasl-wordmark.svg` (the lockup cropped to "وصل Wasl"), `wasl-stacked.svg`, and the service logos `wasl-go`, `wasl-box`, `wasl-stay`, `wasl-win`, `wasl-wallet` (+ `wasl-wallet-white`).
- New `components/Brand.tsx`: `WaslMark` (inline SVG; its orange dot hops on every page change), `Logo` (mark + wordmark, used in the header), `SubBrandLogo`. Paths live in `components/brandPaths.ts`. The old house-icon logo in `AppHeader.tsx` is gone.
- `PageIntro` takes `brand`: Trajets shows Wasl Go, Repas Wasl Box, Séjours Wasl Stay, Avantages Wasl Win, Portefeuille Wasl Wallet.
- Palette moved to the logo colours: `ink` and `night` = navy `#00293b` (dark cards, toasts, banner), `body` `#2c4350`, `muted` `#5b6b73`, new `brand` `#10b981` (exact logo emerald, fills only), `leaf` `#059669` (icons), `leaf-deep` `#047857` (buttons, 5.5:1), `leaf-soft` `#e7f8f1`, new `sun` `#ec9a29` / `sun-soft`, `navy-soft` `#e6edf1`. Hard-coded old greens and `#141414` in components swapped to the new colours. All text pairs checked ≥ 4.5:1.
- Motion (`index.css`, end of file): pages slide in from the side of the tab you moved to and their sections rise in one by one (`.w-page`, direction from `TAB_ORDER` in `App.tsx`); bottom menu has a coloured pill that slides to the active tab, the icon pops and the label fades in; logo dot hop. All disabled under `prefers-reduced-motion`.
- `BottomDock.tsx`: new **Profil** tab (6 tabs), sliding indicator measured from the buttons.
- `index.html`: favicon and `theme-color` `#00293b`.

### 2026-12-16 — Fonts set up from the Satoshi and KO Sans zips
- Checked the zips: the files already in `web_app/public/fonts` were identical to the zip versions. KO Sans is an Arabic-only font (75 Arabic characters, no Latin) and covers every Arabic character the app uses.
- `public/fonts`: added `Satoshi-VariableItalic.woff2` (real italic instead of a browser-faked one) and KO Sans Thin, ExtraLight and Light; removed the unused static Satoshi files (Regular, Medium, Bold, Black), since the variable font covers weights 300 to 900. Added the Satoshi license as `public/fonts/licenses/Satoshi-FFL.txt`.
- `index.css`: rewrote the `@font-face` block. Satoshi = variable normal + italic. KO Sans = 7 weights limited by `unicode-range` to Arabic, so it never styles Latin text and only downloads on pages that show Arabic. `.font-arabic`, `:lang(ar)` and `[dir="rtl"]` use KO Sans with line-height 1.7.
- `index.html`: preloads `Satoshi-Variable.woff2`.
- Satoshi's license forbids converting or subsetting the files, so they are used exactly as shipped. The KO Sans zip has no license file.

### 2026-12-15 — Per-pillar brand color system (WCAG AA)
- `index.css`: Added per-pillar brand tokens (`--color-go` `#197bbd` / `--color-go-deep` `#13598a`, `--color-stay` `#ea580c` / `--color-stay-deep` `#c2410c`, `--color-gold-deep` `#854d0e`, `--color-cite` `#dc2626` / `--color-cite-deep` `#b91c1c`) and button classes `.w-btn-go`, `.w-btn-stay`, `.w-btn-gold`.
- `BottomDock.tsx` & `HomeTab.tsx`: Colored active dock pills and Home shortcut tiles per pillar (Teal Blue for Trajets, Terracotta for Séjours, Leaf Green for Accueil/Repas, Golden Amber for Avantages).
- `cards.tsx`, `AppHeader.tsx`, `ProfileTab.tsx`, `WaslStayTab.tsx`: Switched `Bnat-Safe` badge and toggle to Soft Violet (`bnat` / `bnat-soft`), `PerkCard` unlocked badge to Gold (`gold-soft`), and Stay request button to `.w-btn-stay`.
- `WaslGoTab.tsx`, `WaslWinModal.tsx`, `LaCiteDrawer.tsx`: Applied `.w-btn-go` + `go-soft` on Trajets, `bg-gold` bars + `.w-btn-gold` on Avantages, and `bg-cite-deep` / `bg-cite-soft` on La Cité alerts while keeping `TicketQrModal.tsx` green for Zero-Stigma baskets.

### 2026-12-15 — session.md created
- Added this file and `CLAUDE.md`, which tells every session to read this file first and log each change here.

### 2026-12-15 — Live penalties and host ratings
- Store: new actions `reportNoShow` (−15 points, presence rate recalculated, seat freed), `rateStay` (4★+: +30 points and +80 coins; 3★: nothing; under 3★: −40 points and a safety strike, which suspends the account), `liftSuspension` (demo reset).
- `SafePod` type: new `noShow` flag.
- Trajets: "Démo : absent" link on reserved rides; "Absent · −15 points" chip afterwards.
- Profile: "Séjours en attente de la note de l'hôte" list with 1–5 star buttons; red suspension banner with "Démo : lever la suspension"; negative points shown in red in the history.
- Séjours: dedicated "Séjours bloqués pendant une vérification" banner when suspended; the booking button says "Compte suspendu".
- Badge *Bon voisin* now counts only rated stays (`stay_rated_good`, `stay_rated_ok`, `host_stay_4plus`), not requests.
- Profile and home no longer say "niveau maximum" for a suspended account.
- PLAN.md: open task 3 marked done.

### 2026-12-15 — Palette, badges, profile, plan
- Palette: muted grey `#737373` → `#666666` (was 4.3:1 on sand); primary buttons use `leaf-deep` (white on bright green was 3.4:1); new tokens `gold`, `bronze`, `silver` (+ `-soft`).
- `lib/badges.ts`: 9 badges with bronze/silver/gold thresholds, `computeStats`, `evaluateBadges`, `POINT_RULES`, `PENALTIES`.
- `lib/useBadgeUnlockToasts.ts`: announces new badge tiers.
- Store: stay requests are logged in the ledger (`waslstay_request`, 0 points).
- New `ProfileTab` (tab key `profile`), reachable from the avatar menu and the home level card. The history moved there from Avantages; Avantages now has "Bons plans" and "Défis de la semaine" plus a "Voir mes badges" link.
- New `PLAN.md`: hackathon fit, remaining tasks, points/coins/badges design, scalable architecture, rollout, KPIs, legal limits, pitch outline, risks.

### 2026-12-15 — UI redesign and cleanup of AI-sounding text
- Replaced the sidebar and top bar (`SidebarNav.tsx`, `TopHudBar.tsx`, both deleted) with `AppHeader` and `BottomDock`.
- New home page, new illustrated cards, new shared UI helpers, new design tokens in `index.css`.
- Rewrote Séjours (with a details sheet: nights, request, share with parents), Trajets, Repas (forecast card with "Changer la soirée" panel and a "Panier solidaire" switch), Avantages, Portefeuille, La Cité, admin dashboard, QR ticket, map card.
- Translated to French: all UI text, store toasts, `oran_seed.json` (titles, hosts, checklists, perks, challenges, alerts, stops, ledger), `lib/api.ts` fallbacks, and the forecast reasons in `ml_engine/main.py`.
- Removed jargon from the UI (EWMA, engine/latency badges, legal article numbers in titles).
- Fixes: identical basket label for paid and sponsored; map scroll-wheel zoom off; Resto U basket 1 DA → 50 DA; prototype banner no longer sticky; the home tip skips the minibus shuttle; avatar initials use capitalised words only.
- Added search state (`query`) and favourites (`favorites`, `toggleFavorite`) to the store; the default tab is `home`.
- `index.html`: `lang="fr"`, new title.
- Added `.claude/launch.json` (`wasl-web`).
