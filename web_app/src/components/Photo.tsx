import { useState, type ReactNode } from "react";

/** A picture that falls back to `fallback` (or a plain sand block) when the file is missing. */
export function Photo({
  src,
  alt = "",
  className = "",
  fallback,
}: {
  src?: string;
  alt?: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <>{fallback ?? <div className={`bg-sand ${className}`} />}</>;
  return <img src={src} alt={alt} loading="lazy" draggable={false} onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}
