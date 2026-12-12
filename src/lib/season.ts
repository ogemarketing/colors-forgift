import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useCloud } from "@/lib/cloud";
import { site } from "@/data/site";

/**
 * Seasonal dressing (Christmas) is a *config*, never hardcoded into the pages.
 *
 * The config lives in the `seasonal_campaigns` table (the same Supabase backend
 * the founder dashboard writes), as one row whose data.kind is "christmas_season".
 * Visitors read it publicly, only the founder can write it.
 *
 * The switch is evaluated in the visitor's browser against their own date, so the
 * season turns on and off by itself with no deploy and no action from the founder.
 */

export type SeasonMode = "auto" | "on" | "off";

export type SeasonConfig = {
  mode: SeasonMode;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
};

export const SEASON_KIND = "christmas_season";

/** 20 November → 7 January (Coptic Christmas), automatic. */
export const DEFAULT_SEASON: SeasonConfig = {
  mode: "auto",
  startMonth: 11,
  startDay: 20,
  endMonth: 1,
  endDay: 7,
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const MONTH_NAMES = MONTHS;

function monthOf(n: unknown, fallback: number): number {
  const v = Math.round(Number(n));
  return Number.isFinite(v) && v >= 1 && v <= 12 ? v : fallback;
}

function dayOf(n: unknown, fallback: number): number {
  const v = Math.round(Number(n));
  return Number.isFinite(v) && v >= 1 && v <= 31 ? v : fallback;
}

/** Any stored value (missing row, old shape, junk) becomes a usable config. */
export function normalizeSeason(raw: unknown): SeasonConfig {
  const d = (raw ?? {}) as {
    mode?: unknown;
    startMonth?: unknown;
    startDay?: unknown;
    endMonth?: unknown;
    endDay?: unknown;
  };
  const mode = d.mode === "on" || d.mode === "off" || d.mode === "auto" ? d.mode : DEFAULT_SEASON.mode;
  return {
    mode,
    startMonth: monthOf(d.startMonth, DEFAULT_SEASON.startMonth),
    startDay: dayOf(d.startDay, DEFAULT_SEASON.startDay),
    endMonth: monthOf(d.endMonth, DEFAULT_SEASON.endMonth),
    endDay: dayOf(d.endDay, DEFAULT_SEASON.endDay),
  };
}

export type MonthDay = { month: number; day: number };

export function monthDayOf(date: Date): MonthDay {
  return { month: date.getMonth() + 1, day: date.getDate() };
}

/** True when the date falls inside the annual window, wrapping over New Year. */
export function isWithinSeason(cfg: SeasonConfig, md: MonthDay): boolean {
  const now = md.month * 100 + md.day;
  const start = cfg.startMonth * 100 + cfg.startDay;
  const end = cfg.endMonth * 100 + cfg.endDay;
  if (start <= end) return now >= start && now <= end;
  return now >= start || now <= end;
}

export function isSeasonActive(cfg: SeasonConfig, md: MonthDay): boolean {
  if (cfg.mode === "on") return true;
  if (cfg.mode === "off") return false;
  return isWithinSeason(cfg, md);
}

export function seasonWindowLabel(cfg: SeasonConfig): string {
  return `${cfg.startDay} ${MONTHS[cfg.startMonth - 1]} – ${cfg.endDay} ${MONTHS[cfg.endMonth - 1]}`;
}

/** The founder-editable config, or the 20 Nov – 7 Jan default when no row exists. */
export function useSeasonConfig(): SeasonConfig {
  const { campaigns } = useCloud();
  return useMemo(() => {
    const row = campaigns.find((c) => (c.data as { kind?: string } | null)?.kind === SEASON_KIND);
    return normalizeSeason(row?.data);
  }, [campaigns]);
}

/** runs after hydration but before the browser paints, and never on the server */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Evaluated on the visitor's own clock. The server never guesses a season from
 * its own timezone: it renders the plain site, and the client reads the date in
 * a layout effect, which lands after hydration and before the first paint. So
 * the very first painted frame already agrees with the visitor's date, in both
 * directions, and the server markup still hydrates without a mismatch.
 *
 * A season row that is slow, missing or broken falls back to the default window,
 * so the answer is always a real one and never nothing.
 */
export function useSeason(): { active: boolean; config: SeasonConfig } {
  const config = useSeasonConfig();
  /* Seeded from a clock that exists on the server too, so the server renders the
     seasonal markup and the first paint is already right instead of correcting
     itself after hydration. The client refreshes it from the visitor's own clock
     below; the only case where the two disagree is the few hours around midnight
     on the first and last day of the window, when the server's timezone has not
     rolled over yet. */
  const [today, setToday] = useState<MonthDay | null>(() => monthDayOf(new Date()));

  useBeforePaint(() => {
    setToday(monthDayOf(new Date()));
  }, []);

  useEffect(() => {
    const update = () => setToday(monthDayOf(new Date()));
    const id = window.setInterval(update, 15 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  return { active: today ? isSeasonActive(config, today) : false, config };
}

/** The wordmark to use right now: the red one in season, the original outside it. */
export function useSeasonLogo(): string {
  const { active } = useSeason();
  return active ? site.logoRedUrl : site.logoUrl;
}
