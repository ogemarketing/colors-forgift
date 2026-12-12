import { FilmStack } from "@/components/christmas/FilmStack";

/**
 * The hero. One film deck and the wordmark, nothing else.
 *
 * There is deliberately no season switch here: the same hero renders on the
 * first paint, outside the Christmas window, and if the season flag never
 * loads. The old composition (six framed films floating around the logo, the
 * eyebrow, the headline and the two buttons) is gone, not hidden behind a
 * condition.
 */
export function HeroFloat() {
  return (
    <section
      className="hf-stage isolate flex items-center justify-center overflow-hidden bg-cream"
      style={{ height: "calc(100svh - 4.5rem)", minHeight: "600px" }}
      aria-label="Colors"
    >
      <div
        className="hf-glow pointer-events-none absolute -start-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-30 blur-3xl"
        style={{ background: "var(--wash)" }}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto flex w-full max-w-[min(94vw,1100px)] flex-col items-center px-6 text-center">
        <FilmStack />
      </div>
    </section>
  );
}
