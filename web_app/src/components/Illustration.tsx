// Flat, hand-drawn style scenes used as card covers. No photos needed, loads instantly.

export type Tone = "green" | "blue" | "lavender" | "peach" | "yellow" | "mint" | "sand";
export type Scene =
  | "bed"
  | "building"
  | "desk"
  | "sofa"
  | "bread"
  | "cake"
  | "plate"
  | "coffee"
  | "print"
  | "basket"
  | "laptop"
  | "books"
  | "briefcase"
  | "car";

const TONES: Record<Tone, { bg: string; blob: string; main: string; accent: string }> = {
  green: { bg: "#e7f8f1", blob: "#d1f2e4", main: "#86dcb8", accent: "#059669" },
  blue: { bg: "#e6edf1", blob: "#d5e1e8", main: "#9fb6c4", accent: "#00293b" },
  lavender: { bg: "#e9eef2", blob: "#d9e3ea", main: "#a9bccb", accent: "#1d4a60" },
  peach: { bg: "#fdeedd", blob: "#fbe0c2", main: "#f5bf7a", accent: "#c47a17" },
  yellow: { bg: "#fdf4e3", blob: "#fbe8c6", main: "#f3c06b", accent: "#ec9a29" },
  mint: { bg: "#dff5ec", blob: "#c7eedd", main: "#7fd8b3", accent: "#047857" },
  sand: { bg: "#f0ebe1", blob: "#e6dfd1", main: "#d6cbb5", accent: "#8f7f62" },
};

const INK = "#2c4350";

function SceneShapes({ scene, c }: { scene: Scene; c: (typeof TONES)[Tone] }) {
  switch (scene) {
    case "bed":
      return (
        <g>
          <rect x="30" y="22" width="44" height="40" rx="3" fill="#fff" />
          <path d="M52 22v40M30 42h44" stroke={c.main} strokeWidth="3" />
          <rect x="40" y="86" width="110" height="30" rx="8" fill="#fff" />
          <rect x="48" y="74" width="34" height="16" rx="6" fill={c.main} />
          <path d="M44 116v10M146 116v10" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M170 30v96" stroke={INK} strokeWidth="2.5" />
          <path d="M160 36h20l-4 14h-12z" fill="#fff" />
        </g>
      );
    case "building":
      return (
        <g>
          <rect x="58" y="22" width="84" height="110" rx="4" fill="#fff" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((k) => (
              <rect key={`${r}${k}`} x={70 + k * 22} y={34 + r * 24} width="14" height="14" rx="2" fill={c.main} />
            )),
          )}
          <rect x="90" y="108" width="20" height="24" rx="2" fill={INK} />
        </g>
      );
    case "desk":
      return (
        <g>
          <rect x="34" y="86" width="132" height="8" rx="3" fill="#fff" />
          <path d="M44 94v36M156 94v36" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M70 86l18-46 22 14" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M104 50l14-10 6 14z" fill={c.accent} />
          <rect x="122" y="62" width="34" height="24" rx="3" fill="#fff" />
          <rect x="127" y="67" width="24" height="12" rx="2" fill={c.main} />
        </g>
      );
    case "sofa":
      return (
        <g>
          <path d="M40 26h120" stroke="#fff" strokeWidth="3" />
          <circle cx="160" cy="40" r="14" fill="#fff" />
          <rect x="50" y="72" width="100" height="40" rx="12" fill="#fff" />
          <rect x="40" y="82" width="22" height="36" rx="10" fill={c.main} />
          <rect x="138" y="82" width="22" height="36" rx="10" fill={c.main} />
          <rect x="62" y="92" width="76" height="20" rx="6" fill={c.main} />
          <path d="M56 118v10M144 118v10" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "bread":
      return (
        <g>
          <path d="M34 92h132l-12 34H46z" fill="#fff" />
          <ellipse cx="70" cy="86" rx="24" ry="14" fill={c.main} />
          <ellipse cx="102" cy="80" rx="24" ry="16" fill="#fff" />
          <ellipse cx="132" cy="88" rx="22" ry="13" fill={c.main} />
          <path d="M62 82l12 8M94 72l14 14M126 82l10 10" stroke={c.accent} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case "cake":
      return (
        <g>
          <path d="M34 92h132l-12 34H46z" fill="#fff" />
          <circle cx="68" cy="86" r="16" fill={c.main} />
          <circle cx="102" cy="80" r="20" fill="#fff" />
          <circle cx="134" cy="86" r="16" fill={c.main} />
          <path d="M96 66l6 6M128 78l6 6" stroke={c.accent} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case "plate":
      return (
        <g>
          <rect x="30" y="96" width="140" height="10" rx="5" fill="#fff" />
          <circle cx="86" cy="76" r="22" fill={c.main} />
          <path d="M128 50v26M136 50v26M144 50v26M136 76v40" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case "coffee":
      return (
        <g>
          <rect x="40" y="108" width="120" height="8" rx="4" fill="#fff" />
          <path d="M66 62h52v34a14 14 0 0 1-14 14H80a14 14 0 0 1-14-14z" fill="#fff" />
          <path d="M118 72h8a10 10 0 0 1 0 20h-8" stroke="#fff" strokeWidth="6" fill="none" />
          <path d="M80 40c-6 8 6 12 0 20M96 36c-6 8 6 12 0 20" stroke={c.accent} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M132 104c8-10 24-10 32 0" fill={c.main} />
        </g>
      );
    case "print":
      return (
        <g>
          <rect x="50" y="30" width="100" height="70" rx="4" fill="#fff" />
          <path d="M64 48h72M64 60h72M64 72h50" stroke={c.main} strokeWidth="5" strokeLinecap="round" />
          <rect x="40" y="96" width="120" height="16" rx="5" fill={c.main} />
          <rect x="56" y="112" width="88" height="14" rx="3" fill="#fff" />
        </g>
      );
    case "basket":
      return (
        <g>
          <path d="M60 70a40 34 0 0 1 80 0" stroke={INK} strokeWidth="4" fill="none" />
          <path d="M40 70h120l-14 54H54z" fill="#fff" />
          <circle cx="78" cy="66" r="12" fill={c.main} />
          <circle cx="104" cy="62" r="14" fill={c.accent} opacity="0.7" />
          <circle cx="126" cy="68" r="10" fill={c.main} />
          <path d="M62 88h76M66 104h68" stroke={c.blob} strokeWidth="4" />
        </g>
      );
    case "laptop":
      return (
        <g>
          <rect x="54" y="34" width="92" height="62" rx="5" fill="#fff" />
          <rect x="62" y="42" width="76" height="46" rx="3" fill={c.main} />
          <path d="M36 100h128l-8 12H44z" fill="#fff" />
          <rect x="88" y="102" width="24" height="4" rx="2" fill={c.blob} />
        </g>
      );
    case "books":
      return (
        <g>
          <rect x="44" y="104" width="112" height="16" rx="3" fill={c.main} />
          <rect x="52" y="86" width="98" height="18" rx="3" fill="#fff" />
          <rect x="60" y="68" width="84" height="18" rx="3" fill={c.accent} opacity="0.55" />
          <rect x="54" y="40" width="92" height="20" rx="3" fill="#fff" />
          <path d="M66 50h50" stroke={c.main} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "briefcase":
      return (
        <g>
          <path d="M84 52v-10h32v10" stroke={INK} strokeWidth="4" fill="none" />
          <rect x="46" y="52" width="108" height="70" rx="8" fill="#fff" />
          <path d="M46 80h108" stroke={c.main} strokeWidth="4" />
          <rect x="92" y="74" width="16" height="12" rx="2" fill={c.accent} />
        </g>
      );
    case "car":
      return (
        <g>
          <path d="M40 98l14-30h92l14 30z" fill="#fff" />
          <rect x="30" y="94" width="140" height="22" rx="8" fill="#fff" />
          <path d="M64 72h30v22H56zM104 72h30l8 22h-38z" fill={c.main} />
          <circle cx="66" cy="118" r="12" fill={INK} />
          <circle cx="134" cy="118" r="12" fill={INK} />
        </g>
      );
  }
}

export function Illustration({
  scene,
  tone,
  className = "",
}: {
  scene: Scene;
  tone: Tone;
  className?: string;
}) {
  const c = TONES[tone];
  return (
    <svg viewBox="0 0 200 150" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="150" fill={c.bg} />
      <circle cx="178" cy="22" r="54" fill={c.blob} />
      <circle cx="12" cy="150" r="40" fill={c.blob} />
      <SceneShapes scene={scene} c={c} />
    </svg>
  );
}

// Stable visual for each listing, so the same item always looks the same.
export const STAY_ART: Record<string, [Scene, Tone]> = {
  "stay-301": ["bed", "green"],
  "stay-302": ["building", "blue"],
  "stay-303": ["desk", "lavender"],
  "stay-304": ["sofa", "peach"],
};

export const BOX_ART: Record<string, [Scene, Tone]> = {
  "box-201": ["bread", "yellow"],
  "box-202": ["plate", "mint"],
  "box-203": ["bread", "peach"],
  "box-204": ["cake", "lavender"],
};

export const PERK_ART: Record<string, [Scene, Tone]> = {
  "mkt-1": ["coffee", "mint"],
  "mkt-2": ["print", "yellow"],
  "mkt-3": ["basket", "green"],
  "mkt-4": ["laptop", "blue"],
  "mkt-5": ["books", "peach"],
  "mkt-6": ["desk", "lavender"],
  "mkt-7": ["bed", "peach"],
  "mkt-8": ["briefcase", "blue"],
};
