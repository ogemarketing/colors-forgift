import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { useSeason } from "@/lib/season";
import { WORD_PIECES, WORD_PIECES_ORANGE, WORD_ASPECT } from "@/components/christmas/wordPieces";

/**
 * The approved wordmark, sliced into its six letters, the butterfly and the
 * tagline, sitting at their exact original coordinates so the finished word is
 * pixel-identical to brand/xmas-word.webp.
 *
 * Three motions share every letter, in this order of authority:
 *
 * 1. the entrance: a short fly-in, one animation per piece, so the word is
 *    whole about a second after it appears. It hands the word over to the two
 *    motions below rather than owning it.
 * 2. the scroll: as the hero is scrolled, each letter drifts out on its own
 *    vector and at its own speed, so the word breathes apart and comes back
 *    together. This is the base position every letter returns to.
 * 3. the tap: a letter that is tapped takes an impulse, swings out on a damped
 *    spring, and settles back onto its scroll-relative place - so a letter that
 *    is still bouncing keeps following the page. Its neighbours take a share of
 *    the same impulse, one after another, so the hit visibly travels along the
 *    word before it dies out.
 *
 * Everything is a transform on an absolutely positioned piece: no layout, no
 * filters, no paint-heavy effects, and one shared frame loop that stops as soon
 * as every spring is at rest. The visitor's reduced-motion setting settles the
 * letters statically: no entrance, no drift, no tap.
 */
const DELAY_MS: Record<string, number> = {
  c: 0,
  o1: 55,
  l: 115,
  o2: 175,
  r: 235,
  s: 295,
  tagline: 420,
  butterfly: 470,
};

type Spot = { x: number; y: number; r: number; s: number };

/** where each piece flies in from during the short entrance (fractions of the mark) */
const ENTRANCE: Record<string, { from: Spot; dur: number }> = {
  c: { from: { x: -0.42, y: 1.1, r: -46, s: 0.45 }, dur: 720 },
  o1: { from: { x: 0.16, y: -1.4, r: 34, s: 1.5 }, dur: 760 },
  l: { from: { x: 0.62, y: 0.5, r: 78, s: 0.4 }, dur: 700 },
  o2: { from: { x: -0.3, y: -1.2, r: -96, s: 0.6 }, dur: 780 },
  r: { from: { x: 0.4, y: 1.3, r: 58, s: 0.5 }, dur: 720 },
  s: { from: { x: -0.58, y: -0.8, r: -34, s: 1.4 }, dur: 740 },
  butterfly: { from: { x: 0.5, y: -1.1, r: 200, s: 0.15 }, dur: 700 },
  tagline: { from: { x: 0, y: 0.7, r: 0, s: 0.9 }, dur: 620 },
};

/**
 * How each letter drifts while the hero is scrolled: its own direction and its
 * own amount, so no two move together and the word opens up unevenly.
 */
const DRIFT: Record<string, Spot> = {
  c: { x: -34, y: -20, r: -11, s: 0.94 },
  o1: { x: 18, y: -30, r: 9, s: 1.06 },
  l: { x: -12, y: 26, r: -6, s: 1.02 },
  o2: { x: 30, y: 18, r: 13, s: 0.96 },
  r: { x: -24, y: -26, r: -8, s: 1.05 },
  s: { x: 22, y: 24, r: 10, s: 0.95 },
  butterfly: { x: 16, y: -18, r: 14, s: 1 },
  tagline: { x: 0, y: 10, r: 0, s: 1 },
};

const ORDER = ["c", "o1", "l", "o2", "r", "s", "butterfly", "tagline"];

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

type Spring = { x: number; y: number; r: number; vx: number; vy: number; vr: number };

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

export function HeroWord({ className = "" }: { className?: string }) {
  const [phase, setPhase] = useState<"idle" | "ready" | "go">("idle");
  const season = useSeason();
  const pieces = season.active ? WORD_PIECES : WORD_PIECES_ORANGE;
  const wordRef = useRef<HTMLDivElement | null>(null);
  const pieceRefs = useRef<Map<string, HTMLElement>>(new Map());
  const springs = useRef<Map<string, Spring>>(new Map());
  const entrances = useRef<Map<string, Animation>>(new Map());
  const frame = useRef(0);
  const lastTime = useRef(0);
  const kickRef = useRef<(() => void) | null>(null);
  /* the butterfly's wings: it flaps while the page moves and after a tap, and
     goes still when everything else is still */
  const flutter = useRef(0);
  const flutterPhase = useRef(0);
  const lastProgress = useRef(0);

  /* ---- one frame loop for the drift and every spring --------------------- */
  useEffect(() => {
    if (REDUCED()) return;
    const word = wordRef.current;
    if (!word) return;

    const paint = (now: number) => {
      frame.current = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - (lastTime.current || now)) / 1000));
      lastTime.current = now;
      let aliveFlutter = false;

      /* how far the hero has been scrolled: 0 at the top, 1 at the end of the
         track the hero is pinned inside */
      const track = word.closest(".hf-track") as HTMLElement | null;
      let p = 0;
      if (track) {
        const rect = track.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        p = clamp01(-rect.top / Math.max(1, rect.height - vh));
      }

      /* how fast the hero is being scrolled, which drives the flap */
      const speed = Math.min(1, Math.abs(p - lastProgress.current) * 60);
      lastProgress.current = p;
      flutter.current = Math.max(flutter.current * Math.pow(0.12, dt), speed);
      flutterPhase.current += dt * (9 + 26 * flutter.current);
      const flap = flutter.current > 0.01 ? Math.sin(flutterPhase.current) * (6 + 34 * flutter.current) : 0;
      if (flap) aliveFlutter = true;

      let alive = aliveFlutter;
      ORDER.forEach((name, index) => {
        const el = pieceRefs.current.get(name);
        if (!el) return;
        const spring = springs.current.get(name) ?? { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
        springs.current.set(name, spring);

        /* each letter starts drifting at a slightly different moment, so the
           word opens up over the scroll rather than all at once */
        const local = clamp01((p - index * 0.014) / 0.46);
        const breathe = Math.sin(Math.PI * local);
        const drift = DRIFT[name] ?? { x: 0, y: 0, r: 0, s: 1 };

        /* damped spring back to the place the scroll says it belongs in */
        const k = 150;
        const c = 6.5;
        spring.vx += (-k * spring.x - c * spring.vx) * dt;
        spring.vy += (-k * spring.y - c * spring.vy) * dt;
        spring.vr += (-k * spring.r - c * spring.vr) * dt;
        spring.x += spring.vx * dt;
        spring.y += spring.vy * dt;
        spring.r += spring.vr * dt;
        if (Math.abs(spring.x) + Math.abs(spring.y) + Math.abs(spring.r) > 0.02) alive = true;
        else if (spring.x || spring.y || spring.r || spring.vx || spring.vy || spring.vr) {
          spring.x = spring.y = spring.r = spring.vx = spring.vy = spring.vr = 0;
        }

        const x = drift.x * breathe + spring.x;
        const y = drift.y * breathe + spring.y;
        const r = drift.r * breathe + spring.r + (name === "butterfly" ? flap : 0);
        const s = 1 + (drift.s - 1) * breathe;
        el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      });

      if (alive) frame.current = window.requestAnimationFrame(paint);
      else lastTime.current = 0;
    };

    const kick = () => {
      if (!frame.current) frame.current = window.requestAnimationFrame(paint);
    };
    kickRef.current = kick;

    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
      kickRef.current = null;
    };
  }, []);

  /* ---- the short entrance ------------------------------------------------ */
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
          const anim = el.animate(entranceFrames(move, w, h), {
            duration: move.dur,
            delay: DELAY_MS[name] ?? 0,
            easing: "linear",
            fill: "backwards",
          });
          entrances.current.set(name, anim);
        }
        setPhase("go");
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  /**
   * A tap: the letter takes an impulse, and the hit travels along the word -
   * each neighbour takes a smaller share of the same kick a beat later, so the
   * whole word answers a touch on one letter. Every one of them springs back to
   * wherever the scroll has put it by then.
   */
  const hit = (name: string, power: number, delay: number) => {
    if (REDUCED()) return;
    const order = ORDER.indexOf(name);
    const spring = springs.current.get(name);
    if (!spring) return;
    entrances.current.get(name)?.cancel();
    entrances.current.delete(name);
    const dir = order % 2 === 0 ? 1 : -1;
    window.setTimeout(() => {
      spring.vy -= 900 * power;
      spring.vx += 620 * dir * power;
      spring.vr += 520 * dir * power;
      if (name === "butterfly") flutter.current = 1;
      kickRef.current?.();
    }, delay);
  };

  const onTap = (name: string) => {
    hit(name, 1, 0);
    /* the two neighbours take the hit, then the ones beyond them */
    const order = ORDER.indexOf(name);
    if (order > 0) hit(ORDER[order - 1]!, 0.5, 55);
    if (order < 5) hit(ORDER[order + 1]!, 0.5, 55);
    if (order > 1) hit(ORDER[order - 2]!, 0.2, 115);
    if (order < 4) hit(ORDER[order + 2]!, 0.2, 115);
  };

  return (
    <div className={`xmas-hero-word ${className}`.trim()}>
      <div
        ref={wordRef}
        className={`wm${phase === "idle" ? "" : phase === "ready" ? " is-soft" : " is-go"}`}
        style={{ aspectRatio: String(WORD_ASPECT) }}
        role="img"
        aria-label="Colors, unique pieces"
      >
        {pieces.map((piece) => {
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
          return (
            <button
              key={piece.name}
              ref={register}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className={`wm-piece wm-${piece.name} wm-letter`}
              style={style}
              onClick={() => onTap(piece.name)}
            >
              <div className="wm-cyl">
                <div className="wm-mask">
                  <img src={asset(piece.src)} alt="" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
