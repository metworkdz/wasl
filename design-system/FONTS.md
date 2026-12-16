# Fonts

The font files are **not** in this folder on purpose.

- **Satoshi** (Latin, variable 300 to 900 + italic): free from https://www.fontshare.com under the ITF Free Font License. That licence allows you to self-host it on your own site and embed it in PDFs, but forbids passing the files to other people or serving them from a shared page. Everyone who edits slides downloads their own copy. The app already self-hosts it in `web_app/public/fonts` (licence text in `web_app/public/fonts/licenses/Satoshi-FFL.txt`).
- **KO Sans** (Arabic only): used by the app for Arabic text; the zip it came from had no licence file, so confirm that its licence allows web embedding and sharing before the files go anywhere public. Open item in `session.md`.
- Fallback when a font is missing: `system-ui, -apple-system, sans-serif`. The stacks are in `tokens.css` (`--font-sans`, `--font-arabic`).
