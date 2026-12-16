# Wasl — instructions for Claude Code

1. **At the start of every session, read `session.md`** in this folder. It holds the current state of the project and a log of every change made so far.
2. **After every change you make** (code, data, docs, config), add an entry at the top of the log in `session.md`: date, a short title, and the files and behaviour that changed. Also update its "Current state" section when the state changes (new files, new rules, open items).
3. The product spec is `WASL_FINAL_BLUEPRINT.md` (plus `fiches/`). The roadmap is `PLAN.md`.
4. Before you finish, check the web app with `npx tsc -b` and `npm run build` in `web_app/`.
