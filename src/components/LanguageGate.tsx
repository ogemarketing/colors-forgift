import { site } from "@/data/site";
import { useLang } from "@/lib/i18n";
import { ButterflyField } from "@/components/Butterfly";
import { SeasonWordmark } from "@/components/SeasonWordmark";

/** Full-screen language chooser shown once per session. */
export function LanguageGate() {
  const { chosen, choose, t } = useLang();
  if (chosen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center overflow-hidden bg-cream px-6">
      <ButterflyField count={7} />
      <div
        className="pointer-events-none absolute -start-24 -top-24 h-96 w-96 blob-a opacity-40"
        style={{ background: "var(--wash)", filter: "blur(40px)" }}
      />
      <div className="relative w-full max-w-lg text-center">
        <SeasonWordmark alt="Colors" className="mx-auto h-24 w-auto" />
        <h1 className="mt-8 display-huge text-3xl sm:text-4xl">{t("gate.title")}</h1>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => choose("ar")}
            className="gate-card gate-card--green group rounded-3xl border-2 border-ink bg-yellow px-6 py-7 text-start transition-transform hover:-translate-y-1 hover:shadow-pop"
          >
            <span className="block font-display text-2xl">عربي مصري</span>
            <span className="gate-card__sub mt-1 block text-sm text-ink/70">كمّل بالمصري</span>
          </button>
          <button
            onClick={() => choose("en")}
            className="gate-card gate-card--olive group rounded-3xl border-2 border-ink bg-turquoise px-6 py-7 text-start transition-transform hover:-translate-y-1 hover:shadow-pop"
          >
            <span className="block font-display text-2xl">English</span>
            <span className="gate-card__sub mt-1 block text-sm text-ink/70">Continue in English</span>
          </button>
        </div>
      </div>
    </div>
  );
}
