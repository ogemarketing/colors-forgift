import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

/**
 * The opening of the site: one rendered clip of her clay butterfly coming
 * alive, beating its wings, flying, tearing into its four wings, bursting into
 * particles, and the Colors mark condensing out of that dust, beating twice
 * and landing on the cream.
 *
 * The clip is the whole sequence, so there is nothing to keep in step here:
 * the browser plays it, and JavaScript only picks the orientation, decides
 * whether it plays at all, and takes the overlay away at the end. The clip
 * ends on the mark held still on cream, so the handoff is a single veil of the
 * language gate's sage coming over it: the mark dissolves into the colour the
 * page underneath already is, and the join has no visible step.
 */

const SESSION_KEY = "colors.intro";

/* nothing here knows how long the clip is: the watchdog is set from the clip's
   own duration when its metadata loads, so a re-rendered clip drops straight
   in. CEILING_MS only covers metadata never arriving at all. */
const CEILING_MS = 20000;
const REDUCED_MS = 1500;
const VEIL_MS = 460;

const CLIP = {
  tall: asset("/brand/intro-hero-portrait.mp4"),
  wide: asset("/brand/intro-hero-landscape.mp4"),
};
const POSTER = {
  tall: asset("/brand/intro-poster-tall.webp"),
  wide: asset("/brand/intro-poster-wide.webp"),
};

export function BrandIntro() {
  const [phase, setPhase] = useState<"idle" | "play" | "out">("idle");
  const [shape, setShape] = useState<"tall" | "wide">("tall");
  const [reduced, setReduced] = useState(false);
  const video = useRef<HTMLVideoElement | null>(null);
  const done = useRef(false);
  const timers = useRef<number[]>([]);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function finish() {
    if (done.current) return;
    done.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private mode: the intro simply plays again next time */
    }
    setPhase("out");
    later(() => setPhase("idle"), VEIL_MS + 40);
  }

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;

    /* a phone gets the tall clip so it is never letterboxed, a wide screen the
       wide one; picked once, so rotating mid-clip does not restart it */
    setShape(
      window.matchMedia("(max-aspect-ratio: 1/1)").matches ? "tall" : "wide",
    );

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reduce);
    setPhase("play");

    later(() => finish(), reduce ? REDUCED_MS : CEILING_MS);

    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "play" || reduced) return;
    const el = video.current;
    if (!el) return;
    /* iOS low power mode refuses autoplay: show the poster and hand over
       rather than leave a frozen first frame on screen. Only a refusal counts;
       an interrupted play() (a pause, a tab switch) must not end the intro. */
    const started = el.play();
    if (started && typeof started.catch === "function") {
      started.catch((err: { name?: string }) => {
        if (err && err.name === "NotAllowedError") later(() => finish(), 600);
      });
    }
  }, [phase, reduced, shape]);

  if (phase === "idle") return null;

  return (
    <div
      className={`brand-intro ${phase === "out" ? "brand-intro--out" : ""}`}
      onClick={finish}
      onKeyDown={finish}
      role="presentation"
    >
      {reduced ? (
        <img className="brand-intro__clip" src={POSTER[shape]} alt="" aria-hidden />
      ) : (
        <video
          ref={video}
          className="brand-intro__clip"
          src={CLIP[shape]}
          poster={POSTER[shape]}
          autoPlay
          muted
          playsInline
          preload="auto"
          aria-hidden
          onEnded={finish}
          onLoadedMetadata={(e) => {
            /* if playback never starts, hand over a beat after the clip would
               have finished rather than sitting on a frozen frame */
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) later(() => finish(), d * 1000 + 600);
          }}
        />
      )}
      <span className="brand-intro__veil" />
      <span className="brand-intro__skip">Skip</span>
    </div>
  );
}
