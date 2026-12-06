import { useEffect, useMemo, useState } from "react";

type Flake = {
  left: number;
  size: number;
  delay: number;
  dur: number;
  drift: number;
  opacity: number;
  soft: boolean;
};

/**
 * Deterministic pseudo-random so the snowfall looks scattered but is identical
 * on every load (no hydration surprises, no layout thrash).
 */
function makeFlakes(count: number): Flake[] {
  let seed = 20261225;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    left: rnd() * 100,
    size: 4 + rnd() * rnd() * 10,
    delay: -rnd() * 20,
    dur: 15 + rnd() * 15,
    drift: (rnd() - 0.5) * 80,
    opacity: 0.62 + rnd() * 0.38,
    soft: rnd() > 0.7,
  }));
}

/**
 * A light snowfall over the whole site: a handful of flakes animated with
 * transform/opacity only (compositor work, no JS per frame, no canvas loop),
 * fewer of them on a phone, and none at all when the visitor asks for less motion.
 */
export function Snowfall() {
  const [count, setCount] = useState<number | null>(null);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => {
      setAllowed(!reduce.matches);
      const w = window.innerWidth;
      setCount(w < 640 ? 30 : w < 1024 ? 46 : 64);
    };
    decide();
    reduce.addEventListener("change", decide);
    window.addEventListener("resize", decide);
    return () => {
      reduce.removeEventListener("change", decide);
      window.removeEventListener("resize", decide);
    };
  }, []);

  const flakes = useMemo(() => makeFlakes(count ?? 0), [count]);

  if (!allowed || !flakes.length) return null;

  return (
    <div className="xmas-snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="xmas-flake"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            filter: f.soft ? "blur(1px)" : undefined,
            ["--xmas-flake-dur" as string]: `${f.dur}s`,
            ["--xmas-flake-delay" as string]: `${f.delay}s`,
            ["--xmas-flake-drift" as string]: `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
