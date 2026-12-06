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

/** Velvet bow: two loops, a knot and two notched tails. */
export function Bow({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 84" aria-hidden="true">
      <defs>
        <linearGradient id="xmas-bow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8C2530" />
          <stop offset="0.55" stopColor={WINE} />
          <stop offset="1" stopColor={OXBLOOD} />
        </linearGradient>
      </defs>
      <g fill="url(#xmas-bow)" stroke={OXBLOOD} strokeWidth="1.2" strokeLinejoin="round">
        <path d="M58 34C42 18 22 14 14 24c-8 11 4 24 20 26 9 1 18-4 24-10z" />
        <path d="M62 34c16-16 36-20 44-10 8 11-4 24-20 26-9 1-18-4-24-10z" />
        <path d="M56 38c-6 10-14 24-16 36l10 2c4-12 8-22 12-30z" />
        <path d="M64 38c6 10 14 24 16 36l-10 2c-4-12-8-22-12-30z" />
      </g>
      <ellipse cx="60" cy="36" rx="10" ry="8" fill={OXBLOOD} />
      <path d="M52 34c4-3 12-3 16 0" stroke={GOLD_LIGHT} strokeWidth="1" fill="none" opacity="0.7" />
    </svg>
  );
}

/** Bauble on a gold thread. */
export function Ornament({ className, tone = "wine" }: Props & { tone?: "wine" | "gold" }) {
  const id = tone === "gold" ? "xmas-ball-gold" : "xmas-ball-wine";
  const a = tone === "gold" ? GOLD_LIGHT : "#8C2530";
  const b = tone === "gold" ? GOLD : OXBLOOD;
  return (
    <svg className={className} viewBox="0 0 60 160" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor={a} />
          <stop offset="0.6" stopColor={b} />
          <stop offset="1" stopColor={OXBLOOD} />
        </radialGradient>
      </defs>
      <path d="M30 0v52" stroke={GOLD} strokeWidth="1.2" />
      <rect x="25" y="52" width="10" height="7" rx="2" fill={GOLD} />
      <circle cx="30" cy="88" r="24" fill={`url(#${id})`} />
      <ellipse cx="22" cy="78" rx="6" ry="4" fill="#FFFFFF" opacity="0.35" transform="rotate(-25 22 78)" />
      <path d="M6 88a24 24 0 0 0 48 0" stroke={GOLD_LIGHT} strokeWidth="0.8" fill="none" opacity="0.5" />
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
