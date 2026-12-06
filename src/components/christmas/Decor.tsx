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
