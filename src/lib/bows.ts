import { useMemo } from "react";
import { asset } from "@/lib/asset";
import type { Product } from "@/data/products";
import { useCatalog } from "@/lib/store";
import { isWithinSeason, monthDayOf, useSeason } from "@/lib/season";

/**
 * The velvet bow that marks a gift-wrapped piece.
 *
 * She cut the unwrap to two states: the tied bow, then the loosened one. The tap
 * plays those two and stops there, and the product reads clearly from that point.
 */
export const BOW_TIED = asset("/brand/bow-tied.webp");
export const BOW_LOOSENED = asset("/brand/bow-loosened.webp");
export const BOW_STATES = [BOW_TIED, BOW_LOOSENED];

/**
 * The card bow: her tied bow sitting on a straight velvet ribbon that runs the
 * full width of the photo. The ribbon carries on past the card in CSS (see
 * .xmas-ribbon-band) with the same slice of velvet, so both tails run out to the
 * edge of the Products section with no seam.
 */
export const BOW_CARD = asset("/brand/bow-card.webp");
export const BOW_RIBBON = asset("/brand/bow-ribbon.webp");

/** The ten most recently added pieces carry the bow. */
export const BOW_RECENT_COUNT = 10;

function addedTime(p: Product): number | null {
  const t = p.addedAt ? Date.parse(p.addedAt) : NaN;
  return Number.isFinite(t) ? t : null;
}

/**
 * Which products carry the bow: the ten most recently added, plus anything added
 * later in the season, so a piece she adds for Christmas picks up the bow on its
 * own. Both halves read the product's own timestamp, the same one the catalogue
 * and the dashboard list carry, so nothing here is hand-picked.
 */
export function bowProductIds(products: Product[], inSeason: (d: Date) => boolean): Set<string> {
  const ranked = products.slice().sort((a, b) => {
    const ta = addedTime(a);
    const tb = addedTime(b);
    if (ta === null && tb === null) return 0;
    if (ta === null) return 1;
    if (tb === null) return -1;
    return tb - ta;
  });

  const ids = new Set<string>();
  for (const p of ranked.slice(0, BOW_RECENT_COUNT)) ids.add(p.id);

  for (const p of products) {
    const t = addedTime(p);
    if (t !== null && inSeason(new Date(t))) ids.add(p.id);
  }
  return ids;
}

export function useBowIds(): Set<string> {
  const { active, config } = useSeason();
  const products = useCatalog();
  return useMemo(
    () =>
      active
        ? bowProductIds(products, (d) => isWithinSeason(config, monthDayOf(d)))
        : new Set<string>(),
    [active, config, products],
  );
}
