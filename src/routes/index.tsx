import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Sparkles, MessageCircle, Hand } from "lucide-react";
import { useLang, label, tagLabels } from "@/lib/i18n";
import { asset } from "@/lib/asset";
import { useCatalog } from "@/lib/store";
import { site, waLink } from "@/data/site";
import { ProductCard } from "@/components/ProductCard";
import { GiftFinder } from "@/components/GiftFinder";
import { Butterfly, ButterflyField } from "@/components/Butterfly";
import { HeroFloat } from "@/components/HeroFloat";
import { useReveal, useScrollProgress } from "@/lib/reveal";
import { useSeason } from "@/lib/season";
import { seasonPatternStyle } from "@/lib/pattern";

import note1 from "@/assets/note1.jpeg.asset.json";
import note2 from "@/assets/note2.jpeg.asset.json";
import note3 from "@/assets/note3.jpeg.asset.json";
import note4 from "@/assets/note4.jpeg.asset.json";
import note5 from "@/assets/note5.jpeg.asset.json";
import note6 from "@/assets/note6.jpeg.asset.json";
import note7 from "@/assets/note7.jpeg.asset.json";

const notes = [note1, note2, note3, note4, note5, note6, note7].map((n) => asset(n.url));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Colors — Handmade Gifts That Feel Like Them" },
      {
        name: "description",
        content:
          "Egyptian handmade studio making personalized clay mugs, jewelry, car charms and cozy textiles. Use the Gift Finder to find a gift made for them.",
      },
      { property: "og:title", content: "Colors — Handmade Gifts That Feel Like Them" },
      {
        property: "og:description",
        content: "Personalized handmade gifts from Egypt. Find their gift in four questions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Section({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties | undefined;
}) {
  const { ref, className: rc } = useReveal();
  return (
    <section ref={ref} className={`${rc} ${className}`} style={style}>
      {children}
    </section>
  );
}

const PIN_SEARCHES = [
  { q: "polymer clay designs", en: "Polymer clay designs", ar: "تصميمات بوليمر كلاي" },
  { q: "polymer clay keychains", en: "Keychain designs", ar: "أفكار ميداليات" },
  { q: "tote bag designs", en: "Tote bag designs", ar: "تصميمات شنط قماش" },
  { q: "pillow designs", en: "Pillow designs", ar: "تصميمات مخدات" },
] as const;

function Index() {
  const { t, lang } = useLang();
  const season = useSeason();
  const catalog = useCatalog();
  const ar = lang === "ar";
  const { ref: storyRef, p } = useScrollProgress<HTMLDivElement>();

  const under200 = catalog.filter((x) => x.price < 200).slice(0, 4);
  const featured = catalog.filter((x) => x.featured).slice(0, 6);
  const personalizable = catalog.filter((x) => x.personalizable).slice(0, 3);

  return (
    <div className="overflow-x-clip">
      {/* CINEMATIC VIDEO HERO */}
      <HeroFloat />

      {/* STORY SCROLL */}
      <div
        ref={storyRef}
        className={`relative overflow-hidden border-y-2 border-ink/10 bg-ink py-24 text-cream ${season.active ? "xmas-pattern" : ""}`}
        style={season.active ? seasonPatternStyle() : undefined}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
          style={{ background: "var(--gradient-logo)" }}
        />
        <Butterfly
          className="pointer-events-none absolute h-24 w-24 text-cream/20"
          style={{
            top: `${10 + p * 60}%`,
            insetInlineStart: `${8 + p * 70}%`,
            transform: `rotate(${p * 40}deg)`,
          }}
        />
        <div className="relative mx-auto max-w-4xl space-y-16 px-4 text-center sm:px-6">
          {[
            { t: t("story1.t"), d: t("story1.d"), c: "text-yellow xmas-story--gold" },
            { t: t("story2.t"), d: t("story2.d"), c: "text-turquoise xmas-story--cream" },
            { t: t("story3.t"), d: t("story3.d"), c: "text-pink xmas-story--gold" },
          ].map((s) => (
            <Section key={s.t}>
              <h2 className={`display-huge text-4xl sm:text-6xl ${s.c}`}>{s.t}</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-cream/70">{s.d}</p>
            </Section>
          ))}
        </div>
      </div>

      {/* GIFT FINDER */}
      <Section className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
        <GiftFinder />
      </Section>

      {/* SHOP BY */}
      <Section className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        {(
          [
            { key: "recipient", title: t("s.person"), tone: "bg-yellow/30" },
            { key: "vibe", title: t("s.vibe"), tone: "bg-turquoise/25" },
            { key: "occasion", title: t("s.occasion"), tone: "bg-pink/20" },
          ] as const
        ).map((row) => (
          <div key={row.key} className={`rounded-[2rem] border-2 border-ink/10 p-6 ${row.tone}`}>
            <h2 className="display-huge text-2xl sm:text-3xl">{row.title}</h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {Object.keys(tagLabels[row.key]).map((k) => (
                <Link
                  key={k}
                  to="/shop"
                  search={{ [row.key]: k } as never}
                  className="rounded-full border-2 border-ink bg-cream px-4 py-2 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:bg-ink hover:text-cream"
                >
                  {label(row.key, k, lang)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </Section>

      {/* UNDER 200 */}
      <Section className={`relative overflow-hidden py-20 ${season.active ? "xmas-lineart" : ""}`}>
        <div className="xmas-ribbon-clip mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="display-huge text-3xl sm:text-5xl">{t("s.under")}</h2>
              <p className="mt-2 text-ink-soft">{t("s.underSub")}</p>
            </div>
            <Link
              to="/under-200"
              className="inline-flex items-center gap-2 font-bold underline decoration-orange decoration-2 underline-offset-4"
            >
              {t("nav.under")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {under200.map((prod, i) => (
              <ProductCard key={prod.id} product={prod} index={i} />
            ))}
          </div>
        </div>
      </Section>

      {/* FEATURED */}
      <Section className={`xmas-ribbon-clip mx-auto max-w-7xl px-4 py-10 sm:px-6 ${season.active ? "xmas-lineart" : ""}`}>
        <h2 className="display-huge text-3xl sm:text-5xl">{t("s.featured")}</h2>
        <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-3">
          {featured.map((prod, i) => (
            <ProductCard key={prod.id} product={prod} index={i + 2} />
          ))}
        </div>
      </Section>

      {/* PINTEREST INSPO */}
      <Section className={`mx-auto max-w-7xl px-4 py-20 sm:px-6 ${season.active ? "xmas-lineart" : ""}`}>
        <div className={`relative overflow-hidden rounded-[2rem] border-2 border-ink p-8 sm:p-12 ${season.active ? "xmas-solid-card" : "bg-pink/20"}`}>
          <Butterfly className="pointer-events-none absolute -start-6 -top-6 h-32 w-32 text-ink/10 animate-float-soft" />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-pinterest px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-cream">
                Pinterest
              </p>
              <h2 className="mt-4 display-huge text-3xl sm:text-5xl">{t("pin.title")}</h2>
              <p className="mt-3 text-ink-soft">{t("pin.sub")}</p>
            </div>
          </div>
          <div className="relative mt-8 flex flex-wrap gap-3">
            {PIN_SEARCHES.map((s) => (
              <a
                key={s.q}
                href={`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(s.q)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-5 py-2.5 font-semibold transition-all hover:-translate-y-0.5 hover:bg-pinterest hover:text-cream hover:shadow-pop"
              >
                {ar ? s.ar : s.en} <ArrowUpRight className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </Section>

      {/* PERSONALIZATION */}
      <Section className="relative overflow-hidden bg-lavender/25 py-20">
        <Butterfly className="pointer-events-none absolute -end-6 top-8 h-40 w-40 text-ink/10 animate-float-soft" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em]">
              <Sparkles className="h-3.5 w-3.5 text-orange" /> {t("p.personalizable")}
            </p>
            <h2 className="mt-4 display-huge text-3xl sm:text-5xl">{t("s.personal")}</h2>
            <p className="mt-3 max-w-lg text-ink-soft">{t("s.personalSub")}</p>
            <Link
              to="/custom"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-bold text-cream"
            >
              {t("nav.custom")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {personalizable.map((prod) => (
              <Link
                key={prod.id}
                to="/product/$id"
                params={{ id: prod.id }}
                className="overflow-hidden rounded-2xl border-2 border-ink/10"
              >
                <img
                  src={prod.images[0]}
                  alt={ar ? prod.nameAr : prod.name}
                  className="aspect-square w-full object-cover"
                />
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* MADE BY HAND */}
      <Section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="display-huge text-3xl sm:text-5xl">{t("s.process")}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {[
            { c: "bg-yellow/40", t: t("story1.t"), d: t("story1.d") },
            { c: "bg-lime/40", t: t("story2.t"), d: t("story2.d") },
            { c: "bg-pink/25", t: t("story3.t"), d: t("story3.d") },
          ].map((s, i) => (
            <div key={s.t} className={`rounded-[2rem] border-2 border-ink/10 p-6 ${s.c}`}>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink font-display text-lg">
                {i + 1}
              </span>
              <h3 className="mt-4 font-display text-xl">{s.t}</h3>
              <p className="mt-2 text-sm text-ink-soft">{s.d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* CUSTOM GIFT */}
      <Section
        className={`relative overflow-hidden py-20 text-white ${season.active ? "xmas-pattern" : "bg-orange"}`}
        style={season.active ? seasonPatternStyle() : undefined}
      >
        <ButterflyField count={5} />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Hand className="mx-auto h-8 w-8" />
          <h2 className="mt-4 display-huge text-4xl uppercase sm:text-6xl">{t("s.custom")}</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/85">{t("s.customSub")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/custom"
              className={`rounded-full px-6 py-3.5 font-bold transition-transform hover:-translate-y-0.5 ${season.active ? "xmas-btn" : "bg-ink text-cream"}`}
            >
              {t("f.describe")}
            </Link>
            <a
              href={waLink(ar ? "أهلاً! عايز هدية مخصوصة" : "Hi Colors! I'd like a custom gift.")}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-bold transition-transform hover:-translate-y-0.5 ${season.active ? "xmas-btn--cream" : "border-2 border-white"}`}
            >
              <MessageCircle className="h-4 w-4" /> {t("p.ask")}
            </a>
          </div>
        </div>
      </Section>

      {/* REVIEWS */}
      <Section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="display-huge text-3xl sm:text-5xl">{t("s.reviews")}</h2>
        <p className="mt-2 text-ink-soft">{t("s.reviewsSub")}</p>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {notes.map((n, i) => (
            <img
              key={n}
              src={n}
              alt={ar ? "رسالة من عميلة" : "Customer message screenshot"}
              loading="lazy"
              className={`w-full rounded-2xl border-2 border-ink/10 object-cover ${i % 2 ? "sm:translate-y-4" : ""}`}
            />
          ))}
        </div>
      </Section>

      {/* FOUNDER */}
      <Section className="relative overflow-hidden bg-turquoise/20 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
          <img
            src={site.founderUrl}
            alt="Yostina, founder of Colors"
            className="w-full rounded-[2rem] border-2 border-ink object-cover"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange">
              {t("s.founder")}
            </p>
            <h2 className="mt-3 display-huge text-3xl sm:text-5xl">Yostina</h2>
            <p className="mt-4 text-ink-soft">
              {ar
                ? "أنا يوستينا، ببدأ كل قطعة بقصة عن حد. بشتغل الصلصال بإيدي، وبحط في كل تفصيلة حاجة تخص الشخص اللي هياخدها — عشان لما يفتحها يحس إنها اتعملت ليه هو بالذات."
                : "I'm Yostina. Every piece starts with a story about someone. I shape the clay by hand and hide a detail of them in it — so when they open it, it feels made for them and no one else."}
            </p>
            <Link
              to="/story"
              className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-3 font-bold hover:bg-ink hover:text-cream"
            >
              {t("nav.story")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
