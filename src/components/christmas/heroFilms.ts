/**
 * The hero deck. Film 1 is the card at the front on load; one scroll
 * gesture brings the next film to the front, and the front card drops away.
 *
 * TO SWAP A FILM: drop the new file in public/videos/ and change that row's
 * `src` and `poster`. Nothing else in the hero needs touching: the stack, the
 * stepping and the labels all read this array.
 *
 * Her call: "Made to be given." (tabletop-collection) and "From our hands."
 * (founder-cloud) are out, and five short films will take their place. The two
 * files stay in public/videos so nothing is lost; they are simply not listed
 * here. The deck reads this list at any length, so the replacement is a data
 * change: one row per film, with its src and its poster.
 *
 * The labels are placeholders. The reference she sent carries one word per card
 * ("Grow.", "Engage.", "Succeed.") and she has not named hers yet, so these are
 * written to be replaced.
 */
export type HeroFilm = {
  id: string;
  label: string;
  /** her Egyptian Arabic wording, word for word; never retranslate it here */
  labelAr: string;
  src: string;
  poster: string;
  /**
   * Some of her exports carry their own black padding: the picture inside the
   * file is shorter than the file itself. This is how much of the file's height
   * that padding takes on each side (0.0611 = 22 of 360 rows), so the card can
   * cut it off instead of painting it black.
   */
  trim?: number;
};

/** The film's label in the site's current language. */
export function filmLabel(film: HeroFilm, lang: "en" | "ar"): string {
  return lang === "ar" ? film.labelAr : film.label;
}

export const HERO_FILMS: HeroFilm[] = [
  { id: "car-charm", label: "Keep it close.", labelAr: "خليه معاك", src: "/videos/car-charm.mp4", poster: "/videos/car-charm.jpg" },
  { id: "tote-bag", label: "Carry it everywhere.", labelAr: "معاك في كل حتة", src: "/videos/tote-bag.mp4", poster: "/videos/tote-bag.jpg" },
  { id: "totti-pillow", label: "Soft on the shelf.", labelAr: "دافي على الرف", src: "/videos/totti-pillow.mp4", poster: "/videos/totti-pillow.jpg" },
  { id: "cookie-decorating", label: "Made together.", labelAr: "اتعملوا مع بعض", src: "/videos/cookie-decorating.mp4", poster: "/videos/cookie-decorating.jpg" },
  { id: "santa-earrings", label: "Worn all season.", labelAr: "للبس طول السيزون", src: "/videos/santa-earrings.mp4", poster: "/videos/santa-earrings.jpg" },
  { id: "reindeer-ornament", label: "Hung with care.", labelAr: "متعلق بحب", src: "/videos/reindeer-ornament.mp4", poster: "/videos/reindeer-ornament.jpg" },
  { id: "gift-earrings", label: "A little sparkle.", labelAr: "لمعة صغيرة", src: "/videos/gift-earrings.mp4", poster: "/videos/gift-earrings.jpg" },
  { id: "stocking-ornament", label: "Ready to hang.", labelAr: "جاهز يتعلق", src: "/videos/stocking-ornament.mp4", poster: "/videos/stocking-ornament.jpg" },
  { id: "croissant-keychain", label: "For the sweet tooth.", labelAr: "للي بيحب الحلو", src: "/videos/croissant-keychain.mp4", poster: "/videos/croissant-keychain.jpg" },
  { id: "cocoa-table", label: "Poured by hand.", labelAr: "بدفا الإيد", src: "/videos/cocoa-table.mp4", poster: "/videos/cocoa-table.jpg" },
  { id: "bow-mug", label: "Tied with a bow.", labelAr: "بفيونكة حب", src: "/videos/bow-mug.mp4", poster: "/videos/bow-mug.jpg" },
  { id: "gingerbread-mug", label: "Unwrapped by hand.", labelAr: "لصاحب واحشني", src: "/videos/gingerbread-mug.mp4", poster: "/videos/gingerbread-mug.jpg", trim: 0.0611 },
  { id: "santa-mug", label: "Sipped all season.", labelAr: "هتحتاجه ف جو باريس", src: "/videos/santa-mug.mp4", poster: "/videos/santa-mug.jpg" },
  /* her blanket film: the shot she sent with a still of the same knit held on
     the end of it. The label is empty until she sends the wording; the card
     shows the film with no words until then. */
  { id: "blanket", label: "", labelAr: "", src: "/videos/blanket.mp4", poster: "/videos/blanket.jpg" },
];

/**
 * How many films the hero shows on one visit. She wants three out of the whole
 * list, a different three each time somebody opens the site.
 */
export const HERO_FILM_COUNT = 3;

/**
 * The three films for this visit.
 *
 * Called from the browser only, never during the server render: the pick has to
 * be made where Math.random lives, and if the server picked too the HTML it
 * sends and the browser's first render would disagree. The result is held in
 * module memory, so the same three survive a re-render, a remount or a trip to
 * another page and back inside one page load; a refresh or a new tab picks
 * again. Nothing is stored in the browser, so there is no cache to go stale.
 */
let visitPick: HeroFilm[] | null = null;

export function pickHeroFilms(count: number = HERO_FILM_COUNT): HeroFilm[] {
  const size = Math.min(count, HERO_FILMS.length);
  if (visitPick && visitPick.length === size) return visitPick;
  const pool = [...HERO_FILMS];
  // Fisher-Yates over the whole list, so the three and the order they sit in
  // the stack are both random: no repeats, and a different film leads each visit.
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = swap;
  }
  visitPick = pool.slice(0, size);
  return visitPick;
}
