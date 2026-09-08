import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { Butterfly } from "@/components/Butterfly";
import { site } from "@/data/site";

/**
 * Scroll-driven hero built from the Colors "unique pieces" artwork:
 * mauve field, the real Colors wordmark, drifting circles and butterflies
 * layered at different parallax depths.
 */

const CIRCLES = [
  { top: 12, left: 7, size: 46, color: "var(--lime)", depth: 0.9, dir: -1, ring: true },
  { top: 68, left: 12, size: 26, color: "var(--pink)", depth: 1.6, dir: 1 },
  { top: 24, left: 44, size: 34, color: "var(--yellow)", depth: 0.5, dir: 1 },
  { top: 58, left: 72, size: 54, color: "var(--lime)", depth: 1.3, dir: -1, ring: true },
  { top: 14, left: 86, size: 22, color: "var(--pink)", depth: 2.1, dir: 1 },
  { top: 82, left: 40, size: 30, color: "var(--orange)", depth: 0.8, dir: -1 },
  { top: 40, left: 24, size: 18, color: "var(--cream)", depth: 2.4, dir: 1 },
  { top: 34, left: 62, size: 24, color: "var(--pink)", depth: 1.1, dir: -1 },
  { top: 76, left: 88, size: 38, color: "var(--yellow)", depth: 1.8, dir: 1, ring: true },
  { top: 50, left: 4, size: 20, color: "var(--lime)", depth: 2.6, dir: -1 },
];

const FLIES = [
  { top: 10, left: 28, size: 52, depth: 1.2, dir: 1, v: 1 as const, spin: 18 },
  { top: 30, left: 68, size: 38, depth: 2.0, dir: -1, v: 2 as const, spin: -24 },
  { top: 64, left: 22, size: 44, depth: 0.7, dir: 1, v: 1 as const, spin: -14 },
  { top: 74, left: 80, size: 34, depth: 1.7, dir: -1, v: 2 as const, spin: 22 },
  { top: 46, left: 52, size: 28, depth: 2.6, dir: 1, v: 3 as const, spin: 30 },
  { top: 18, left: 92, size: 26, depth: 1.4, dir: -1, v: 1 as const, spin: -20 },
];

export function HeroPlayground() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const ref = useRef<HTMLElement>(null);
  const [p, setP] = useState(0); // 0 -> 1 as the hero scrolls out

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const raw = -r.top / Math.max(r.height, 1);
      setP(Math.min(1, Math.max(0, raw)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // eased progress for buttery motion
  const e = 1 - Math.pow(1 - p, 2);

  const tagline = ar ? "قطع فريدة" : "unique pieces";

  return (
    <section
      ref={ref}
      aria-label="Colors"
      className="relative isolate overflow-hidden bg-lavender"
      style={{ minHeight: "min(100svh, 860px)" }}
    >
      {/* drifting grid, deepest layer */}
      <div
        className="playground-grid pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{ opacity: 0.22 * (1 - e * 0.7), transform: `translate3d(0, ${e * 40}px, 0) scale(${1 + e * 0.08})` }}
      />

      {/* circles */}
      {CIRCLES.map((c, i) => (
        <span
          key={`c${i}`}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full will-change-transform"
          style={{
            top: `${c.top}%`,
            left: `${c.left}%`,
            width: c.size,
            height: c.size,
            background: c.ring ? "transparent" : c.color,
            border: c.ring ? `3px solid ${c.color}` : undefined,
            opacity: 0.95 - e * 0.35 * c.depth * 0.4,
            filter: `blur(${Math.min(4, e * c.depth * 1.6)}px)`,
            transform: `translate3d(${c.dir * e * 90 * c.depth}px, ${-e * 160 * c.depth}px, 0) rotate(${c.dir * e * 180}deg) scale(${1 + e * 0.5 * c.depth * 0.4})`,
            transition: "opacity 120ms linear",
            animation: `dot-pop ${3 + (i % 4)}s ease-in-out ${i * 0.3}s infinite`,
          }}
        />
      ))}

      {/* butterflies */}
      {FLIES.map((f, i) => (
        <span
          key={`f${i}`}
          aria-hidden="true"
          className="pointer-events-none absolute will-change-transform"
          style={{
            top: `${f.top}%`,
            left: `${f.left}%`,
            transform: `translate3d(${f.dir * e * 130 * f.depth}px, ${-e * 200 * f.depth}px, 0) rotate(${e * f.spin}deg) scale(${1 + e * 0.3})`,
            opacity: 1 - e * 0.5,
            filter: `blur(${Math.min(3, Math.max(0, (f.depth - 1.5) * e * 2))}px)`,
          }}
        >
          <Butterfly
            variant={f.v}
            className="animate-flutter text-cream"
            style={{ width: f.size, animationDelay: `${i * 0.7}s`, animationDuration: `${6 + (i % 3)}s` }}
          />
        </span>
      ))}

      {/* wordmark + tagline */}
      <div className="relative z-10 flex min-h-[inherit] flex-col items-center justify-center px-4 py-24 text-center">
        <img
          src={site.logoUrl}
          alt="Colors"
          className="w-[86vw] max-w-3xl select-none will-change-transform"
          style={{
            transform: `translate3d(0, ${-e * 60}px, 0) scale(${1 - e * 0.12})`,
            opacity: 1 - e * 0.35,
            filter: `drop-shadow(0 18px 30px oklch(0.3 0.08 300 / 35%))`,
          }}
        />
        <p
          className="mt-6 font-display text-xl font-bold uppercase tracking-[0.4em] text-cream sm:text-3xl"
          style={{
            transform: `translate3d(0, ${-e * 110}px, 0)`,
            opacity: 1 - e * 0.8,
            letterSpacing: `${0.4 + e * 0.25}em`,
          }}
        >
          {tagline}
        </p>
      </div>

      {/* marquee strip */}
      <div
        className="absolute inset-x-0 bottom-16 z-10 overflow-hidden border-y-2 border-cream/60 bg-orange/90 py-2"
        aria-hidden="true"
        style={{ transform: `translate3d(0, ${e * 90}px, 0)`, opacity: 1 - e * 0.6 }}
      >
        <div className="flex w-max animate-marquee gap-10 font-display text-sm font-bold uppercase tracking-[0.3em] text-cream">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="flex items-center gap-10">
              Colors <Butterfly variant={3} className="h-4 w-4" /> Unique pieces
              <Butterfly variant={1} className="h-4 w-4" />
            </span>
          ))}
        </div>
      </div>

      {/* yellow scallop edge */}
      <div
        className="playground-scallop pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16"
        aria-hidden="true"
        style={{ transform: `translate3d(0, ${e * 30}px, 0)` }}
      />
    </section>
  );
}
