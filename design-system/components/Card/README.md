The container for everything else. Three levels:

- **Floating card** (`w-card`): `paper`, 1px `line` border, `radius-card`, `shadow-card`. Stays, rides, baskets, listings, panels.
- **Flat tile** (`w-tile`): same without the shadow, `radius-tile`. Small items inside a card or a list.
- **Dark panel**: `night` ground, `radius-sheet`, text `paper`; the accent is mint `#6ee7b7` or `sun`. Home greeting, Coins balance, Toast.
- Elevation rule: large and medium cards float, small tiles and chips stay flat. Never stack two shadows.
- The consumer provides the content; keep 16px padding (20px on dark panels).
