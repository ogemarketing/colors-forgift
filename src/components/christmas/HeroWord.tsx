import { useEffect, useState } from "react";
import { asset } from "@/lib/asset";
import { useSeason } from "@/lib/season";
import { WORD_PIECES, WORD_PIECES_ORANGE, WORD_ASPECT } from "@/components/christmas/wordPieces";

/**
 * The approved wordmark, sliced into its six letters, the butterfly and the
 * tagline, sitting at their exact original coordinates so the finished word is
 * pixel-identical to brand/xmas-word.webp.
 *
 * The entrance is the two things she asked for, together:
 * - the way each letter comes into view follows her 4s clip, measured off it:
 *   letters appear one at a time, left to right, each rising into place from
 *   below its own baseline and clipped at that baseline, sharp and opaque from
 *   the first pixel (no fade, no scale), each rise about 0.54s, starting 0.59s,
 *   0.41s, 0.42s, 0.25s and 0.29s apart, tagline at 2.46s, butterfly at 2.50s.
 * - the word still travels in from the left as a rolling cylinder, so each
 *   letter turns in around its own vertical axis while it rises.
 *
 * Plays on every load of the page.
 *
 * Each letter is also its own tap target: tap it and that letter shakes, jumps
 * up and settles back where it was. Nothing else about the word moves.
 */
const DELAY_MS: Record<string, number> = {
  c: 0,
  o1: 590,
  l: 1000,
  o2: 1420,
  r: 1670,
  s: 1960,
  tagline: 2460,
  butterfly: 2500,
};

/** the last piece starts at 2500ms and its rise runs 540ms */
const REVEAL_END_MS = 3300;

/** the pieces that are letters, and so can be tapped */
const LETTERS = new Set(["c", "o1", "l", "o2", "r", "s"]);

/**
 * Tap a letter: it shakes, jumps up and comes back down into place. Run through
 * the browser's own animation so a second tap simply plays it again from the
 * top, and so nothing here can leave a transform behind once it has finished.
 */
function bumpLetter(el: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const h = el.getBoundingClientRect().height || 40;
  const jump = Math.max(12, Math.min(44, h * 0.75));
  const x = jump * 0.18;
  el.animate(
    [
      { transform: "translate(0, 0) rotate(0deg) scale(1)" },
      { transform: `translate(${-x}px, 0) rotate(-10deg) scale(1.02)`, offset: 0.09 },
      { transform: `translate(${x}px, 0) rotate(10deg) scale(1.02)`, offset: 0.18 },
      { transform: `translate(${-x * 0.6}px, ${-jump * 0.5}px) rotate(-7deg) scale(1.06)`, offset: 0.3 },
      { transform: `translate(0, ${-jump}px) rotate(3deg) scale(1.1)`, offset: 0.45 },
      { transform: `translate(0, ${-jump * 0.25}px) rotate(0deg) scale(1.02)`, offset: 0.66 },
      { transform: `translate(0, ${-jump * 0.5}px) rotate(0deg) scale(1.04)`, offset: 0.79 },
      { transform: "translate(0, 0) rotate(0deg) scale(1)", offset: 1 },
    ],
    { duration: 760, easing: "cubic-bezier(0.3, 0.7, 0.35, 1)" },
  );
}

export function HeroWord({ className = "" }: { className?: string }) {
  const [phase, setPhase] = useState<"idle" | "ready" | "go">("idle");
  /* The plain orange mark is the default, so the hero is correct on the first
     paint and if the season flag is slow or fails. The flag only swaps the
     artwork; the slices are cut from the same canvas with the same boxes, so
     the reveal runs identically on both. */
  const season = useSeason();
  const pieces = season.active ? WORD_PIECES : WORD_PIECES_ORANGE;

  /* It used to play once per browser session and then stay quiet, which is why
     the word sat still for her on every visit after the first: the tab she
     reopens had already been marked. It plays on every load now. The only thing
     that still turns it off is the visitor's own reduced-motion setting, and
     then the word is simply there, complete. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPhase("ready");
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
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
            "--wm-delay": `${DELAY_MS[piece.name] ?? 0}ms`,
          } as React.CSSProperties;
          /* the cylinder turns the letter in; inside it the mask hides the
             letter below its own baseline so the rise reads as the clip's */
          const inner = (
            <div className="wm-cyl">
              <div className="wm-mask">
                <img src={asset(piece.src)} alt="" />
              </div>
            </div>
          );
          if (!LETTERS.has(piece.name)) {
            return (
              <div key={piece.name} className={`wm-piece wm-${piece.name}`} style={style}>
                {inner}
              </div>
            );
          }
          return (
            <button
              key={piece.name}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className={`wm-piece wm-${piece.name} wm-letter`}
              style={style}
              onClick={(e) => bumpLetter(e.currentTarget)}
            >
              {inner}
            </button>
          );
        })}
      </div>
    </div>
  );
}
