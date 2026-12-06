import type { ImgHTMLAttributes } from "react";
import { site } from "@/data/site";
import { useSeasonLogo } from "@/lib/season";

/**
 * The Colors wordmark: the seasonal artwork inside the season window, the
 * original outside it.
 *
 * If the seasonal image ever fails to load, this falls back to the original
 * artwork rather than leaving a broken-image icon in the header and the hero.
 */
export function SeasonWordmark(props: Omit<ImgHTMLAttributes<HTMLImageElement>, "src">) {
  const logo = useSeasonLogo();

  return (
    <img
      {...props}
      src={logo}
      onError={(event) => {
        const img = event.currentTarget;
        if (img.dataset["fallback"] === "1") return;
        img.dataset["fallback"] = "1";
        img.src = site.logoUrl;
      }}
    />
  );
}
