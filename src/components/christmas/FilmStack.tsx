import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { asset } from "@/lib/asset";
import { HeroWord } from "@/components/christmas/HeroWord";
import {
  filmLabel,
  HERO_FILM_COUNT,
  pickHeroFilms,
  type HeroFilm,
} from "@/components/christmas/heroFilms";
import { useLang } from "@/lib/i18n";
import { useSeason } from "@/lib/season";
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
const GROW_END = 0.5;
const DIP_END = 0.66;
const OUT_START = 0.66;
const OUT_END = 0.9;
/** the share of the screen width a film grows to at its peak: the second grows
    bigger than the first, and the third bigger than both */
const PEAK_VW = [1, 1.12, 1.25];
/** how much of its peak a film gives back before it starts to leave */
const DIP = 0.93;
/** how much smaller it is again by the time it has gone */
const EXIT_MUL = 0.84;
/** how far it travels up as it leaves, in viewport heights */
const OUT_VH = 40;
/** where in its own slice it starts to fade out */
const FADE_START = 0.82;
/** the gap between the films while they wait under each other, in px */
const GAP = 12;
/** the biggest a waiting film gets: it shrinks further if three will not fit */
const MAX_BASE = 0.62;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** where v sits inside [a, b], held at 0 before it and 1 after it */
const through = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
/** eased, so the growth starts and finishes softly instead of snapping */
const ease = (t: number) => t * t * (3 - 2 * t);

export function FilmStack() {
  const { lang } = useLang();
  const season = useSeason();
  const [films, setFilms] = useState<HeroFilm[] | null>(null);
  const [openFilm, setOpenFilm] = useState<number | null>(null);
  const trackRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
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
    /* the section that follows the hero: it is pulled up over the last stretch
       of the track by .hero-sheet, and it is lifted and resized here as it
       comes, so the hand-over out of the last film is a card rising over the
       stage instead of a bare screen */
    const sheet = document.querySelector<HTMLElement>("[data-hero-next]");
    let frame = 0;
    let painted = -1;
    let paintedSheet = -1;

    const paint = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const run = Math.max(1, rect.height - vh);
      const p = clamp01(-rect.top / run);
      /* how far the next section has come into the screen: 0 while it is still
         a screen below, 1 once its top edge has reached the top of the screen */
      const sheetTop = sheet ? sheet.getBoundingClientRect().top : vh * 2;
      const sr = clamp01(1 - sheetTop / vh);
      if (Math.abs(p - painted) < 0.0004 && Math.abs(sr - paintedSheet) < 0.0006) return;
      painted = p;
      paintedSheet = sr;
      const at = p * count;

      /* the next section comes up, draws closer as it comes, then grows the
         last little bit as it takes the screen and settles flat */
      if (sheet) {
        if (reduced) {
          sheet.style.transform = "";
          sheet.style.borderTopLeftRadius = "";
          sheet.style.borderTopRightRadius = "";
        } else {
          const closer = ease(through(sr, 0.04, 0.6));
          /* it comes in, draws a little smaller inside the screen, then rises
             and grows again and settles flat */
          const shrink = ease(through(sr, 0, 0.34));
          const grow = ease(through(sr, 0.34, 0.9));
          const settle = ease(through(sr, 0.9, 1));
          const sheetScale = mix(1, 0.93, shrink) + 0.1 * grow - 0.03 * settle;
          const lift = (1 - closer) * 42;
          const radius = mix(28, 0, through(sr, 0.45, 0.95));
          sheet.style.transform =
            `translate3d(0, ${lift.toFixed(2)}px, 0) scale(${sheetScale.toFixed(4)})`;
          sheet.style.borderTopLeftRadius = `${radius.toFixed(1)}px`;
          sheet.style.borderTopRightRadius = `${radius.toFixed(1)}px`;
        }
      }

      /* the three sit as her deck did: the one playing in front and full width,
         the other two behind it, narrower, lifted and tilted back, so the film
         that is waiting is visible right above the one playing. The base size is
         whatever leaves room for that stack plus the wordmark. */
      const frameEl = frameRef.current;
      const pin = track.querySelector(".hf-pin") as HTMLElement | null;
      const fullW = frameEl ? frameEl.offsetWidth : 1;
      const fullH = frameEl ? frameEl.offsetHeight : 1;
      const pinStyle = pin ? window.getComputedStyle(pin) : null;
      const stageH = pin ? pin.clientHeight - parseFloat(pinStyle?.paddingTop ?? "0") : vh;
      const wordH = wordRef.current?.offsetHeight ?? 0;
      const vw = window.innerWidth || 1;
      /* how far each waiting film is lifted above the one in front */
      const lean = Math.min(52, Math.max(28, vw * 0.034));
      const room = stageH - wordH - 2 * lean - 20;
      const base = Math.min(MAX_BASE, Math.max(0.2, room / fullH));
      /* how far a growing film may rise above the frame before it would reach
         the wordmark and the tagline sitting above it */
      const wordBottom = wordRef.current?.getBoundingClientRect().bottom ?? 0;
      const frameTop = frameEl ? frameEl.getBoundingClientRect().top : 0;
      const riseRoom = Math.max(0, frameTop - wordBottom - 8);

      /* how wide the screen is, in card widths: the scale at which a film
         covers the whole width of the phone */
      const fill = vw / fullW;

      for (let i = 0; i < count; i += 1) {
        const card = cardRefs.current[i];
        if (!card) continue;
        /* this film's own progress: 0 as it comes in, 1 as it has gone; a film
           that has not had its turn yet is still behind, waiting */
        const t = at - i;
        const rank = t < 0 ? Math.min(2, -t) : 0;
        const grow = through(t, 0, GROW_END);
        const dip = through(t, GROW_END, DIP_END);
        /* the last film does not leave on its own: it holds the stage, and the
           next section rises over it as a card. Nothing else follows it, so
           there is no reason to clear the stage and leave bare paper behind */
        const last = i === count - 1;
        const out = last ? 0 : through(t, OUT_START, 1);

        /* it grows a lot with the scroll, bigger for each film after the first,
           gives a little of that back, and then goes up and out */
        const peak = fill * (PEAK_VW[Math.min(PEAK_VW.length - 1, i)] ?? 1);
        const scale =
          reduced || t <= 0
            ? base * (1 - 0.011 * rank)
            : mix(base, peak, ease(grow)) *
              mix(1, DIP, dip) *
              mix(1, EXIT_MUL, through(t, OUT_END, 1));
        const y = reduced || t <= 0 ? 0 : -mix(0, OUT_VH, out);
        /* it grows downwards rather than up into the words: whatever part of the
           growth would have risen above the frame is pushed back below it */
        const rise = Math.max(0, (scale * fullH - fullH) / 2);
        const pushDown = Math.max(0, rise - riseRoom);
        /* a waiting film is narrower and sits up behind the one playing */
        const yPx = -(rank * lean);
        const rotX = rank * 4;
        const width = fullW * (1 - 0.066 * rank);
        const opacity = last ? 1 : t >= 1 ? 0 : 1 - through(t, FADE_START, 1);

        card.style.width = `${width.toFixed(1)}px`;
        card.style.transform =
          `translate(-50%, -50%) translateY(calc(${y.toFixed(3)}vh + ${(yPx + pushDown).toFixed(1)}px)) ` +
          `scale(${scale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg)`;
        card.style.opacity = opacity.toFixed(3);
        card.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        /* the film that is playing sits in front; the ones waiting behind it
           stay behind, so the next one comes out from under the one leaving */
        card.style.zIndex = String(
          t < 0 ? 10 - Math.round(rank * 2) : 20 - Math.round(6 * Math.min(1, t)),
        );
        card.style.pointerEvents = t >= 0 && t < 0.9 ? "auto" : "none";

        /* the words keep the size they have: only the card around them scales */
        const label = labelRefs.current[i];
        if (label) {
          label.style.transform = `scale(${(1 / scale).toFixed(4)})`;
          /* the deck dimmed the words on the films waiting behind */
          label.style.opacity = rank > 0 ? (1 - 0.45 * rank).toFixed(2) : "1";
        }

        /* a film runs while it is on the stage, waiting ones included */
        const video = card.querySelector("video");
        if (video) {
          const on = opacity > 0.02;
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
        <p className="fs-tag">
          <span className="fs-tag-lead">
            {lang === "ar" ? "حاجات صغيرة .. بس بتفرّح أوي!" : "Little Things, Big Smiles!"}
          </span>
          <span className="fs-tag-line">
            {lang === "ar"
              ? "كل قطعة معمولة بإيدينا وبحب، عشان تضيف لمسة حلوة وتفرّحك في تفاصيل يومك."
              : "Handmade with love, just to add a little extra joy to your everyday moments."}
          </span>
        </p>
        <Link
          to="/shop"
          className={`fs-tag-btn rounded-full px-5 py-2.5 text-sm font-bold ${
            season.active ? "xmas-btn" : "bg-ink text-cream"
          }`}
        >
          {lang === "ar" ? "اكتشفوا مجموعتنا" : "Explore Our Collection"}
          <Heart className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="fs-frame" ref={frameRef}>
        {list.map((film, i) => {
          const label = filmLabel(film, lang);
          return (
            <article
              key={film.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="fs-card"
              style={{ transform: `translate(-50%, -50%) scale(${MAX_BASE})`, opacity: 1 }}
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
                style={{ transform: `scale(${(1 / MAX_BASE).toFixed(4)})` }}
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
