import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useIsMobile } from "@/hooks/use-mobile";
import { Butterfly } from "@/components/Butterfly";
import { asset } from "@/lib/asset";

import v1 from "@/assets/hero01.mp4.asset.json";
import v2 from "@/assets/hero02.mp4.asset.json";
import v3 from "@/assets/hero03.mp4.asset.json";
import v4 from "@/assets/hero04.mp4.asset.json";
import v5 from "@/assets/hero05.mp4.asset.json";

/**
 * Cinematic scroll-driven product stage: five short product films living on one
 * 3D stage. Scroll moves the ring forward, an idle timer keeps it drifting, and
 * the cursor adds a whisper of parallax.
 */

const CLIPS = [
  { src: asset(v1.url), en: "Custom Gifts", ar: "هدايا مخصوصة", portrait: false },
  { src: asset(v2.url), en: "By Person", ar: "حسب الشخص", portrait: false },
  { src: asset(v3.url), en: "By Vibe", ar: "حسب الشخصية", portrait: false },
  { src: asset(v4.url), en: "By Occasion", ar: "حسب المناسبة", portrait: true },
  { src: asset(v5.url), en: "Made by Hand", ar: "شغل إيد", portrait: true },
];

const N = CLIPS.length;

/** shortest signed distance on the ring, in [-N/2, N/2] */
function wrap(d: number) {
  let x = d % N;
  if (x > N / 2) x -= N;
  if (x < -N / 2) x += N;
  return x;
}

export function HeroStage() {
  const { lang } = useLang();
  const isMobile = useIsMobile();
  const ar = lang === "ar";
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [pos, setPos] = useState(0); // continuous ring position
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [reduced, setReduced] = useState(false);

  const scrollPos = useRef(0);
  const autoPos = useRef(0);
  const lastInteract = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    let raf = 0;
    let prev = performance.now();

    const readScroll = () => {
      const el = wrapRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const travel = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / travel));
      const next = p * (N - 1);
      if (Math.abs(next - scrollPos.current) > 0.001) lastInteract.current = performance.now();
      scrollPos.current = next;
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - prev);
      prev = now;
      // idle auto-drift: one clip roughly every 4s, only when the user is still
      if (!reduced && now - lastInteract.current > 2200) {
        autoPos.current += dt / 4000;
      }
      const target = scrollPos.current + autoPos.current;
      setPos((cur) => cur + (target - cur) * (reduced ? 1 : 0.06));
      raf = requestAnimationFrame(tick);
    };

    readScroll();
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const active = ((Math.round(pos) % N) + N) % N;

  const onMove = (e: React.MouseEvent) => {
    if (reduced) return;
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setMouse({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };

  const cards = useMemo(() => CLIPS.map((c, i) => ({ ...c, i })), []);

  return (
    <div ref={wrapRef} className="relative" style={{ height: "300svh" }}>
      <section
        className="sticky top-0 flex h-svh flex-col overflow-hidden bg-cream"
        aria-label="Colors product showcase"
        onMouseMove={onMove}
        onMouseLeave={() => setMouse({ x: 0, y: 0 })}
      >
        <div
          className="pointer-events-none absolute -start-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-30 blur-3xl"
          style={{ background: "var(--gradient-logo)" }}
          aria-hidden="true"
        />
        <Butterfly className="pointer-events-none absolute end-10 top-24 h-14 w-14 text-ink/10 animate-float-soft" />

        {/* copy */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-24 sm:px-6 sm:pt-28">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange">
                {ar ? "أكتر من مجرد هدية" : "More Than Gifts"}
              </p>
              <h1 className="mt-3 display-huge text-4xl leading-[0.95] sm:text-6xl lg:text-7xl">
                {ar ? (
                  <>
                    لاقي الهدية المظبوطة
                    <br />
                    <span className="text-orange">لكل شخص ومناسبة.</span>
                  </>
                ) : (
                  <>
                    Find the perfect gift
                    <br />
                    for every vibe,
                    <br />
                    <span className="text-orange">person and occasion.</span>
                  </>
                )}
              </h1>
            </div>
            <div className="flex flex-col gap-4 lg:items-end lg:text-end">
              <p className="max-w-xs text-sm text-ink-soft">
                {ar
                  ? "هدايا هاند ميد للناس واللحظات اللي بتفرق."
                  : "Thoughtful handmade gifts for the people, moments and moods that matter."}
              </p>
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-ink/30" aria-hidden="true" />
                <span className="flex items-center gap-1 font-display text-sm tabular-nums tracking-[0.2em]">
                  {/* number rolls instead of snapping */}
                  <span className="relative block h-5 w-6 overflow-hidden" aria-hidden="true">
                    <span
                      className="absolute inset-x-0 top-0 block"
                      style={{
                        transform: `translateY(${-active * 1.25}rem)`,
                        transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    >
                      {CLIPS.map((_, i) => (
                        <span key={i} className="block h-5 leading-5">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="sr-only">{active + 1}</span>/ {String(N).padStart(2, "0")}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link
                  to="/gift-finder"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-cream transition-transform hover:-translate-y-0.5"
                >
                  {ar ? "دوّر على هديته" : "Find Their Gift"} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-3 text-sm font-bold hover:bg-ink hover:text-cream"
                >
                  {ar ? "اتفرج على المتجر" : "Shop Colors"}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* stage */}
        <div
          ref={stageRef}
          className="relative z-10 min-h-0 flex-1"
          style={{ perspective: "1400px", perspectiveOrigin: "50% 45%" }}
        >
          {cards.map((c) => {
            const d = wrap(c.i - pos);
            const a = Math.abs(d);
            const near = a < 1.6;
            // mobile: the stack travels vertically, neighbours peek above/below
            const x = isMobile ? Math.sin(d * 0.9) * 22 : Math.sin(d * 0.85) * 62; // % of stage
            const y = isMobile ? d * 46 : Math.abs(Math.sin(d * 0.5)) * 6;
            const z = isMobile ? -a * 240 : -a * 340;
            const scale = Math.max(0.4, 1 - a * (isMobile ? 0.3 : 0.26));
            const opacity = Math.max(0, 1 - a * (isMobile ? 0.55 : 0.42));
            const rotY = isMobile ? -d * 6 : -d * 16;
            const rotZ = d * (isMobile ? 1.5 : 2.5);
            const mx = near && !isMobile ? mouse.x * (18 - a * 8) : 0;
            const my = near && !isMobile ? mouse.y * (12 - a * 6) : 0;

            return (
              <div
                key={c.i}
                className="pointer-events-none absolute left-1/2 top-1/2 will-change-transform"
                style={{
                  width: isMobile
                    ? c.portrait
                      ? "min(56vw, 260px)"
                      : "min(84vw, 400px)"
                    : c.portrait
                      ? "min(38vw, 300px)"
                      : "min(72vw, 720px)",
                  transform: `translate(-50%, -50%) translate3d(calc(${x}% + ${mx}px), calc(${y}% + ${my}px), ${z}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})`,
                  opacity,
                  zIndex: Math.round(100 - a * 10),
                  transition: reduced ? "transform 600ms ease, opacity 600ms ease" : undefined,
                }}
              >
                <div
                  className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink/10 shadow-[0_40px_80px_-40px_oklch(0.25_0.05_300/45%)]"
                  style={{ background: "var(--gradient-logo)" }}
                >
                  <video
                    src={c.src}
                    muted
                    loop
                    playsInline
                    autoPlay={c.i < 2}
                    preload={c.i < 2 ? "auto" : "metadata"}
                    ref={(el) => {
                      if (!el) return;
                      if (near) void el.play().catch(() => {});
                      else el.pause();
                    }}
                    className={`w-full object-cover ${c.portrait ? "aspect-[9/16]" : "aspect-video"}`}
                  />
                  <div className="absolute inset-x-0 top-0 flex items-center gap-3 p-4 text-[0.7rem] font-bold uppercase tracking-[0.25em] text-cream mix-blend-difference">
                    <span className="tabular-nums">{String(c.i + 1).padStart(2, "0")}</span>
                    <span>{ar ? c.ar : c.en}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pb-8 sm:px-6">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.3em] text-ink-soft">
            {ar ? "انزل تشوف أكتر" : "Scroll to explore"}
          </p>
          <div className="flex items-center gap-2" aria-hidden="true">
            {CLIPS.map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all duration-500"
                style={{
                  width: i === active ? 22 : 6,
                  background: i === active ? "var(--orange, #F7861D)" : "oklch(0 0 0 / 18%)",
                }}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
