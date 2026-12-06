import type { CSSProperties } from "react";
import { asset } from "@/lib/asset";

/**
 * Her Christmas pattern, used as the ground of the second home section and the
 * footer while the season is on.
 *
 * The artwork is a 736x981 crop, so it is mirrored into a seamless tile
 * (`public/brand/xmas-pattern.webp`, 1040x1386 for 2x screens). The scrim on
 * top keeps the type readable without hiding the line art.
 */
export const PATTERN_GROUND = "#620d08";

export function seasonPatternStyle(): CSSProperties {
  return {
    backgroundColor: PATTERN_GROUND,
    backgroundImage: `linear-gradient(${PATTERN_GROUND}6b, ${PATTERN_GROUND}6b), url(${asset("/brand/xmas-pattern.webp")})`,
    backgroundSize: "auto, 640px auto",
    backgroundRepeat: "repeat",
  };
}
