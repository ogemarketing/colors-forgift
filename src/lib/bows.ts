import { useMemo } from "react";
import { asset } from "@/lib/asset";
import type { Product } from "@/data/products";
import { useCatalog } from "@/lib/store";
import { useSeason, type SeasonConfig } from "@/lib/season";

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
 * The card bow: her tied bow sitting on a straight velvet ribbon, drawn inside
 * the artwork with the ribbon underneath the bow. The ribbon belongs to the card
 * alone: its two ends stop at the card photo's own edges and it goes no further.
 */
export const BOW_CARD = asset("/brand/bow-card.webp");

function addedTime(p: Product): number | null {
  const t = p.addedAt ? Date.parse(p.addedAt) : NaN;
  return Number.isFinite(t) ? t : null;
}

/**
 * The real start and end of the season window around this moment. The season
 * itself is decided on month and day alone, but "was this piece added during the
 * season" needs a year: a piece from two Decembers ago must not count, and a
 * piece added last week must.
 */
export function seasonWindow(cfg: SeasonConfig, now: Date): { start: Date; end: Date } {
  const y = now.getFullYear();
  const start = new Date(y, cfg.startMonth - 1, cfg.startDay, 0, 0, 0, 0);
  const end = new Date(y, cfg.endMonth - 1, cfg.endDay, 23, 59, 59, 999);
  const wraps = cfg.startMonth * 100 + cfg.startDay > cfg.endMonth * 100 + cfg.endDay;
  if (!wraps) return { start, end };
  /* the window runs over New Year: in early January it began last year, and
     from the start month onwards it will end next year */
  if (now.getTime() <= end.getTime()) {
    return { start: new Date(y - 1, cfg.startMonth - 1, cfg.startDay, 0, 0, 0, 0), end };
  }
  return { start, end: new Date(y + 1, cfg.endMonth - 1, cfg.endDay, 23, 59, 59, 999) };
}

/**
 * Which products carry the bow: the Christmas pieces, and nothing else.
 *
 * Two ways a piece counts as one, so she never has to tag the same thing twice:
 * - she marks it herself in the dashboard (`xmas: true`), and it wears the bow
 *   for the whole season;
 * - or she put it up during the season, so its own timestamp puts it in
 *   (`addedAt` falls inside the window), and any piece she adds for Christmas
 *   picks the bow up on its own.
 *
 * `xmas: false` is her explicit "not this one": the bow stays off even for a
 * piece added in the season. Everything else is untouched, so the shop reads as
 * it did before the season.
 */
export function bowProductIds(products: Product[], cfg: SeasonConfig, now = new Date()): Set<string> {
  const { start, end } = seasonWindow(cfg, now);
  const ids = new Set<string>();
  for (const p of products) {
    if (p.xmas === true) {
      ids.add(p.id);
      continue;
    }
    if (p.xmas === false) continue;
    const t = addedTime(p);
    if (t !== null && t >= start.getTime() && t <= end.getTime()) ids.add(p.id);
  }
  return ids;
}

export function useBowIds(): Set<string> {
  const { active, config } = useSeason();
  const products = useCatalog();
  return useMemo(
    () => (active ? bowProductIds(products, config) : new Set<string>()),
    [active, config, products],
  );
}
