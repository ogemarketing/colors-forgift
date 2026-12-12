import { FilmStack } from "@/components/christmas/FilmStack";

/**
 * The hero. FilmStack owns the tall scroll track, the pinned stage inside it and
 * the films themselves, because the scroll through that track is what drives
 * them.
 *
 * There is deliberately no season switch here: the same hero renders on the
 * first paint, outside the Christmas window, and if the season flag never
 * loads.
 */
export function HeroFloat() {
  return <FilmStack />;
}
