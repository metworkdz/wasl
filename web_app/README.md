# Wasl web app

Vite + React 19 + TypeScript + Tailwind 4 + Zustand + Leaflet. The app is fully offline-capable: every picture is a local file in `public/photos`, and all data is demo data. The optional Python backend in `../ml_engine` is not needed.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ locally
```

## Configuration

Copy `.env.example` to `.env.local` (git-ignored). Only variables starting with `VITE_` reach the browser, so they are public. Never put a secret there.

| Variable | Public? | Purpose |
| --- | --- | --- |
| `VITE_API_BASE` | yes | Optional address of the Python demo backend. Empty (default) = fully offline. |
| `VERCEL_TOKEN` | **no** | Only for deploying from your machine with the Vercel CLI. |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | no | Written by `vercel link` in `.vercel/project.json`. |

`.env.local` is read by Vite, not by the Vercel CLI. To use the CLI token from this file:

```bash
set -a; source .env.local; set +a
npx vercel deploy --prebuilt   # preview deployment; add --prod only when you mean it
```

## Deploy

The Vercel project settings are: Framework **Vite**, Root Directory **`web_app`**, Build Command `npm run build`, Output Directory `dist`. `vercel.json` adds the security headers (CSP that only allows this site and OpenStreetMap tiles, no framing, no camera or location) and long caching for hashed files, fonts and photos.

## Demo data

What you do in the demo (offers, messages, listings, favourites) is saved in this browser only (`localStorage`, key `wasl-demo`). **Profil → Données de démonstration → Réinitialiser la démo** starts again from the seed. When the seed data changes shape, bump `STORAGE_VERSION` in `src/store/useWaslStore.ts` so old saves are ignored.

## Credits

Illustration photos from [Unsplash](https://unsplash.com) (Unsplash licence) and portraits from [randomuser.me](https://randomuser.me). People and listings are fictional. Map tiles © OpenStreetMap contributors.
