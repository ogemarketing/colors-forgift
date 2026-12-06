import { useEffect } from "react";
import { useSeason } from "@/lib/season";
import { Snowfall } from "./Snowfall";

/**
 * The site-wide part of the season: snowfall, a ribbon band along the top and a
 * thin gold frame. Mounted once at the root, renders nothing outside the window.
 * It sets the `season` class on <html> so the seasonal type and button rules in
 * styles.css only ever apply while the season is on.
 */
export function SeasonLayer() {
  const { active } = useSeason();

  useEffect(() => {
    const el = document.documentElement;
    el.classList.toggle("season", active);
    return () => el.classList.remove("season");
  }, [active]);

  if (!active) return null;

  return (
    <>
      <Snowfall />
      <div className="xmas-ribbon" aria-hidden="true" />
      <div className="xmas-frame" aria-hidden="true" />
    </>
  );
}
