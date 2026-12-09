import { asset } from "@/lib/asset";
/**
 * The Christmas hero word: "colors" in two lines, cut from the poster she sent,
 * with frost on the letters, a string of lights across it and the deer and
 * sleigh below. Season only; the plain wordmark shows outside the window.
 */

/** Points along the sagging wire, so each bulb sits exactly on the cable. */
function bulbs(count: number, p0: [number, number], p1: [number, number], p2: [number, number]) {
  const out: { x: number; y: number; t: number }[] = [];
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    out.push({ x, y, t });
  }
  return out;
}

const LIGHT_COLOURS = ["#df4432", "#f0a92b", "#0f6420", "#f6e7c8", "#df4432", "#f0a92b", "#0f6420", "#f6e7c8"];

function Lights() {
  const wire: [number, number][] = [
    [0, 16],
    [150, 74],
    [300, 16],
  ];
  const points = bulbs(8, wire[0]!, wire[1]!, wire[2]!);

  return (
    <svg className="xmas-hero-lights" viewBox="0 0 300 92" fill="none" aria-hidden preserveAspectRatio="none">
      <path d="M0 16V8M300 16V8" stroke="#5a3b1f" strokeOpacity="0.42" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M0 16 Q150 74 300 16"
        stroke="#5a3b1f"
        strokeOpacity="0.42"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {points.map((pt, i) => {
        const colour = LIGHT_COLOURS[i % LIGHT_COLOURS.length]!;
        return (
          <g key={i} className="xmas-hero-bulb" style={{ animationDelay: `${i * 0.35}s` }}>
            <ellipse cx={pt.x} cy={pt.y + 6} rx="6.5" ry="8" fill={colour} opacity="0.18" />
            <ellipse cx={pt.x} cy={pt.y + 5} rx="4.6" ry="6.4" fill={colour} />
            <ellipse cx={pt.x - 1.2} cy={pt.y + 2.8} rx="1.5" ry="2.2" fill="#fff" opacity="0.55" />
            <rect x={pt.x - 1.6} y={pt.y - 2.4} width="3.2" height="3.4" rx="1" fill="#2f2a20" />
          </g>
        );
      })}
    </svg>
  );
}

/** The leaping deer, cut from her own poster so the hero matches the reference. */
function Deer() {
  return <img className="xmas-hero-deer" src={asset("/brand/xmas-deer.webp")} alt="" aria-hidden />;
}

/** Santa and his sleigh, cut from the same poster, entering from the left edge. */
function Sleigh() {
  return <img className="xmas-hero-sleigh" src={asset("/brand/xmas-sleigh.webp")} alt="" aria-hidden />;
}

export function HeroWord() {
  return (
    <div className="xmas-hero-word" aria-hidden>
      <span className="xmas-hero-word__line" data-text="col">col</span>
      <span className="xmas-hero-word__line" data-text="ors">ors</span>
      <Lights />
      <div className="xmas-hero-pair">
        <Sleigh />
        <Deer />
      </div>
    </div>
  );
}
