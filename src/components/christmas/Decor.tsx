/**
 * Reusable Christmas decorations. Every shape is an inline SVG that reads its
 * colours from the season tokens in styles.css, so the whole layer can be
 * restyled in one place and renders nothing at all outside the season window.
 */

type Props = { className?: string };

const GOLD = "#B08D57";
const GOLD_LIGHT = "#D8B87E";
const WINE = "#7A1E28";
const OXBLOOD = "#4A0E14";
const FOREST = "#1F3A2E";

/** One feathery pine branch. Used on its own and inside the garland pattern. */
function Branch({ x, y, rot = 0, scale = 1, needles = 8 }: { x: number; y: number; rot?: number; scale?: number; needles?: number }) {
  const rows = Array.from({ length: needles }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d="M0 0C10 -3 22 -4 34 -1" stroke={FOREST} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {rows.map((i) => {
        const px = 2.5 + i * 4;
        const len = 10 - i * 0.55;
        return (
          <g key={i} stroke={FOREST} strokeWidth="1.3" strokeLinecap="round">
            <path d={`M${px} 0l-6 ${-len}`} />
            <path d={`M${px} 0l-6 ${len}`} />
          </g>
        );
      })}
    </g>
  );
}

function Berry({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={WINE} />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.32} fill="#C0505C" opacity="0.85" />
    </g>
  );
}

/** A small pine + berry cluster, for corners and garland ends. */
export function PineSprig({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 120 90" aria-hidden="true">
      <Branch x={14} y={62} rot={-12} scale={1.15} needles={9} />
      <Branch x={26} y={40} rot={-32} scale={0.95} needles={8} />
      <Branch x={44} y={66} rot={6} scale={0.8} needles={7} />
      <Berry x={20} y={58} />
      <Berry x={30} y={70} r={2.2} />
      <Berry x={40} y={34} r={2.1} />
    </svg>
  );
}

/**
 * Garland strip: a pine bough along a gold thread, dense enough to read as pine
 * rather than as separate sprigs, with berries and a little snow on it.
 */
export function Garland({ className }: Props) {
  const N = 30;
  const items = Array.from({ length: N }, (_, i) => i);
  const yAt = (i: number) => 24 + Math.sin(i * 0.62) * 5;
  return (
    <svg className={className} viewBox="0 0 1200 64" preserveAspectRatio="none" aria-hidden="true">
      {/* soft mass under the needles so the bough reads as one garland */}
      <path
        d="M0 26C120 16 240 34 360 26 480 18 600 36 720 27 840 18 960 34 1080 25c40-3 80-3 120 0v14c-40-3-80-3-120 0-120 9-240-7-360 2-120 9-240-7-360 2C240 50 120 34 0 40z"
        fill={FOREST}
        opacity="0.55"
      />
      <path
        d="M0 26C120 16 240 34 360 26 480 18 600 36 720 27 840 18 960 34 1080 25c40-3 80-3 120 0"
        stroke={FOREST}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {items.map((i) => {
        const x = 8 + i * 40;
        const y = yAt(i);
        const up = i % 2 === 0;
        return (
          <g key={i}>
            <Branch x={x} y={y} rot={up ? -16 : 14} scale={up ? 1.5 : 1.25} needles={11} />
            <Branch x={x + 14} y={y + 7} rot={up ? 20 : -22} scale={up ? 1.1 : 1.3} needles={9} />
          </g>
        );
      })}
      {items
        .filter((i) => i % 3 === 0)
        .map((i) => (
          <g key={`b${i}`}>
            <Berry x={18 + i * 40} y={yAt(i) + 6} r={3.4} />
            <Berry x={27 + i * 40} y={yAt(i) + 12} r={2.6} />
          </g>
        ))}
      {items
        .filter((i) => i % 4 === 1)
        .map((i) => (
          <circle key={`s${i}`} cx={22 + i * 40} cy={yAt(i) + 2} r={1.7} fill="#FFFFFF" opacity="0.8" />
        ))}
      <path d="M0 14h1200" stroke={GOLD} strokeWidth="0.8" opacity="0.45" />
    </svg>
  );
}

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

/** Poinsettia: two rings of wine petals with a gold centre. */
export function Poinsettia({ className }: Props) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  const inner = Array.from({ length: 5 }, (_, i) => i * 72 + 22);
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="xmas-petal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9C2B36" />
          <stop offset="1" stopColor={OXBLOOD} />
        </linearGradient>
      </defs>
      <g fill="url(#xmas-petal)" stroke={OXBLOOD} strokeWidth="0.7">
        {petals.map((r) => (
          <ellipse key={r} cx="50" cy="30" rx="9" ry="21" transform={`rotate(${r} 50 50)`} />
        ))}
        {inner.map((r) => (
          <ellipse key={`i${r}`} cx="50" cy="38" rx="6" ry="14" transform={`rotate(${r} 50 50)`} opacity="0.9" />
        ))}
      </g>
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <circle key={`d${r}`} cx="50" cy="46" r="1.7" fill={GOLD_LIGHT} transform={`rotate(${r} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="3" fill={GOLD} />
    </svg>
  );
}

/** Holly sprig with three leaves and berries. */
export function Holly({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 80 60" aria-hidden="true">
      <g fill={FOREST} stroke={FOREST} strokeWidth="0.8">
        <path d="M40 54c-14-2-24-10-26-20 8 1 14 5 18 10-4-9-3-18 2-24 5 6 8 14 7 23 4-6 10-10 18-11-2 11-10 19-19 22z" />
      </g>
      <Berry x={30} y={40} r={3} />
      <Berry x={40} y={44} r={3.2} />
      <Berry x={50} y={39} r={2.8} />
    </svg>
  );
}

/** Thin gold hairline with a diamond, the rule used under seasonal headings. */
export function GoldRule({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 5h86" stroke={GOLD} strokeWidth="1" />
      <path d="M114 5h86" stroke={GOLD} strokeWidth="1" />
      <path d="M100 1l4 4-4 4-4-4z" fill={GOLD} />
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
      <path d="M4 13c14 2 30-2 44 0s30 2 44 0 30-2 44 0 28 1 60 0" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}
