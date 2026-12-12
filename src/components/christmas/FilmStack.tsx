import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { HeroWord } from "@/components/christmas/HeroWord";
import {
  filmLabel,
  HERO_FILM_COUNT,
  pickHeroFilms,
  type HeroFilm,
} from "@/components/christmas/heroFilms";
import { useLang } from "@/lib/i18n";
import { FilmLightbox, type FilmOrigin } from "@/components/christmas/FilmLightbox";

/**
 * The hero: one film at a time, and the scroll is the only thing that moves it.
 *
 * The hero is a tall track with a pinned stage inside it (see HeroFloat), and
 * the visitor's position in that track is the single input. Every film owns an
 * equal slice of the scroll: inside its slice it grows from a small card to the
 * full frame, then carries on upward while it shrinks back down, and the next
 * film comes in and grows in its turn.
 *
 * Nothing runs on a timer, so the whole sequence is scrubbed: stop half way and
 * the film sits half grown, scroll back and it shrinks and the previous one
 * returns. The films are the three picked at random for this visit (see
 * pickHeroFilms), and the pick happens in the browser only, never in the server
 * render.
 */

/** the slice of a film's own progress that each part of its move takes */
const GROW_END = 0.55;
const LIFT_END = 0.78;
/** how small a film starts, and how small it has shrunk to when it leaves */
const START_SCALE = 0.62;
const EXIT_SCALE = 0.66;
/** how far it travels up as it leaves, in viewport heights */
const LIFT_VH = 24;
const OUT_VH = 36;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** where v sits inside [a, b], held at 0 before it and 1 after it */
const through = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

export function FilmStack() {
  const { lang } = useLang();
  const [films, setFilms] = useState<HeroFilm[] | null>(null);
  const [openFilm, setOpenFilm] = useState<number | null>(null);
  const trackRef = useRef<HTMLElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const labelRefs = useRef<Array<HTMLElement | null>>([]);
  const running = useRef<boolean[]>([]);
  const openOrigin = useRef<FilmOrigin | null>(null);
  const list = films ?? [];

  useEffect(() => {
    setFilms(pickHeroFilms());
  }, []);

  /* the card's own box on screen and how far into its film it had got, so the
     lightbox can grow out of exactly there */
  const openCard = useCallback((i: number) => {
    const card = cardRefs.current[i];
    if (card) {
      const r = card.getBoundingClientRect();
      const video = card.querySelector("video");
      openOrigin.current = {
        left: r.left,
        top: r.top,
        width: Math.max(1, r.width),
        height: Math.max(1, r.height),
        radius: window.getComputedStyle(card).borderTopLeftRadius || "20px",
        time: video?.currentTime ?? 0,
      };
    } else {
      openOrigin.current = null;
    }
    setOpenFilm(i);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const count = list.length;
    if (!track || !count) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let painted = -1;

    const paint = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const run = Math.max(1, rect.height - vh);
      const p = clamp01(-rect.top / run);
      if (Math.abs(p - painted) < 0.0004) return;
      painted = p;
      const at = p * count;

      for (let i = 0; i < count; i += 1) {
        const card = cardRefs.current[i];
        if (!card) continue;
        /* this film's own progress: 0 as it comes in, 1 as it has gone */
        const t = clamp01(at - i);
        const grow = through(t, 0, GROW_END);
        const lift = through(t, GROW_END, LIFT_END);
        const out = through(t, LIFT_END, 1);

        const scale = reduced
          ? 1
          : mix(START_SCALE, 1, grow) * mix(1, 1.04, lift) * mix(1, EXIT_SCALE, out);
        const y = reduced ? 0 : -(mix(0, LIFT_VH, lift) + mix(0, OUT_VH, out));
        /* a film is solid the moment its slice begins, and gone before that
           slice ends, so the next one arrives on a clean stage; a film whose
           slice has not come round yet is not on the stage at all */
        const opacity = at >= i ? 1 - through(t, 0.88, 1) : 0;

        card.style.transform = `translate(-50%, -50%) translateY(${y.toFixed(3)}vh) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        card.style.pointerEvents = at >= i && t < 0.9 ? "auto" : "none";

        /* the words keep the size they have: only the card around them scales */
        const label = labelRefs.current[i];
        if (label) label.style.transform = `scale(${(1 / scale).toFixed(4)})`;

        /* a film runs while it is the one on screen and rests when it is not */
        const video = card.querySelector("video");
        if (video) {
          const on = t > 0.02 && t < 0.99;
          if (on && !running.current[i]) {
            running.current[i] = true;
            const started = video.play();
            if (started && typeof started.catch === "function") started.catch(() => {});
          } else if (!on && running.current[i]) {
            running.current[i] = false;
            video.pause();
          }
        }
      }

      /* the wordmark steps back as the first film takes the stage */
      const word = wordRef.current;
      if (word) word.style.opacity = (1 - through(at, 0, 0.35)).toFixed(3);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [list.length]);

  return (
    <section
      className="hf-track"
      aria-label="Colors"
      ref={trackRef}
      style={{ "--hf-run": `calc(${Math.max(list.length, HERO_FILM_COUNT)} * 78svh)` } as React.CSSProperties}
    >
      <div className="hf-pin">
        <div
          className="hf-glow pointer-events-none absolute -start-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-30 blur-3xl"
          style={{ background: "var(--wash)" }}
          aria-hidden="true"
        />
        <div className="hf-inner">
          <div className="fs">
      <div className="fs-word-wrap" ref={wordRef}>
        <HeroWord className="fs-word" />
      </div>

      <div className="fs-frame">
        {list.map((film, i) => {
          const label = filmLabel(film, lang);
          return (
            <article
              key={film.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="fs-card"
              style={{
                transform: `translate(-50%, -50%) scale(${START_SCALE})`,
                opacity: i === 0 ? 1 : 0,
              }}
              onClick={() => openCard(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openCard(i);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={
                label ? (lang === "ar" ? `افتح الفيلم: ${label}` : `Open the film: ${label}`) : undefined
              }
            >
              <video
                data-trim={film.trim ? "1" : undefined}
                style={
                  film.trim
                    ? ({ "--film-trim": `${(film.trim * 100).toFixed(2)}%` } as React.CSSProperties)
                    : undefined
                }
                src={asset(film.src)}
                poster={asset(film.poster)}
                autoPlay={i === 0}
                muted
                loop
                playsInline
                preload="auto"
              />
              <span
                className="fs-label"
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                style={{ transform: `scale(${(1 / START_SCALE).toFixed(4)})` }}
              >
                {label}
              </span>
            </article>
          );
        })}
      </div>

      <FilmLightbox
        film={openFilm === null ? null : list[openFilm] ?? null}
        origin={openOrigin.current}
        onClose={() => setOpenFilm(null)}
      />
          </div>
        </div>
      </div>
    </section>
  );
}
