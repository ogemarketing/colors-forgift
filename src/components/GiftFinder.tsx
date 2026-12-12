import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, MessageCircle, RotateCcw } from "lucide-react";
import type { Occasion, Product, Recipient, Vibe } from "@/data/products";
import { useLang, label, tagLabels } from "@/lib/i18n";
import { budgetOf, useCatalog } from "@/lib/store";
import { waLink } from "@/data/site";
import { ProductCard } from "@/components/ProductCard";
import { Butterfly } from "@/components/Butterfly";
import { useSeason } from "@/lib/season";

type Answers = {
  recipient?: Recipient | "any";
  vibe?: Vibe | "any";
  occasion?: Occasion | "any";
  budget?: "under200" | "200-400" | "400plus" | "any";
};

const stepColors = ["bg-yellow", "bg-turquoise", "bg-pink", "bg-lime"];

function score(p: Product, a: Answers) {
  let s = 0;
  if (a.recipient && a.recipient !== "any" && p.recipients.includes(a.recipient)) s += 3;
  if (a.vibe && a.vibe !== "any" && p.vibes.includes(a.vibe)) s += 2;
  if (a.occasion && a.occasion !== "any" && p.occasions.includes(a.occasion)) s += 2;
  if (a.budget && a.budget !== "any" && budgetOf(p.price) === a.budget) s += 2;
  if (p.featured) s += 0.4;
  return s;
}

export function GiftFinder({ compact = false }: { compact?: boolean }) {
  const season = useSeason();
  const { t, lang } = useLang();
  const catalog = useCatalog();
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({});
  const [limit, setLimit] = useState(6);
  const ar = lang === "ar";

  const questions = [
    { key: "recipient" as const, q: t("gf.q1"), group: "recipient" as const, opts: Object.keys(tagLabels.recipient) },
    { key: "vibe" as const, q: t("gf.q2"), group: "vibe" as const, opts: Object.keys(tagLabels.vibe) },
    { key: "occasion" as const, q: t("gf.q3"), group: "occasion" as const, opts: Object.keys(tagLabels.occasion) },
    { key: "budget" as const, q: t("gf.q4"), group: "budget" as const, opts: Object.keys(tagLabels.budget) },
  ];

  const results = useMemo(() => {
    if (step < questions.length) return [];
    return [...catalog]
      .map((p) => ({ p, s: score(p, a) }))
      .sort((x, y) => y.s - x.s)
      .filter((x) => x.s > 0)
      .map((x) => x.p);
  }, [step, a, catalog]);

  const done = step >= questions.length;
  const current = questions[Math.min(step, questions.length - 1)]!;

  const reset = () => {
    setA({});
    setStep(0);
    setLimit(6);
  };

  return (
    <div className="relative">
      {!done ? (
        <div className={`relative overflow-hidden rounded-[2rem] border-2 border-ink bg-card ${compact ? "p-6" : "p-6 sm:p-10"}`}>
          <Butterfly className="pointer-events-none absolute -end-4 -top-4 h-28 w-28 text-ink/5" />
          <div className="flex items-center gap-2">
            {questions.map((_, i) => (
              <span
                key={i}
                className={`h-2 flex-1 rounded-full transition-colors ${i <= step ? stepColors[i] : "bg-ink/10"}`}
              />
            ))}
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-orange">{t("gf.eyebrow")}</p>
          <h3 className="mt-2 display-huge text-3xl sm:text-4xl">{current.q}</h3>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {current.opts.map((o) => (
              <button
                key={o}
                onClick={() => {
                  setA((prev) => ({ ...prev, [current.key]: o }));
                  setStep((s) => s + 1);
                }}
                className="rounded-full border-2 border-ink px-5 py-2.5 font-semibold transition-all hover:-translate-y-0.5 hover:bg-ink hover:text-cream"
              >
                {label(current.group, o, lang)}
              </button>
            ))}
            <button
              onClick={() => {
                setA((prev) => ({ ...prev, [current.key]: "any" }));
                setStep((s) => s + 1);
              }}
              className="rounded-full border-2 border-dashed border-ink/40 px-5 py-2.5 font-semibold text-ink-soft hover:border-ink hover:text-ink"
            >
              {t("gf.any")}
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 text-sm">
            {step > 0 && (
              <button onClick={() => setStep((s) => s - 1)} className="inline-flex items-center gap-1.5 font-semibold text-ink-soft hover:text-ink">
                <ArrowLeft className="h-4 w-4" /> {t("gf.back")}
              </button>
            )}
            <a
              href={waLink(ar ? "أنا عارف عايز إيه، ممكن أسأل؟" : "Hi Colors! I already know what I want — can I ask?")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-ink-soft underline decoration-dotted hover:text-ink"
            >
              <MessageCircle className="h-4 w-4" /> {t("gf.skip")}
            </a>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">{t("gf.eyebrow")}</p>
              <h3 className="mt-2 display-huge text-3xl sm:text-4xl">
                {results.length ? t("gf.results") : t("gf.none")}
              </h3>
            </div>
            <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-sm font-bold hover:bg-ink hover:text-cream">
              <RotateCcw className="h-4 w-4" /> {t("gf.again")}
            </button>
          </div>

          <div className="xmas-ribbon-clip mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3">
            {(results.length ? results : catalog).slice(0, limit).map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {limit < (results.length || catalog.length) && (
              <button
                onClick={() => setLimit((l) => l + 6)}
                className={`rounded-full px-6 py-3 font-bold ${season.active ? "xmas-btn" : "bg-ink text-cream"}`}
              >
                {t("gf.more")}
              </button>
            )}
            <Link
              to="/shop"
              className={`rounded-full px-6 py-3 font-bold ${season.active ? "xmas-btn--cream" : "border-2 border-ink hover:bg-ink hover:text-cream"}`}
            >
              {t("shop.title")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
