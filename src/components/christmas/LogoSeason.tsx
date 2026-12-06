import type { ReactNode } from "react";
import { useSeason } from "@/lib/season";
import { SnowCap, Star } from "./Decor";

/**
 * Seasonal dressing *around* the wordmark. The logo image itself is untouched:
 * no filter, no distortion, same proportions. Outside the window this renders
 * the plain logo exactly as before.
 */
export function LogoSeason({ children, className = "" }: { children: ReactNode; className?: string }) {
  const { active } = useSeason();
  if (!active) return <>{children}</>;

  return (
    <span className={`xmas-logo ${className}`}>
      {children}
      <SnowCap className="xmas-logo__snow" />
      <Star className="xmas-logo__star" />
    </span>
  );
}
