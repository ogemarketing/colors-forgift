import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { asset } from "@/lib/asset";
import type { HeroFilm } from "@/components/christmas/heroFilms";

/**
 * One film, opened: the film whole and playing, with the page behind it blurred
 * rather than dimmed, and the film sitting above that blur.
 *
 * Anything closes it: the film itself, the backdrop, the close control, or
 * Escape. The page underneath cannot scroll while it is open, and the deck stops
 * taking gestures. If the video fails to load the poster stands in for it, and if
 * that fails too the panel still closes, so nothing can leave the page stuck.
 */
export function FilmLightbox({ film, onClose }: { film: HeroFilm | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  useEffect(() => {
    if (!film) return;
    setVideoFailed(false);
    setPosterFailed(false);
    const body = document.body;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    // blur the page itself rather than relying on backdrop-filter alone: this
    // renders the same in every browser and cannot leave a dimmed page instead
    body.classList.add("film-lb-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const focus = window.setTimeout(() => closeRef.current?.focus(), 40);
    return () => {
      body.classList.remove("film-lb-open");
      body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focus);
    };
  }, [film, onClose]);

  if (!film) return null;

  return createPortal(
    <div className="film-lb" role="dialog" aria-modal="true" aria-label={film.label} onClick={onClose}>
      <button ref={closeRef} type="button" className="film-lb__close" onClick={onClose} aria-label="Close the film">
        <X className="h-5 w-5" />
      </button>

      <div className="film-lb__stage">
        {videoFailed ? (
          posterFailed ? (
            <div className="film-lb__fallback">{film.label}</div>
          ) : (
            <img src={asset(film.poster)} alt={film.label} onError={() => setPosterFailed(true)} />
          )
        ) : (
          <video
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
            aria-label={film.label}
          />
        )}
      </div>
    </div>,
    document.body,
  );
}
