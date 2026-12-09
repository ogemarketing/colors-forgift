import { useMemo } from "react";
import { asset } from "@/lib/asset";
import type { Product } from "@/data/products";
import { useCatalog } from "@/lib/store";
import { useSeason } from "@/lib/season";

/**
 * The velvet bow that marks a gift-wrapped piece.
 *
 * Frames 1-5 are the stages of one bow coming untied, cut from the sheet she
 * sent, so the quick view can play the bow opening before the product grows to
 * fill the panel.
 */
export const BOW_FRAMES = [1, 2, 3, 4, 5].map((n) => asset(`/brand/bow-${n}.webp`));

/**
 * The same bow with its two tails cut to full thickness at the sides, so a flat
 * ribbon can carry them on out to both edges of the photo and read as one piece.
 */
export const BOW_CARD = asset("/brand/bow-card.webp");

/** Seven pieces carry the bow: the five newest plus two we choose. */
const BOW_COUNT = 7;

/**
 * The two we choose, in the order we would pick them. A pick already inside the
 * five newest is skipped so the count stays at seven.
 */
const EXTRA_BOW_IDS = ["pr19", "pr16", "pr9", "pr8", "pr10"];

function addedTime(p: Product): number | null {
  const t = p.addedAt ? Date.parse(p.addedAt) : NaN;
  return Number.isFinite(t) ? t : null;
}

/**
 * Which products carry the bow: the five most recently added, two more of our
 * choosing, and anything added during December, so a piece she adds for the
 * season picks up the bow on its own. The catalogue records `updated_at` rather
 * than a created date, so that is the timestamp we read.
 */
export function bowProductIds(products: Product[]): Set<string> {
  const dated = products
    .filter((p) => addedTime(p) !== null)
    .sort((a, b) => (addedTime(b) as number) - (addedTime(a) as number));
  // catalogue order is the order pieces were added, so its tail is the newest
  const undated = products
    .filter((p) => addedTime(p) === null)
    .slice()
    .reverse();
  const newest = [...dated, ...undated];

  const ids = new Set<string>();
  for (const p of newest.slice(0, BOW_COUNT - 2)) ids.add(p.id);

  for (const p of products) {
    const t = addedTime(p);
    if (t !== null && new Date(t).getMonth() === 11) ids.add(p.id);
  }

  let extras = 0;
  for (const id of EXTRA_BOW_IDS) {
    if (extras >= 2) break;
    if (ids.has(id)) continue;
    if (!products.some((p) => p.id === id)) continue;
    ids.add(id);
    extras += 1;
  }
  return ids;
}

export function useBowIds(): Set<string> {
  const { active } = useSeason();
  const products = useCatalog();
  return useMemo(
    () => (active ? bowProductIds(products) : new Set<string>()),
    [active, products],
  );
}
