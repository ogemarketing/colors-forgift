/**
 * The two Christmas marks that survive on their own: the velvet bow and the
 * snow that settles on the wordmark's baseline. Both are inline SVG and read
 * their colours from the season tokens in styles.css.
 */

type Props = { className?: string };

const GOLD = "#B08D57";
const GOLD_LIGHT = "#D8B87E";
const WINE = "#7A1E28";
const OXBLOOD = "#4A0E14";

/** Gold Christmas star, five points, with a warm sheen. */
export function Star({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="xmas-star" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#FFF3C4" />
          <stop offset="0.45" stopColor="#F0C052" />
          <stop offset="1" stopColor="#C68F1C" />
        </linearGradient>
      </defs>
      <path
        d="M50 4l13.6 29.9 32.4 3.4-24.3 21.8 6.8 32-28.5-16.5-28.5 16.5 6.8-32L4 37.3l32.4-3.4z"
        fill="url(#xmas-star)"
        stroke="#A5761D"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M50 13l9.4 20.7 22.4 2.3" stroke="#FFFDF0" strokeWidth="1.8" fill="none" opacity="0.7" strokeLinecap="round" />
    </svg>
  );
}

/** Snow that has settled along the baseline of the wordmark. */
export function SnowCap({ className }: Props) {
  const drifts = [
    { x: 10, r: 5.4, y: 10 },
    { x: 26, r: 7.2, y: 8.5 },
    { x: 44, r: 5.6, y: 10.5 },
    { x: 62, r: 7.8, y: 8 },
    { x: 82, r: 6.2, y: 10 },
    { x: 100, r: 7.4, y: 8.6 },
    { x: 120, r: 5.4, y: 10.4 },
    { x: 138, r: 7.6, y: 8.2 },
    { x: 158, r: 5.8, y: 10.2 },
    { x: 176, r: 7, y: 8.8 },
    { x: 192, r: 4.6, y: 10.6 },
  ];
  return (
    <svg className={className} viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
      {drifts.map((d, i) => (
        <ellipse key={i} cx={d.x} cy={d.y} rx={d.r * 1.35} ry={d.r * 0.8} fill="#FFFFFF" opacity="0.95" />
      ))}
      <path
        d="M4 13c14 2 30-2 44 0s30 2 44 0 30-2 44 0 28 1 60 0"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        opacity="0.9"
      />
    </svg>
  );
}
