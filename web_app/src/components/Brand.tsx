import { MARK_DOT, MARK_TILE, MARK_W } from "./brandPaths";

/** The Wasl app mark (green tile, white W, orange dot). Change `hopKey` to make the dot hop. */
export function WaslMark({ size = 36, hopKey }: { size?: number; hopKey?: string }) {
  return (
    <svg viewBox="0 0 461 461" width={size} height={size} aria-hidden="true" className="w-mark shrink-0">
      <path fill="#10B981" d={MARK_TILE} />
      <path fill="#FFFFFF" d={MARK_W} />
      <circle key={hopKey} className="w-mark-dot" fill="#EC9A29" cx={MARK_DOT.cx} cy={MARK_DOT.cy} r={MARK_DOT.r} />
    </svg>
  );
}

/** Header logo: animated mark + the official "وصل Wasl" wordmark. */
export function Logo({ hopKey }: { hopKey?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <WaslMark size={40} hopKey={hopKey} />
      <img src="/brand/wasl-wordmark.svg" alt="Wasl, وصل" className="h-10 w-auto" />
    </span>
  );
}

export type SubBrand = "go" | "box" | "stay" | "market" | "win" | "wallet";

const SUB_BRAND_NAME: Record<SubBrand, string> = {
  go: "Wasl Go",
  box: "Wasl Box",
  stay: "Wasl Stay",
  market: "Wasl Market",
  win: "Wasl Win",
  wallet: "Wasl Wallet",
};

/** Service logo (Wasl Go, Wasl Box…) shown above each page title. */
export function SubBrandLogo({ brand, className = "h-7" }: { brand: SubBrand; className?: string }) {
  return <img src={`/brand/wasl-${brand}.svg`} alt={SUB_BRAND_NAME[brand]} className={`${className} w-auto`} />;
}

/** Official Wasl Coin PNG icon. */
export function WaslCoinIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <img
      src="/brand/wasl-coin.png"
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={`inline-block shrink-0 object-contain ${className}`}
    />
  );
}
