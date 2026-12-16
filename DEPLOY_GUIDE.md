# Wasl: put it on GitHub and Vercel, step by step

Everything below runs from the project folder (the one that holds `web_app/`, `ml_engine/`, `session.md`). Replace `YOUR-USERNAME` with your GitHub username. Nothing here needs a real secret pasted into a chat, a file that gets committed, or a URL.

**The safest setup needs no Vercel token at all:** Vercel watches your private GitHub repo and deploys by itself. Use the token (step 8) only if you also want to deploy from your own terminal.

## 0. Before you start (5 min)

1. Turn on **two-factor authentication** on GitHub (Settings → Password and authentication) and on Vercel (Account Settings → Security).
2. On GitHub, Settings → Emails: tick **Keep my email addresses private** and **Block command line pushes that expose my email**. Copy your `ID+YOUR-USERNAME@users.noreply.github.com` address.
3. Tell git to use it, so your real email is not written into every commit:

```bash
git config --global user.name "YOUR-USERNAME"
git config --global user.email "ID+YOUR-USERNAME@users.noreply.github.com"
```

## 1. Check that secrets stay out (before the first commit)

```bash
git init -b main
```

```bash
git check-ignore -v web_app/.env.local web_app/node_modules web_app/dist WASL_Screenshots_For_Neddar_Figma.zip
```

Every line must print a rule from `.gitignore`. Then list what *would* be committed and make sure nothing sensitive is in it:

```bash
git add -n . | grep -Ei "\.env|token|secret|\.pem|\.key|\.zip|node_modules|dist/" || echo "clean"
```

The only `.env` file that may appear is `web_app/.env.example` (empty placeholders). If you see `clean`, or only that file, continue.

## 2. First commit and private repository

```bash
git add .
git status --short | head -30
git commit -m "Wasl: students super app (Bootcamp 1.0 Campus Reboot)"
```

```bash
gh repo create wasl --private --source=. --remote=origin --push
```

`gh` is already logged in on this Mac. The repository is **private**. Open it once in the browser and confirm the badge says *Private*.

## 3. Protect `main`

On GitHub: repo → Settings → Branches → Add branch ruleset for `main`: require a pull request before merging, block force pushes, block deletion. (Alone on a hackathon you can skip required reviews, but keep force-push and deletion blocked.)

Also turn on Settings → Code security: **Secret scanning** and **Push protection**.

## 4. Import the repo in Vercel

1. vercel.com → Add New → Project → **Continue with GitHub**.
2. When GitHub asks which repositories Vercel may see, choose **Only select repositories** and pick `wasl`. Do not grant all repositories.
3. Configure the project:
   - Project name: `wasl`
   - Framework Preset: **Vite**
   - **Root Directory: `web_app`** (Edit → pick the folder)
   - Build Command: `npm run build`, Output Directory: `dist`, Install Command: default
4. **Environment Variables: add none.** The app runs fully offline. (`VITE_API_BASE` stays unset. Never add a variable starting with `VITE_` that holds a secret: it ends up in the public JavaScript.)
5. Deploy. You get `https://wasl-….vercel.app`; the project name `wasl` gives `wasl.vercel.app` if it is free.

`web_app/vercel.json` already sets the security headers and cache rules.

## 5. Protect previews

Vercel → Project → Settings → **Deployment Protection**: keep *Standard Protection* on, so preview deployments (one per branch or pull request) require a Vercel login. The production address stays public for the jury.

## 6. Verify the live site

```bash
curl -sI https://YOUR-PROJECT.vercel.app | grep -iE "content-security|x-frame|x-content-type|referrer|permissions|strict-transport"
```

You should see all six headers. Open the site on your phone and check: Home, Séjours (Voyageur and Hôte), Trajets map, Marketplace (Acheter and Vendre), Profil → Réinitialiser la démo.

## 7. Daily workflow

```bash
git checkout -b my-change
# ...edit, then from web_app/:  npx tsc -b && npm run build
git add -A && git commit -m "What changed"
git push -u origin my-change
```

Open a pull request: Vercel builds a private preview. Merge it to `main` and production updates by itself. Update `session.md` with every change (project rule).

## 8. Optional: deploy from your terminal with a token

Only if you want it. Create the token at vercel.com/account/tokens, scope it to your team, give it an expiry (30 days). Open `web_app/.env.local` in your editor and paste it after `VERCEL_TOKEN=` yourself. This file is git-ignored; never paste the token into chat, an issue or a commit message.

```bash
cd web_app
set -a; source .env.local; set +a
npx vercel link --yes --project wasl --token "$VERCEL_TOKEN"
npx vercel deploy --token "$VERCEL_TOKEN"
```

That makes a **preview** deployment. Add `--prod` only when you really want to replace production. After `link`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` are in `web_app/.vercel/project.json` (also git-ignored).

## 9. If a secret leaks

1. **Revoke it first** (Vercel → Account → Tokens → Delete; GitHub → Settings → Developer settings). Rewriting git history does not help once something was pushed.
2. Create a new one, put it only in `.env.local`.
3. Remove the file from the repo (`git rm --cached FILE`), commit, push.
4. Look at the Vercel deployment logs and the GitHub security tab for use of the old value.

## Known limits of this prototype

- All data is demo data kept in the visitor's own browser (`localStorage`). There is no server, no real login, no real payments.
- Photos picked in the browser (listing uploads) last until the page reloads.
- There is no page per stay, so "Partager la fiche" copies the safety sheet as text.
- The Python backend in `ml_engine/` is not deployed. Offline versions of its answers are built into the app.
