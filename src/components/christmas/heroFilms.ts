/**
 * The hero deck, in order. Film 1 is the card at the front on load; one scroll
 * gesture brings the next film to the front, and the front card drops away.
 *
 * TO SWAP A FILM: drop the new file in public/videos/ and change that row's
 * `src` and `poster`. Nothing else in the hero needs touching: the stack, the
 * stepping and the labels all read this array.
 *
 * The labels are placeholders. The reference she sent carries one word per card
 * ("Grow.", "Engage.", "Succeed.") and she has not named hers yet, so these are
 * written to be replaced.
 */
export type HeroFilm = {
  id: string;
  label: string;
  src: string;
  poster: string;
};

export const HERO_FILMS: HeroFilm[] = [
  { id: "car-charm", label: "Keep it close.", src: "/videos/car-charm.mp4", poster: "/videos/car-charm.jpg" },
  { id: "tote-bag", label: "Carry it everywhere.", src: "/videos/tote-bag.mp4", poster: "/videos/tote-bag.jpg" },
  { id: "tabletop", label: "Made to be given.", src: "/videos/tabletop-collection.mp4", poster: "/videos/tabletop-collection.jpg" },
  { id: "totti-pillow", label: "Soft on the shelf.", src: "/videos/totti-pillow.mp4", poster: "/videos/totti-pillow.jpg" },
  { id: "founder-cloud", label: "From our hands.", src: "/videos/founder-cloud.mp4", poster: "/videos/founder-cloud.jpg" },
];
