import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import type { Product } from "@/data/products";
import { useLang } from "@/lib/i18n";
import { BOW_FRAMES } from "@/lib/bows";
import { useSeason } from "@/lib/season";

/** The small red sparkles from her reference, kept to three so they read as a detail. */
function Sparkle({ style }: { style: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden className="xmas-bow-sparkle absolute" style={style}>
      <path d="M6 0 7.3 4.7 12 6 7.3 7.3 6 12 4.7 7.3 0 6 4.7 4.7Z" fill="#df4432" />
    </svg>
  );
}

/** The bow that sits on a product card, over the top edge of the photo. */
export function BowMark() {
  return (
    <>
      {/* two velvet ribbons straight across the photo, edge to edge, with the bow tied on the top one */}
      <span className="xmas-ribbon xmas-ribbon--a" aria-hidden />
      <span className="xmas-ribbon xmas-ribbon--b" aria-hidden />
      <span className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center" aria-hidden>
        <span className="xmas-bow-card relative block">
          <img src={BOW_FRAMES[0]} alt="" className="block w-full" />
          <Sparkle style={{ left: "-4%", top: "4%", width: 12, height: 12 }} />
          <Sparkle style={{ right: "-1%", top: "-2%", width: 10, height: 10, animationDelay: "0.9s" }} />
          <Sparkle style={{ right: "16%", bottom: "0%", width: 9, height: 9, animationDelay: "1.7s" }} />
        </span>
      </span>
    </>
  );
}

/**
 * Tapping a bowed photo: the bow comes untied through the five stages, then the
 * product grows to fill the panel with its name and price.
 */
export function BowQuickView({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const { lang, t } = useLang();
  const { active: seasonOn } = useSeason();
  const ar = lang === "ar";
  const [frame, setFrame] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setFrame(BOW_FRAMES.length - 1);
      setRevealed(true);
      return;
    }
    setFrame(0);
    setRevealed(false);
    // a short hold on the tied bow, then one stage every 170ms, then the product grows
    const HOLD = 80;
    const STEP = 170;
    const timers = BOW_FRAMES.slice(1).map((_, i) =>
      window.setTimeout(() => setFrame(i + 1), HOLD + (i + 1) * STEP),
    );
    const done = window.setTimeout(() => setRevealed(true), HOLD + BOW_FRAMES.length * STEP + 90);
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(done);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const name = ar ? product.nameAr : product.name;
  const desc = ar ? product.descAr : product.desc;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/55 backdrop-blur-[2px] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={name}
      onClick={onClose}
    >
      <div
        className="xmas-quickview max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-t-[2rem] bg-cream p-4 pb-6 shadow-pop sm:rounded-[2rem] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-[1.5rem] bg-pink/15">
          <img
            src={product.images[0]}
            alt={name}
            className={`h-full w-full object-cover transition-all duration-500 ${
              revealed ? "scale-100 opacity-100" : "scale-[0.88] opacity-40"
            }`}
          />
          <div
            className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-300 ${
              revealed ? "opacity-0" : "opacity-100"
            }`}
          >
            <img
              src={BOW_FRAMES[frame]}
              alt=""
              className="max-h-[60%] max-w-[84%] object-contain drop-shadow-[0_12px_20px_rgba(60,8,14,0.35)]"
            />
          </div>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl leading-tight">{name}</h3>
            <p className="mt-1 font-display text-lg text-orange">
              {product.price} <span className="text-sm text-ink-soft">{t("p.egp")}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ar ? "إغلاق" : "Close"}
            className="rounded-full bg-ink/5 p-2 text-ink transition-colors hover:bg-ink/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{desc}</p>
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          className={`mt-4 block rounded-full px-6 py-3 text-center font-bold ${
            seasonOn ? "xmas-btn" : "bg-ink text-cream"
          }`}
        >
          {ar ? "شوف الهدية كاملة" : "See the full gift"}
        </Link>
      </div>
    </div>,
    document.body,
  );
}
