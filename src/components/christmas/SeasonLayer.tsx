import { useEffect, useLayoutEffect } from "react";
import { useSeason } from "@/lib/season";
import { Snowfall } from "./Snowfall";

/**
 * The site-wide part of the season: the snowfall and one thin forest-green strip
 * along the top edge. Mounted once at the root, renders nothing outside the
 * window. It sets the `season` class on <html> so the seasonal button and accent
 * rules in styles.css only ever apply while the season is on.
 */
/** the class has to be on <html> before the first paint, not after it */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function SeasonLayer() {
  const { active } = useSeason();

  useBeforePaint(() => {
    const el = document.documentElement;
    el.classList.toggle("season", active);
    return () => el.classList.remove("season");
  }, [active]);

  if (!active) return null;

  return (
    <>
      <Snowfall />
      <div className="xmas-strip" aria-hidden="true" />
    </>
  );
}
