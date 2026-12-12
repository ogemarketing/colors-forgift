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
 * Plays once per browser session.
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

const SEEN_KEY = "colors-wordmark-revealed";

export function HeroWord({ className = "" }: { className?: string }) {
  const [phase, setPhase] = useState<"idle" | "ready" | "go">("idle");
  /* The plain orange mark is the default, so the hero is correct on the first
     paint and if the season flag is slow or fails. The flag only swaps the
     artwork; the slices are cut from the same canvas with the same boxes, so
     the reveal runs identically on both. */
  const season = useSeason();
  const pieces = season.active ? WORD_PIECES : WORD_PIECES_ORANGE;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (window.sessionStorage.getItem(SEEN_KEY) === "1") return;
    } catch {
      /* private mode: just play it */
    }
    setPhase("ready");
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setPhase("go");
        try {
          window.sessionStorage.setItem(SEEN_KEY, "1");
        } catch {
          /* ignore */
        }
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
        {pieces.map((piece) => (
          <div
            key={piece.name}
            className={`wm-piece wm-${piece.name}`}
            style={
              {
                left: `${piece.left}%`,
                top: `${piece.top}%`,
                width: `${piece.width}%`,
                height: `${piece.height}%`,
                "--wm-delay": `${DELAY_MS[piece.name] ?? 0}ms`,
              } as React.CSSProperties
            }
          >
            {/* the cylinder turns the letter in; inside it the mask hides the
                letter below its own baseline so the rise reads as the clip's */}
            <div className="wm-cyl">
              <div className="wm-mask">
                <img src={asset(piece.src)} alt="" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
