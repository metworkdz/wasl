# Wasl design system

Tokens, logos, components and brand guidelines for the app, the pitch and every other support.

| File | What |
| :--- | :--- |
| `DESIGN_SYSTEM.md` | The brand book: voice, colour, type, shape, motion, icons, logo, pitch rules |
| `tokens.json` | Source of truth: colours (with usage and contrast), type scale, spacing, radius, shadow, layout |
| `tokens.css` | The same tokens as CSS custom properties, plus a class per type style (generated from `tokens.json`; the app's own copy is `web_app/src/index.css`) |
| `components/` | `bundle.css` and one folder per component with a `preview.html` and a `README.md` |
| `assets/` | Logos (`Logos`), service logos (`Services`), PNG app icons and share image (`AppIcons`), each with its own README |
| `FONTS.md` | Where to get Satoshi and KO Sans (not bundled: licences) |

A published, browsable copy lives in Claude (see the link in `session.md`). Keep both in step: change `tokens.json` first, then regenerate `tokens.css` and mirror the change in `web_app/src/index.css`.
