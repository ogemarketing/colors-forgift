import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { HeroWord } from "@/components/christmas/HeroWord";
import { filmLabel, pickHeroFilms, type HeroFilm } from "@/components/christmas/heroFilms";
import { useLang } from "@/lib/i18n";
import { FilmLightbox, type FilmOrigin } from "@/components/christmas/FilmLightbox";

/**
 * The hero deck from her reference: films stacked as a staircase, the front
 * card widest and lowest, each card behind it inset and lifted so only a strip
 * of it shows, one word in the top-left of every card.
 *
 * One gesture moves exactly one card. A wheel has to travel 75px before it
 * counts, then input is ignored for 900ms so a trackpad flick cannot fire three
 * steps; a swipe has to travel 40px. While there is a card left to advance to,
 * the gesture is taken and the page stays put; once the last card is at the
 * front the hero stops taking input and the page scrolls on normally.
 *
 * The deck shows three films picked at random from the full list once per visit
 * (see pickHeroFilms). The pick happens in the browser after mount, never in the
 * server render, and it is held for the page load, so the three never change
 * under the visitor mid-scroll. The deck's own frame is in the server HTML and
 * its entrance animation covers the moment before the pick lands.
 */

const STEP_MS = 620;
const LOCK_MS = 900;
const WHEEL_THRESHOLD = 75;
const SWIPE_THRESHOLD = 40;

function rankOf(i: number, active: number) {
  const rank = i - active;
  if (rank === 0) return "front";
  if (rank === 1) return "b1";
  if (rank === 2) return "b2";
  return "off";
}

export function FilmStack() {
  const { lang } = useLang();
  const [films, setFilms] = useState<HeroFilm[] | null>(null);
  const [active, setActive] = useState(0);
  const [openFilm, setOpenFilm] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(0);
  const acc = useRef(0);
  const lock = useRef(0);
  const touchY = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const openOrigin = useRef<FilmOrigin | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const list = films ?? [];
  const last = list.length - 1;
  activeRef.current = active;

  useEffect(() => {
    setFilms(pickHeroFilms());
  }, []);

  /* the card's own box on screen (the part the deck does not clip) and how far
     into its film it had got, so the lightbox can grow out of exactly there */
  const openCard = useCallback((i: number) => {
    const card = cardRefs.current[i];
    const deck = deckRef.current;
    if (card) {
      const r = card.getBoundingClientRect();
      const d = deck?.getBoundingClientRect();
      const left = d ? Math.max(r.left, d.left) : r.left;
      const top = d ? Math.max(r.top, d.top) : r.top;
      const right = d ? Math.min(r.right, d.right) : r.right;
      const bottom = d ? Math.min(r.bottom, d.bottom) : r.bottom;
      const video = card.querySelector("video");
      openOrigin.current = {
        left,
        top,
        width: Math.max(1, right - left),
        height: Math.max(1, bottom - top),
        radius: window.getComputedStyle(card).borderTopLeftRadius || "20px",
        time: video?.currentTime ?? 0,
      };
    } else {
      openOrigin.current = null;
    }
    setOpenFilm(i);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      const now = performance.now();
      if (now < lock.current) return false;
      const next = activeRef.current + dir;
      if (next < 0 || next > last) return false;
      lock.current = now + LOCK_MS;
      activeRef.current = next;
      setActive(next);
      return true;
    },
    [last],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (openFilm !== null) return;
      if (e.ctrlKey || Math.abs(e.deltaY) < 2) return;
      // normal direction: a downward gesture advances the deck
      const dir: 1 | -1 = e.deltaY > 0 ? 1 : -1;
      const next = activeRef.current + dir;
      // nothing left to step to: hand the gesture back to the page
      if (next < 0 || next > last) {
        acc.current = 0;
        return;
      }
      e.preventDefault();
      acc.current += e.deltaY;
      if (Math.abs(acc.current) < WHEEL_THRESHOLD) return;
      if (step(dir)) acc.current = 0;
    };

    const onTouchStart = (e: TouchEvent) => {
      touchY.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (openFilm !== null) return;
      if (touchY.current === null) return;
      const y = e.touches[0]?.clientY;
      if (y === undefined) return;
      const dy = touchY.current - y;
      // normal direction: a swipe up advances the deck
      const dir: 1 | -1 = dy > 0 ? 1 : -1;
      const next = activeRef.current + dir;
      if (next < 0 || next > last) return;
      e.preventDefault();
      if (Math.abs(dy) < SWIPE_THRESHOLD) return;
      if (step(dir)) touchY.current = y;
    };

    const onTouchEnd = () => {
      touchY.current = null;
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [last, step, openFilm]);

  /* each card's film runs while that card is actually on screen and rests when
     it is not, so a card that steps in starts from its first frame instead of
     arriving mid-loop */
  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
    if (!cards.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target.querySelector("video");
          if (!video) continue;
          if (entry.isIntersecting) {
            const started = video.play();
            if (started && typeof started.catch === "function") started.catch(() => {});
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.35 },
    );
    cards.forEach((card) => io.observe(card));
    return () => io.disconnect();
  }, [list.length]);

  /* the whole stack leans a couple of degrees with the pointer: depth the page
     does not give it. Touch and reduced-motion visitors get none of it. */
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.style.setProperty("--fs-tilt-y", `${(x * 5).toFixed(2)}deg`);
    stage.style.setProperty("--fs-tilt-x", `${(-y * 4).toFixed(2)}deg`);
  };

  const onPointerLeave = () => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty("--fs-tilt-y", "0deg");
    stage.style.setProperty("--fs-tilt-x", "0deg");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (openFilm !== null) return;
      if (e.key !== "ArrowDown" && e.key !== "PageDown" && e.key !== "ArrowUp" && e.key !== "PageUp") return;
      const el = rootRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 120 || r.top > window.innerHeight - 120) return;
      const dir: 1 | -1 = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : -1;
      if (step(dir)) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, openFilm]);

  return (
    <div className="fs" ref={rootRef}>
      {/* the wordmark alone, centred above the deck: the site header is the only
          bar on the page, so the hero carries no nav of its own */}
      <HeroWord className="fs-word" />
      <div
        className="fs-deck"
        ref={deckRef}
        style={{ "--fs-step": `${STEP_MS}ms` } as React.CSSProperties}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div className="fs-stage" ref={stageRef}>
        {list.map((film, i) => {
          const rank = rankOf(i, active);
          const label = filmLabel(film, lang);
          return (
            <article
              key={film.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={`fs-card is-${rank}`}
              onClick={rank === "front" ? () => openCard(i) : undefined}
              onKeyDown={
                rank === "front"
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openCard(i);
                      }
                    }
                  : undefined
              }
              role={rank === "front" ? "button" : undefined}
              tabIndex={rank === "front" ? 0 : undefined}
              aria-label={
                rank === "front" && label
                  ? lang === "ar"
                    ? `افتح الفيلم: ${label}`
                    : `Open the film: ${label}`
                  : undefined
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
                autoPlay={rank === "front" || rank === "b1"}
                muted
                loop
                playsInline
                preload={rank === "off" ? "none" : "metadata"}
              />
              <span className="fs-label">{label}</span>
            </article>
          );
        })}
        </div>
      </div>

      <FilmLightbox
        film={openFilm === null ? null : list[openFilm] ?? null}
        origin={openOrigin.current}
        onClose={() => setOpenFilm(null)}
      />
    </div>
  );
}
