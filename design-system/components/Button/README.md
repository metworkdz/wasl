A pill-shaped action. The consumer provides the label (a verb in French, 1 to 3 words) and an `onClick`; classes: `w-btn` plus one of `w-btn-primary`, `w-btn-dark`, `w-btn-ghost`, `w-btn-gold`.

- Use `w-btn-primary` (`leaf-deep` fill, `paper` text) for the one main action of a block; `w-btn-dark` (`night`) for a secondary action on a light card or on a photo; `w-btn-ghost` for a quiet action beside a primary one; `w-btn-gold` only for rewards and Coins.
- Disabled buttons turn `sand` with `muted` text and say why in the label ("Niveau 2 requis", "Compte suspendu"), never a bare "Indisponible".
- Never put `brand` or `sun` behind white text: they fail contrast. Only `leaf-deep` and `gold-deep` carry white text.
- Pressed state scales to 0.97; keep the 8px 16px padding (44px touch height comes from the surrounding row, or add `py-3` on phones).
