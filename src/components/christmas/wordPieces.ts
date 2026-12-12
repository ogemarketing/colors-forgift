export type WordPiece = { name: string; src: string; left: number; top: number; width: number; height: number };

/** slices of brand/xmas-word.webp, positioned so they reassemble the exact artwork */
export const WORD_PIECES: WordPiece[] = [
  { name: "c", src: "/brand/wm/c.png", left: 1.8692, top: 22.8175, width: 18.4367, height: 53.3730 },
  { name: "o1", src: "/brand/wm/o1.png", left: 19.2014, top: 44.0476, width: 16.3127, height: 36.5079 },
  { name: "l", src: "/brand/wm/l.png", left: 34.3246, top: 28.3730, width: 13.3390, height: 62.5000 },
  { name: "o2", src: "/brand/wm/o2.png", left: 47.3237, top: 43.8492, width: 15.3781, height: 34.5238 },
  { name: "r", src: "/brand/wm/r.png", left: 61.7672, top: 35.5159, width: 14.4435, height: 38.0952 },
  { name: "s", src: "/brand/wm/s.png", left: 75.2761, top: 34.5238, width: 17.6720, height: 44.8413 },
  { name: "butterfly", src: "/brand/wm/butterfly.png", left: 73.4070, top: 4.5635, width: 24.6389, height: 33.3333 },
  { name: "tagline", src: "/brand/wm/tagline.png", left: 50.5523, top: 78.7698, width: 26.5930, height: 16.6667 },
];
/** the same slices of the plain orange logo (brand/colors-wordmark-orange.png),
 *  cut with the same boxes so the letter-by-letter reveal runs identically */
export const WORD_PIECES_ORANGE: WordPiece[] = WORD_PIECES.map((p) => ({
  ...p,
  src: p.src.replace("/brand/wm/", "/brand/wm-orange/"),
}));

export const WORD_ASPECT = 1177 / 504;
