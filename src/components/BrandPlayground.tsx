import { useLang } from "@/lib/i18n";
import { Butterfly } from "@/components/Butterfly";

/**
 * Animated brand composition derived from the "Unique Pieces" artwork:
 * giant orange letters drifting on lavender, white doodle butterflies,
 * lime rings, pink dots, a scrolling word grid and a yellow scallop edge.
 */
const LETTERS = ["C", "o", "l", "o", "r", "s"];

const RINGS = [
  { top: "12%", left: "6%", size: 34, delay: 0 },
  { top: "70%", left: "14%", size: 22, delay: 1.2 },
  { top: "20%", left: "48%", size: 28, delay: 0.5 },
  { top: "62%", left: "70%", size: 40, delay: 2 },
  { top: "10%", left: "88%", size: 20, delay: 1.6 },
  { top: "80%", left: "42%", size: 26, delay: 0.8 },
];

const DOTS = [
  { top: "18%", left: "24%", size: 18, delay: 0.3 },
  { top: "76%", left: "58%", size: 26, delay: 1.1 },
  { top: "36%", left: "80%", size: 14, delay: 1.9 },
  { top: "58%", left: "5%", size: 22, delay: 0.6 },
];

const FLIES = [
  { top: "8%", left: "30%", size: 44, delay: 0, v: 1 as const },
  { top: "26%", left: "66%", size: 34, delay: 1.3, v: 2 as const },
  { top: "66%", left: "26%", size: 38, delay: 0.7, v: 1 as const },
  { top: "72%", left: "82%", size: 30, delay: 2.1, v: 2 as const },
  { top: "44%", left: "10%", size: 26, delay: 1.7, v: 1 as const },
  { top: "14%", left: "92%", size: 24, delay: 0.4, v: 2 as const },
];

export function BrandPlayground() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const words = ar
    ? ["قطع فريدة", "بالإيد", "بحب", "من غير تكرار"]
    : ["Unique pieces", "Made by hand", "With love", "Never twice"];

  return (
    <section
      aria-label="Colors brand playground"
      className="relative isolate overflow-hidden bg-lavender text-cream"
      style={{ minHeight: "min(88vh, 720px)" }}
    >
      {/* moving grid */}
      <div className="playground-grid pointer-events-none absolute inset-0 opacity-[0.28]" aria-hidden="true" />

      {/* giant letters */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <div className="flex select-none items-end gap-[0.02em] font-display font-bold leading-none text-orange text-[34vw] sm:text-[24vw]">
          {LETTERS.map((ch, i) => (
            <span
              key={i}
              className="playground-letter inline-block"
              style={{
                animationDelay: `${i * 0.35}s`,
                transform: `rotate(${(i % 2 ? -1 : 1) * (6 + i * 2)}deg) translateY(${i % 2 ? "0.06em" : "-0.04em"})`,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>

      {/* rings */}
      {RINGS.map((r, i) => (
        <span
          key={`r${i}`}
          aria-hidden="true"
          className="playground-ring pointer-events-none absolute rounded-full border-[3px] border-lime"
          style={{ top: r.top, left: r.left, width: r.size, height: r.size, animationDelay: `${r.delay}s` }}
        />
      ))}

      {/* pink dots */}
      {DOTS.map((d, i) => (
        <span
          key={`d${i}`}
          aria-hidden="true"
          className="playground-dot pointer-events-none absolute rounded-full bg-pink"
          style={{ top: d.top, left: d.left, width: d.size, height: d.size, animationDelay: `${d.delay}s` }}
        />
      ))}

      {/* white doodle butterflies */}
      {FLIES.map((f, i) => (
        <Butterfly
          key={`f${i}`}
          variant={f.v}
          className="playground-fly pointer-events-none absolute text-cream"
          style={{ top: f.top, left: f.left, width: f.size, animationDelay: `${f.delay}s` }}
        />
      ))}

      {/* overlapping white word grid */}
      <div className="relative z-10 mx-auto grid h-full max-w-7xl grid-cols-2 gap-x-4 gap-y-10 px-4 py-20 sm:px-6 sm:py-28 md:grid-cols-4 md:gap-y-0 md:py-40">
        {words.map((w, i) => (
          <p
            key={w}
            className={`playground-word display-huge text-3xl uppercase drop-shadow-[0_3px_0_rgba(0,0,0,0.08)] sm:text-4xl lg:text-5xl ${
              i % 2 ? "self-end text-end" : "self-start"
            } ${i === 1 ? "md:translate-y-24" : ""} ${i === 2 ? "md:-translate-y-6" : ""} ${i === 3 ? "md:translate-y-40" : ""}`}
            style={{ animationDelay: `${i * 0.5}s` }}
          >
            {w}
          </p>
        ))}
      </div>

      {/* marquee strip */}
      <div className="absolute inset-x-0 bottom-16 z-10 overflow-hidden border-y-2 border-cream/60 bg-orange/90 py-2" aria-hidden="true">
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
      <div className="playground-scallop pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16" aria-hidden="true" />
    </section>
  );
}
