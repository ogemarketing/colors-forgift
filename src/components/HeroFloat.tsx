import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useIsMobile } from "@/hooks/use-mobile";
import { site } from "@/data/site";
import { useHeroOverrides } from "@/lib/cloud";
import { asset } from "@/lib/asset";
import { useSeason } from "@/lib/season";
import { SeasonWordmark } from "@/components/SeasonWordmark";
import { LogoSeason } from "@/components/christmas/LogoSeason";
import heroCar from "@/assets/hero-car-charm.mp4.asset.json";
import heroFounder from "@/assets/hero-founder-studio.mp4.asset.json";
import heroMug from "@/assets/hero-mug.mp4.asset.json";
import heroTabletop from "@/assets/hero-tabletop-collection.mp4.asset.json";
import heroTote from "@/assets/hero-tote.mp4.asset.json";
import heroPillow from "@/assets/hero-totti-pillow.mp4.asset.json";
import { HeroWord } from "@/components/christmas/HeroWord";

/**
 * Floating video windows around the Colors logo. Every window is the same size,
 * has its own drift, and gently moves away from the cursor (springs back when it
 * leaves). Windows "stick" onto the page on load. No scroll-driven switching.
 */

type Win = {
  src: string;
  poster?: string;
  /** desktop centre, % of stage */
  x: number;
  y: number;
  /** mobile centre, % of stage */
  mx: number;
  my: number;
  rot: number;
  float: "a" | "b" | "c";
  dur: number;
  delay: number;
  mobile: boolean;
  special?: boolean;
};

const WINDOWS: Win[] = [
  {
    src: asset(heroCar.url),
    poster: asset("/videos/car-charm.jpg"),
    x: 12,
    y: 24,
    mx: 14,
    my: 15,
    rot: -5,
    float: "a",
    dur: 7.5,
    delay: 0,
    mobile: true,
  },
  {
    src: asset(heroMug.url),
    x: 50,
    y: 11,
    mx: 86,
    my: 15,
    rot: 3,
    float: "c",
    dur: 9,
    delay: 0.15,
    mobile: true,
  },
  {
    src: asset(heroTote.url),
    poster: asset("/videos/tote-bag.jpg"),
    x: 88,
    y: 24,
    mx: 14,
    my: 50,
    rot: 5,
    float: "b",
    dur: 11,
    delay: 0.3,
    mobile: true,
  },
  {
    src: asset(heroTabletop.url),
    poster: asset("/videos/tabletop-collection.jpg"),
    x: 12,
    y: 76,
    mx: 86,
    my: 50,
    rot: 4,
    float: "c",
    dur: 8.5,
    delay: 0.45,
    mobile: true,
  },
  {
    src: asset(heroPillow.url),
    poster: asset("/videos/totti-pillow.jpg"),
    x: 50,
    y: 88,
    mx: 14,
    my: 85,
    rot: -4,
    float: "a",
    dur: 9.5,
    delay: 0.6,
    mobile: true,
  },
  {
    src: asset("/videos/founder-cloud.mp4"),
    x: 68,
    y: 79,
    mx: 72,
    my: 85,
    rot: -3,
    float: "b",
    dur: 10,
    delay: 0.75,
    mobile: true,
    special: true,
  },
];

const CSS = `
.hf-win{position:absolute;width:var(--hf-w);will-change:transform}
.hf-mid{animation-duration:var(--hf-dur);animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-delay:var(--hf-fd)}
.hf-mid.a{animation-name:hf-a}.hf-mid.b{animation-name:hf-b}.hf-mid.c{animation-name:hf-c}
.hf-frame{position:relative;overflow:hidden;border-radius:1.6rem;border:5px solid #fff;background:var(--color-cream);
  box-shadow:0 22px 45px -18px oklch(0.25 0.05 300/45%),0 0 0 1.5px oklch(0.22 0.02 40/12%);
  transform:rotate(var(--hf-rot));animation:hf-pop .95s cubic-bezier(.2,1.25,.4,1) backwards;animation-delay:var(--hf-pd)}
.hf-frame.bump{animation:hf-bump .7s cubic-bezier(.3,1.6,.5,1)}
.hf-frame video{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}
.hf-frame::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(115deg,transparent 35%,rgb(255 255 255/45%) 50%,transparent 65%);transform:translateX(-120%);
  animation:hf-shine 6s ease-in-out infinite;animation-delay:var(--hf-sd)}
.hf-cloud{position:absolute;left:50%;top:50%;width:135%;transform:translate(-50%,-52%);z-index:-1;animation:hf-cloud 6s ease-in-out infinite}
.hf-spark{position:absolute;color:var(--hf-spark-color, var(--color-yellow));animation:hf-twinkle 2.4s ease-in-out infinite}
@keyframes hf-a{0%,100%{transform:translate(0,0) rotate(0)}33%{transform:translate(10px,-16px) rotate(2.5deg)}66%{transform:translate(-8px,-6px) rotate(-2deg)}}
@keyframes hf-b{0%{transform:translate(0,-12px)}25%{transform:translate(12px,0)}50%{transform:translate(0,12px)}75%{transform:translate(-12px,0)}100%{transform:translate(0,-12px)}}
@keyframes hf-c{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-20px) scale(1.035)}}
@keyframes hf-pop{0%{opacity:0;transform:translateY(90vh) rotate(calc(var(--hf-rot) * 6)) scale(.5)}70%{opacity:1}100%{transform:rotate(var(--hf-rot))}}
@keyframes hf-bump{0%{transform:rotate(var(--hf-rot)) scale(1)}30%{transform:rotate(calc(var(--hf-rot) + 9deg)) scale(1.1)}60%{transform:rotate(calc(var(--hf-rot) - 5deg)) scale(.97)}100%{transform:rotate(var(--hf-rot)) scale(1)}}
@keyframes hf-shine{0%,60%{transform:translateX(-120%)}85%,100%{transform:translateX(120%)}}
@keyframes hf-cloud{0%,100%{transform:translate(-50%,-52%) scale(1)}50%{transform:translate(-50%,-55%) scale(1.07)}}
@keyframes hf-twinkle{0%,100%{opacity:.2;transform:scale(.6) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(25deg)}}
@media (prefers-reduced-motion:reduce){.hf-mid,.hf-frame,.hf-frame::after,.hf-cloud,.hf-spark{animation:none!important}}
`;

function Cloud() {
  return (
    <svg className="hf-cloud" viewBox="0 0 300 190" aria-hidden="true">
      <g fill="var(--hf-cloud-fill, #F2F211)" stroke="#fff" strokeWidth="6" strokeLinejoin="round">
        <path d="M70 150c-30 0-52-17-52-42 0-22 17-38 40-40 4-28 28-48 58-48 22 0 40 11 50 28 6-4 14-6 22-6 26 0 46 18 46 44 0 4-1 8-2 11 21 4 36 20 36 40 0 22-21 53-60 53Q150 190 70 150z" />
      </g>
    </svg>
  );
}

function Sparkle({ className }: { className: string }) {
  return (
    <svg
      className={`hf-spark ${className}`}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path fill="currentColor" d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
    </svg>
  );
}

/**
 * Mobile-safe looping video: poster shows while loading (or if the browser refuses to load,
 * e.g. data saver), muted is set as a DOM property (React only sets the attribute), playback
 * starts when the window gets near the screen and retries after load, tab return or first touch.
 */
function HeroVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    let near = false;
    const tryPlay = () => {
      if (!near) return;
      if (v.preload !== "auto") v.preload = "auto";
      if (v.paused) void v.play().catch(() => {});
    };
    const io = new IntersectionObserver(
      (entries) => {
        near = entries.some((e) => e.isIntersecting);
        if (near) tryPlay();
        else v.pause();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(v);
    const again = () => tryPlay();
    const vis = () => {
      if (!document.hidden) tryPlay();
    };
    v.addEventListener("loadeddata", again);
    v.addEventListener("canplay", again);
    v.addEventListener("suspend", again);
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("touchstart", again, { passive: true });
    window.addEventListener("scroll", again, { passive: true });
    window.addEventListener("pointerdown", again, { passive: true });
    const timer = window.setInterval(() => {
      if (near && v.paused) tryPlay();
    }, 2000);
    return () => {
      io.disconnect();
      v.removeEventListener("loadeddata", again);
      v.removeEventListener("canplay", again);
      v.removeEventListener("suspend", again);
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("touchstart", again);
      window.removeEventListener("scroll", again);
      window.removeEventListener("pointerdown", again);
      window.clearInterval(timer);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      autoPlay
      playsInline
      preload="metadata"
      disablePictureInPicture
      controls={false}
      aria-hidden="true"
      onPlaying={() => setReady(true)}
      data-ready={ready ? "1" : "0"}
    />
  );
}

export function HeroFloat() {
  const { lang } = useLang();
  const isMobile = useIsMobile();
  const ar = lang === "ar";
  const heroSrc = useHeroOverrides();
  const season = useSeason();
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
  const centreRef = useRef<HTMLDivElement>(null);
  const winRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [bumped, setBumped] = useState<number | null>(null);

  const list = WINDOWS.map((w, i) => ({ ...w, i })).filter((w) => !isMobile || w.mobile);

  // windows slip away from the pointer and spring back
  useEffect(() => {
    if (isMobile) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = stageRef.current;
    if (!stage) return;
    const pointer = { x: -9999, y: -9999 };
    const state = list.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const R = 260;
    const tick = () => {
      const r = stage.getBoundingClientRect();
      list.forEach((w, k) => {
        const el = winRefs.current[w.i];
        if (!el) return;
        const cx = r.left + (w.x / 100) * r.width;
        const cy = r.top + (w.y / 100) * r.height;
        const dx = cx - pointer.x;
        const dy = cy - pointer.y;
        const d = Math.hypot(dx, dy);
        let tx = 0;
        let ty = 0;
        if (d < R) {
          const f = (1 - d / R) * 45;
          tx = (dx / (d || 1)) * f;
          ty = (dy / (d || 1)) * f;
        }
        const s = state[k];
        if (!s) return;
        s.vx += (tx - s.x) * 0.06;
        s.vy += (ty - s.y) * 0.06;
        s.vx *= 0.82;
        s.vy *= 0.82;
        s.x += s.vx;
        s.y += s.vy;
        el.style.transform = `translate(-50%,-50%) translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0)`;
      });
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  // scroll: hero stays pinned while windows drift apart, tilt and scale at different speeds
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const SPEED = [1, 1.45, 0.7, 1.2, 0.9, 0.6, 1.1];
    let raf = 0;
    const apply = () => {
      raf = 0;
      const wrap = wrapRef.current;
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      const travel = Math.max(1, r.height - window.innerHeight + 72);
      const p = Math.min(1, Math.max(0, -r.top / travel));
      const k = isMobile ? 0.55 : 1;
      list.forEach((w) => {
        const el = scrollRefs.current[w.i];
        if (!el) return;
        const sp = SPEED[w.i] ?? 1;
        const cx = ((isMobile ? w.mx : w.x) - 50) / 50;
        const cy = ((isMobile ? w.my : w.y) - 50) / 50;
        const tx = cx * sp * 260 * p * k;
        const ty = (cy * sp * 160 - sp * 90) * p * k;
        const rot = (w.i % 2 ? 1 : -1) * sp * 16 * p;
        const sc = 1 + 0.16 * sp * p;
        el.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        el.style.opacity = String(1 - 0.45 * p * p);
      });
      const c = centreRef.current;
      if (c) {
        c.style.transform = `translateY(${(-40 * p).toFixed(1)}px) scale(${(1 - 0.14 * p).toFixed(3)}) rotate(${(-3 * p).toFixed(2)}deg)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  const bump = (i: number) => {
    setBumped(null);
    requestAnimationFrame(() => setBumped(i));
  };

  return (
    <div ref={wrapRef} className="relative" style={{ height: "calc((100svh - 4.5rem) * 1.7)" }}>
      <section
        className="hf-stage sticky isolate flex min-h-[600px] items-center justify-center overflow-hidden bg-cream"
        style={{ height: "calc(100svh - 4.5rem)", top: "4.5rem" }}
        aria-label="Colors"
      >
        <style>{CSS}</style>

        <div
          className="hf-glow pointer-events-none absolute -start-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-30 blur-3xl"
          style={{ background: "var(--wash)" }}
          aria-hidden="true"
        />

        {/* windows: hidden in the Christmas window so the hero reads like the poster */}
        <div
          ref={stageRef}
          className={`absolute inset-0 ${season.active ? "hidden" : ""}`}
          style={{
            ["--hf-w" as string]: isMobile ? "clamp(100px, 24vw, 170px)" : "clamp(220px, 21vw, 380px)",
          }}
        >
          {list.map((w) => (
            <div
              key={w.i}
              ref={(el) => {
                winRefs.current[w.i] = el;
              }}
              className="hf-win"
              style={{
                left: `${isMobile ? w.mx : w.x}%`,
                top: `${isMobile ? w.my : w.y}%`,
                transform: "translate(-50%,-50%)",
                zIndex: w.special ? 3 : 2,
              }}
            >
              <div
                ref={(el) => {
                  scrollRefs.current[w.i] = el;
                }}
                className="will-change-transform"
              >
                <div
                  className={`hf-mid ${w.float}`}
                  style={{
                    ["--hf-dur" as string]: `${w.dur}s`,
                    ["--hf-fd" as string]: `${-w.delay * 6}s`,
                  }}
                >
                  {w.special && (
                    <>
                      <Cloud />
                      <Sparkle className="-end-3 -top-6" />
                      <Sparkle className="-start-4 bottom-0 !text-orange" />
                    </>
                  )}
                  <div
                    className={`hf-frame ${bumped === w.i ? "bump" : ""}`}
                    style={{
                      ["--hf-rot" as string]: `${w.rot}deg`,
                      ["--hf-pd" as string]: `${0.2 + w.delay}s`,
                      ["--hf-sd" as string]: `${w.delay * 4}s`,
                    }}
                    onPointerDown={() => bump(w.i)}
                    onAnimationEnd={(e) => {
                      if (e.animationName === "hf-bump") setBumped(null);
                    }}
                  >
                    <HeroVideo
                      src={heroSrc[w.i] ?? w.src}
                      poster={w.poster}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* centre: the existing logo, unchanged */}
        <div
          ref={centreRef}
          className="relative z-10 mx-auto flex max-w-md flex-col items-center px-6 text-center"
        >
          {season.active ? (
            <HeroWord />
          ) : (
            <LogoSeason>
              <SeasonWordmark
                alt="Colors"
                className="h-auto w-[min(62vw,300px)] sm:w-[300px] lg:w-[340px]"
              />
            </LogoSeason>
          )}
          <p className="hf-eyebrow mt-4 text-xs font-bold uppercase tracking-[0.3em] text-orange">
            {ar ? "أكتر من مجرد هدية" : "More Than Gifts"}
          </p>
          <h1 className="mt-2 font-display text-lg leading-tight sm:text-xl">
            {ar
              ? "لاقي الهدية المظبوطة لكل شخص ومناسبة."
              : "Find the perfect gift for every vibe, person and occasion."}
          </h1>
          {season.active && (
            <div className="xmas-hero-row" aria-hidden>
              {list.slice(0, 3).map((w) => (
                <div key={w.i} className="xmas-hero-row__card">
                  <HeroVideo src={heroSrc[w.i] ?? w.src} poster={w.src.replace(/\.mp4$/, ".jpg")} />
                </div>
              ))}
            </div>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              to="/gift-finder"
              className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-transform hover:-translate-y-0.5 ${season.active ? "xmas-btn" : "bg-ink text-cream"}`}
            >
              {ar ? "دوّر على هديته" : "Find Their Gift"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/shop"
              className={`inline-flex items-center gap-2 rounded-full border-2 px-5 py-3 text-sm font-bold ${season.active ? "xmas-btn--cream" : "border-ink bg-cream/80 hover:bg-ink hover:text-cream"}`}
            >
              {ar ? "اتفرج على المتجر" : "Shop Colors"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
