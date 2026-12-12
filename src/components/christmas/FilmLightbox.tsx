import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { asset } from "@/lib/asset";
import { filmLabel, type HeroFilm } from "@/components/christmas/heroFilms";
import { useLang } from "@/lib/i18n";

/** where the tapped card was on screen, and where its film had got to */
export type FilmOrigin = {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: string;
  time: number;
};

const OPEN_MS = 520;
const CLOSE_MS = 380;
const OPEN_EASE = "cubic-bezier(0.22, 0.8, 0.25, 1)";
const CLOSE_EASE = "cubic-bezier(0.4, 0, 0.6, 1)";
const RADIUS_OPEN = "clamp(12px, 1.4vw, 20px)";

function reduced() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * One film, opened: the film whole and playing, with the page behind it blurred
 * rather than dimmed, and the film sitting above that blur.
 *
 * The frame is the card's own frame growing: it starts exactly where the tapped
 * card sat, at the card's size and corner, and grows to fill the screen while
 * the film keeps running from the moment the card had reached. Closing plays it
 * back into the card. Both are measured from the card's real box, so the film
 * never jumps between the two.
 *
 * Anything closes it: the film itself, the backdrop, the close control, or
 * Escape. The page underneath cannot scroll while it is open, and the deck stops
 * taking gestures. If the video fails to load the poster stands in for it, and if
 * that fails too the panel still closes, so nothing can leave the page stuck.
 */
export function FilmLightbox({
  film,
  origin,
  onClose,
}: {
  film: HeroFilm | null;
  origin: FilmOrigin | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const { lang } = useLang();
  const closing = useRef(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  useEffect(() => {
    if (!film) return;
    setVideoFailed(false);
    setPosterFailed(false);
    closing.current = false;
    const body = document.body;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    // blur the page itself rather than relying on backdrop-filter alone: this
    // renders the same in every browser and cannot leave a dimmed page instead
    body.classList.add("film-lb-open");
    const focus = window.setTimeout(() => closeRef.current?.focus(), 40);
    return () => {
      body.classList.remove("film-lb-open");
      body.style.overflow = prevOverflow;
      window.clearTimeout(focus);
    };
  }, [film]);

  // the film carries on from where the card had got to, rather than restarting
  useEffect(() => {
    if (!film) return;
    const video = videoRef.current;
    if (!video) return;
    const start = origin?.time ?? 0;
    const seek = () => {
      if (start > 0.05) {
        try {
          video.currentTime = start % (video.duration || start + 1);
        } catch {
          /* a seek outside the clip simply leaves it at the start */
        }
      }
      const started = video.play();
      if (started && typeof started.catch === "function") started.catch(() => {});
    };
    if (video.readyState >= 1) seek();
    else video.addEventListener("loadedmetadata", seek, { once: true });
    return () => video.removeEventListener("loadedmetadata", seek);
  }, [film, origin]);

  // the card's frame grows into the film: measured from the card's own box
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!film || !origin || !frame || reduced()) return;
    const target = frame.getBoundingClientRect();
    if (!target.width || !target.height) return;
    const dx = origin.left + origin.width / 2 - (target.left + target.width / 2);
    const dy = origin.top + origin.height / 2 - (target.top + target.height / 2);
    const sx = origin.width / target.width;
    const sy = origin.height / target.height;
    const anim = frame.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
          borderRadius: origin.radius,
          boxShadow: "0 10px 26px rgb(0 0 0 / 24%)",
        },
        { transform: "translate(0px, 0px) scale(1, 1)", borderRadius: RADIUS_OPEN, boxShadow: "0 28px 70px rgb(0 0 0 / 38%)" },
      ],
      { duration: OPEN_MS, easing: OPEN_EASE },
    );
    return () => anim.cancel();
  }, [film, origin]);

  const requestClose = useCallback(() => {
    if (closing.current) return;
    const frame = frameRef.current;
    if (!film || !origin || !frame || reduced()) {
      onClose();
      return;
    }
    closing.current = true;
    const target = frame.getBoundingClientRect();
    if (!target.width || !target.height) {
      onClose();
      return;
    }
    const dx = origin.left + origin.width / 2 - (target.left + target.width / 2);
    const dy = origin.top + origin.height / 2 - (target.top + target.height / 2);
    const sx = origin.width / target.width;
    const sy = origin.height / target.height;
    // the page sharpens as the film shrinks back into its card
    document.body.classList.remove("film-lb-open");
    const back = frame.animate(
      [
        { transform: "translate(0px, 0px) scale(1, 1)", borderRadius: RADIUS_OPEN },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
          borderRadius: origin.radius,
        },
      ],
      { duration: CLOSE_MS, easing: CLOSE_EASE, fill: "forwards" },
    );
    const shell = shellRef.current;
    if (shell) shell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE_MS, easing: CLOSE_EASE, fill: "forwards" });
    back.onfinish = () => onClose();
    window.setTimeout(() => onClose(), CLOSE_MS + 160);
  }, [film, origin, onClose]);

  useEffect(() => {
    if (!film) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [film, requestClose]);

  if (!film) return null;

  /* the label the visitor reads, in the language the site is in */
  const label = filmLabel(film, lang);
  const trimStyle = film.trim
    ? ({ "--film-trim": `${(film.trim * 100).toFixed(2)}%` } as React.CSSProperties)
    : undefined;

  return createPortal(
    <div
      className="film-lb"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={requestClose}
      ref={shellRef}
    >
      <button ref={closeRef} type="button" className="film-lb__close" onClick={requestClose} aria-label="Close the film">
        <X className="h-5 w-5" />
      </button>

      <div className="film-lb__stage">
        <div className="film-lb__frame" ref={frameRef}>
          {videoFailed ? (
            posterFailed ? (
              <div className="film-lb__fallback">{label}</div>
            ) : (
              <img
                data-trim={film.trim ? "1" : undefined}
                style={trimStyle}
                src={asset(film.poster)}
                alt={label}
                onError={() => setPosterFailed(true)}
              />
            )
          ) : (
            <video
              ref={videoRef}
              data-trim={film.trim ? "1" : undefined}
              style={trimStyle}
              src={asset(film.src)}
              poster={asset(film.poster)}
              autoPlay
              loop
              muted
              playsInline
              controls={false}
              disablePictureInPicture
              preload="auto"
              onError={() => setVideoFailed(true)}
              aria-label={label}
            />
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
