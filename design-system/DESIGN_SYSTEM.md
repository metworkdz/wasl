Wasl (وصل, "link" in Arabic) is the students' super-app of Oran: stays, rides, food baskets, a marketplace and rewards, in one calm, friendly, trustworthy interface. Navy for voice, emerald for action, orange for reward. Everything below is for the app, the pitch deck, social posts, posters and any other support.

## Content fundamentals

- **Language:** French first, Arabic (وصل, short phrases) as a second voice. Keep Arabic right-to-left in `ar-title` and `ar-body`, set in KO Sans.
- **Address:** tutoiement. The student is "tu", Wasl is "on" or a plain verb. Real copy: "Tu paies le prix réduit", "Un partenaire paie ton panier", "Bonjour Yacine.", "Tes pièces valent −25 % sur une formation".
- **Tone:** warm, short, concrete, never salesy. A title says what it is ("Séjours près de ton campus"), a subtitle says when it helps ("Pour les examens, un stage ou une urgence"). Toasts name what happened ("Offre acceptée", "Annonce publiée").
- **Casing and punctuation:** sentence case everywhere, including buttons and titles; no all-caps. A full stop ends a greeting ("Bonjour Yacine."), not a button. French spacing: a space before `%` and `:`; "−15 %" with a real minus; amounts as `1 900 DA`, tabular numerals.
- **No emoji** in the product or on slides; icons are Lucide (below). Exclamation marks only for a real win.
- **Prototype honesty:** every screen that shows invented data carries "Toutes les données sont des exemples".
- **Money and trust rules that copy must respect:** stays are free and never show a price; rides and food baskets have a price (a basket paid by a partner says "Payé par un partenaire", never "Gratuit"); points (level, trust) and coins (Pièces, spendable) are different things and are never mixed; Bnat-Safe appears only where women host women.

## Visual foundations

**Colour.** Navy `ink` (text, lettering) and `night` (dark panels); emerald for action: `leaf-deep` fills buttons and small green text, `leaf` for icons and large text, `brand` (the logo emerald) for fills, pins and big colour blocks only; orange for reward: `sun` (the dot of the logo) as a fill and accent, `gold` / `gold-deep` for readable orange text and gold buttons. Surfaces are `paper` (white) and `sand`, with `line` hairlines. `leaf-soft`, `sun-soft`, `navy-soft`, `plus-soft`, `alert-soft`, `cite-soft` and `bnat-soft` are quiet grounds for notes and badges, always paired with their deep text colour. Rules: body text is `ink` or `body`, secondary text `muted` (never lighter); white text only on `leaf-deep`, `gold-deep`, `night` and `cite-deep`; `brand` and `sun` are never text on white. Wasl Plus gold (`plus`, `plus-deep`) belongs to Plus only; `bnat` belongs to Bnat-Safe only. All text pairs are at least 4.5:1; the usage note of each token lists its grounds. Status always has a word or an icon, never colour alone.

**Type.** Satoshi (variable, weights 300 to 900) for all Latin text; KO Sans for Arabic only. Titles are bold with slightly tight tracking (`page-title`, `section-title`); body is regular `body` (14px) or `body-lg`; labels are `button` and `caption`; nothing under 11px (`micro`). Numbers use tabular figures. Get the fonts free from Fontshare (Satoshi) and install them on every machine that edits slides; they are not bundled in this system (licence: no redistribution to third parties). Without them, use `system-ui`.

**Shape and space.** Everything is round: `radius-pill` for buttons, chips, badges, the dock and switches; `radius-card` (20px) for floating cards; `radius-tile` (16px) for flat tiles; `radius-sheet` (24px) for hero panels and sheets; `radius-input` (12px) for fields. Spacing runs on 4px steps (`space-1` to `space-16`); cards have 16px padding; the page column is `content-max` (1152px) wide, 16px side padding on phones and 24px from 1024px.

**Elevation and borders.** Large and medium cards float with `shadow-card` over a 1px `line` border; small tiles and chips stay flat; the dock uses `shadow-dock`. One shadow per element.

**Imagery.** Real, warm photographs of student life in Oran: rooms with daylight, trams and campuses, food on a table. Rounded corners (`radius-tile`), never a filter, never stock-looking offices. Illustrations, when needed, are flat shapes in the palette (discs, pills, half-rounds), as on the cover.

**Layout and motion.** Mobile first. Five main pages sit side by side and swipe; the floating dock stays at the bottom; header pages (Messages, Pièces, Profil) open full screen. Page change: the new page slides 32px in from the side you moved towards over 420ms, its sections rise 14px one after the other; the orange dot of the logo hops on each page change; the mode switch thumb slides in 280ms and the page flips around its vertical axis. Easing is `cubic-bezier(0.22, 1, 0.36, 1)`. All motion stops under "reduce motion" (system setting or Profil → Accessibilité).

**States.** Hover darkens the fill one step (`leaf-deep` to `#065f46`, `night` to `#0b3a50`) or darkens the border; pressed scales to 0.97; disabled is `sand` with `muted` text plus a reason in the label; keyboard focus is a solid 2px `leaf` ring offset by 2px (3.8:1 on white). Accessibility settings in the app: large text (112.5 %), high contrast (`muted` becomes `body`, borders darken), reduced motion.

## Iconography

Lucide icons only (the `lucide-react` set, 24px grid), shown at 18px in controls and 12px in badges, 2px stroke, round caps and joins, colour `currentColor` (`ink`, `muted` or `leaf-deep`). Dock icons: house, bed-double, car, utensils-crossed, store. No emoji, no filled icon sets, no icons in the logo colours except `leaf-deep` or `gold` where the meaning is action or reward.

## Logo

Use `assets/Logos/wasl-icon.svg` for any small, square place; `wasl-logo.svg` on light grounds; `wasl-logo-white.svg` on `night` or photos. **The W inside the green tile is always white; the Arabic and Latin lettering is navy (or all white on dark).** Clear space: the height of the orange dot on every side; minimum 24px for the tile, 80px for the lettering. Never recolour, outline, stretch, rotate or add shadows; never place the navy lettering on `night` or on photos. **Service titles** (`assets/ServiceTitles`): Wasl Stay (stays), Wasl Go (rides), Wasl Box (food baskets) and Wasl Market (student resale), each in a dark version for light grounds and a white version for `night`. Use one at the top of its page, and one per slide when a slide explains that service; show the four together, at the same height, on the slide that introduces the services. The Win (Pièces) and Wallet logos in `assets/Services` stay for the Coins and Wallet pages.

## Pitch deck and other supports

- **Slide format:** 16:9 at 1920×1080. Margins 120px; grid of 12 columns; one idea per slide. Ground: `paper` for content slides, `night` for the cover, section breaks and the closing slide.
- **Type on slides:** `pitch-title` on the cover (`paper` on `night`), `pitch-heading` for slide titles, `pitch-lead` for one supporting sentence, `pitch-body` for bullets (never under 22px), `pitch-number` for one big figure in `leaf-deep` (or `sun` on `night`). Left-aligned, sentence case, no more than 4 bullets.
- **Colour on slides:** big flat blocks of `brand`, `sun`, `leaf-deep`, `leaf-soft` and `night` with large radii (see the cover of this system); text on blocks follows the contrast rules above: `ink` on `brand` (6.0:1) and `sun` (6.7:1), `paper` on `leaf-deep` and `night`.
- **Service slides:** one slide per service, title at the top left at 72px high (`wasl-title-<service>-dark` on `paper`, `-white` on `night`), then one `pitch-lead` sentence saying what it is, three short `pitch-body` lines (who it is for, how it works, what it costs the student) and a phone screenshot on a `leaf-soft` block. The overview slide shows the four titles in a row at the same height.
- **Product screenshots:** place a phone-width screenshot (375px wide) with `radius-sheet` and `shadow-card` on `sand` or `leaf-soft`; show real flows with the prototype's sample data and keep the "exemples" banner visible.
- **Social and print:** square 1080×1080 and story 1080×1920 with the icon or white logo at the bottom; share image 1200×630 (`assets/AppIcons/og-image.png`); posters use `pitch-title` over one colour block and one photograph, logo bottom-left.
- **Contact and credit line:** "Wasl, prototype réalisé pendant le Bootcamp 1.0 Campus Reboot, USTO-MB, Oran."
