import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { useSeason } from "@/lib/season";
import { WORD_PIECES, WORD_PIECES_ORANGE, WORD_ASPECT } from "@/components/christmas/wordPieces";

/**
 * The approved wordmark, sliced into its six letters, the butterfly and the
 * tagline, sitting at their exact original coordinates so the finished word is
 * pixel-identical to brand/xmas-word.webp.
 *
 * The entrance: every piece flies in on its own path. There is no shared
 * left-to-right rise and no shared direction - one letter drops in from above
 * spinning one way, the next swings up from below the other way, another comes
 * in sideways with a flip, each at its own speed, each overshooting its place
 * and settling back with a bounce. It is one animation per piece, run through
 * the browser's own animation engine, so it stays on the compositor and costs
 * nothing on a phone.
 *
 * Tapping a letter: that letter leaves its place and hops around the slide - up
 * and to one side, down to the other, once more up - spinning and growing at
 * each stop, then drops back exactly where it belongs. Tap it again and the
 * journey restarts from wherever it is.
 *
 * The visitor's reduced-motion setting turns both off; the word is then simply
 * there, complete.
 */
const DELAY_MS: Record<string, number> = {
  c: 0,
  o1: 90,
  l: 210,
  o2: 330,
  r: 450,
  s: 570,
  tagline: 940,
  butterfly: 1020,
};

/** the last piece starts at 1020ms and its flight runs 900ms */
const REVEAL_END_MS = 2100;

/** the pieces that are letters, and so can be tapped */
const LETTERS = new Set(["c", "o1", "l", "o2", "r", "s"]);

type Spot = { x: number; y: number; r: number; s: number };

/**
 * Where each piece comes in from, in the mark's own units (a percentage of its
 * width and height), plus its own beat and flight time. Every entry is a
 * different direction, spin and speed on purpose: the word should read as six
 * free pieces landing, not one block sliding.
 */
const ENTRANCE: Record<string, { from: Spot; dur: number }> = {
  c: { from: { x: -0.42, y: 1.1, r: -46, s: 0.45 }, dur: 980 },
  o1: { from: { x: 0.16, y: -1.5, r: 34, s: 1.55 }, dur: 1040 },
  l: { from: { x: 0.62, y: 0.5, r: 78, s: 0.4 }, dur: 900 },
  o2: { from: { x: -0.3, y: -1.25, r: -96, s: 0.6 }, dur: 1060 },
  r: { from: { x: 0.4, y: 1.35, r: 58, s: 0.5 }, dur: 940 },
  s: { from: { x: -0.58, y: -0.8, r: -34, s: 1.4 }, dur: 1000 },
  butterfly: { from: { x: 0.5, y: -1.1, r: 200, s: 0.15 }, dur: 900 },
  tagline: { from: { x: 0, y: 0.7, r: 0, s: 0.9 }, dur: 720 },
};

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** a piece's flight in: from its spot, past its place, back, and a last small bounce */
function entranceFrames(move: { from: Spot }, w: number, h: number): Keyframe[] {
  const { x, y, r, s } = move.from;
  const px = x * w;
  const py = y * h;
  const settle = 1 + (1 - s) * 0.24;
  return [
    {
      transform: `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${r}deg) scale(${s})`,
      offset: 0,
      easing: "cubic-bezier(0.18, 0.86, 0.24, 1)",
    },
    {
      transform: `translate(${(-px * 0.1).toFixed(1)}px, ${(-py * 0.1).toFixed(1)}px) rotate(${(-r * 0.1).toFixed(1)}deg) scale(${settle.toFixed(3)})`,
      offset: 0.66,
      easing: "cubic-bezier(0.3, 0.7, 0.4, 1)",
    },
    {
      transform: `translate(${(px * 0.05).toFixed(1)}px, ${(py * 0.05).toFixed(1)}px) rotate(${(r * 0.05).toFixed(1)}deg) scale(0.96)`,
      offset: 0.84,
      easing: "cubic-bezier(0.3, 0.7, 0.4, 1)",
    },
    { transform: "translate(0px, 0px) rotate(0deg) scale(1)", offset: 1 },
  ];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The tap journey: it leaves its place and bounces around the slide, staying
 * inside the screen and below the header, then comes home. Each letter takes a
 * different route depending on where it sits in the word.
 */
function travelLetter(el: HTMLElement, order: number, running: Map<HTMLElement, Animation>) {
  if (REDUCED()) return;
  const box = el.getBoundingClientRect();
  const dir = order % 2 === 0 ? 1 : -1;
  const w = el.offsetWidth || 40;
  /* how far it may go before it would leave the screen or reach the header */
  const left = Math.max(0, box.left - 10);
  const right = Math.max(0, window.innerWidth - box.right - 10);
  const up = Math.max(0, box.top - 96);
  const down = Math.max(0, window.innerHeight - box.bottom - 12);

  const stops: Spot[] = [
    { x: clamp(dir * w * 2.4, -left, right), y: -clamp(box.height * 2.1, 0, up), r: dir * 34, s: 1.34 },
    { x: clamp(-dir * w * 1.7, -left, right), y: clamp(box.height * 0.9, 0, down), r: -dir * 26, s: 1.14 },
    { x: clamp(dir * w * 1.1, -left, right), y: -clamp(box.height * 1.1, 0, up), r: dir * 16, s: 1.2 },
    { x: clamp(-dir * w * 0.5, -left, right), y: clamp(box.height * 0.4, 0, down), r: -dir * 10, s: 1.08 },
    { x: 0, y: 0, r: 0, s: 1 },
  ];

  const frames: Keyframe[] = [
    { transform: "translate(0px, 0px) rotate(0deg) scale(1)", offset: 0, easing: "cubic-bezier(0.34, 1.35, 0.5, 1)" },
  ];
  stops.forEach((stop, i) => {
    frames.push({
      transform: `translate(${stop.x.toFixed(1)}px, ${stop.y.toFixed(1)}px) rotate(${stop.r.toFixed(1)}deg) scale(${stop.s})`,
      offset: (i + 1) / stops.length,
      easing: i === stops.length - 1 ? "cubic-bezier(0.22, 1.2, 0.4, 1)" : "cubic-bezier(0.34, 1.35, 0.5, 1)",
    });
  });

  running.get(el)?.cancel();
  const anim = el.animate(frames, { duration: 1560, easing: "linear" });
  running.set(el, anim);
  anim.onfinish = () => {
    running.delete(el);
  };
}

export function HeroWord({ className = "" }: { className?: string }) {
  const [phase, setPhase] = useState<"idle" | "ready" | "go">("idle");
  /* The plain orange mark is the default, so the hero is correct on the first
     paint and if the season flag is slow or fails. The flag only swaps the
     artwork; the slices are cut from the same canvas with the same boxes, so
     the entrance runs identically on both. */
  const season = useSeason();
  const pieces = season.active ? WORD_PIECES : WORD_PIECES_ORANGE;
  const wordRef = useRef<HTMLDivElement | null>(null);
  const pieceRefs = useRef<Map<string, HTMLElement>>(new Map());
  const running = useRef<Map<HTMLElement, Animation>>(new Map());

  useEffect(() => {
    if (REDUCED()) return;
    setPhase("ready");
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        const word = wordRef.current;
        const w = word?.clientWidth || 258;
        const h = word?.clientHeight || 110;
        for (const [name, el] of pieceRefs.current) {
          const move = ENTRANCE[name];
          if (!move) continue;
          el.animate(entranceFrames(move, w, h), {
            duration: move.dur,
            delay: DELAY_MS[name] ?? 0,
            easing: "linear",
            fill: "backwards",
          });
        }
        setPhase("go");
        document.documentElement.setAttribute("data-wm-reveal", "1");
        window.setTimeout(() => {
          document.documentElement.removeAttribute("data-wm-reveal");
        }, REVEAL_END_MS);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <div className={`xmas-hero-word ${className}`.trim()}>
      <div
        ref={wordRef}
        className={`wm${phase === "idle" ? "" : phase === "ready" ? " is-soft" : " is-go"}`}
        style={{ aspectRatio: String(WORD_ASPECT) }}
        role="img"
        aria-label="Colors, unique pieces"
      >
        {pieces.map((piece, index) => {
          const style = {
            left: `${piece.left}%`,
            top: `${piece.top}%`,
            width: `${piece.width}%`,
            height: `${piece.height}%`,
          } as React.CSSProperties;
          const register = (el: HTMLElement | null) => {
            if (el) pieceRefs.current.set(piece.name, el);
            else pieceRefs.current.delete(piece.name);
          };
          const inner = (
            <div className="wm-cyl">
              <div className="wm-mask">
                <img src={asset(piece.src)} alt="" />
              </div>
            </div>
          );
          if (!LETTERS.has(piece.name)) {
            return (
              <div key={piece.name} ref={register} className={`wm-piece wm-${piece.name}`} style={style}>
                {inner}
              </div>
            );
          }
          return (
            <button
              key={piece.name}
              ref={register}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className={`wm-piece wm-${piece.name} wm-letter`}
              style={style}
              onClick={(e) => travelLetter(e.currentTarget, index, running.current)}
            >
              {inner}
            </button>
          );
        })}
      </div>
    </div>
  );
}
