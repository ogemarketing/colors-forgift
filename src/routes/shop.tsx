import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { useLang, label, tagLabels } from "@/lib/i18n";
import { budgetOf, useCatalog } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";
import { useSeason } from "@/lib/season";
import { GoldRule } from "@/components/christmas/Decor";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop Handmade Gifts — Colors" },
      {
        name: "description",
        content:
          "Browse every handmade Colors piece: personalized mugs, clay jewelry, car charms, tufted mirrors and cozy textiles, filtered by person, vibe, occasion and budget.",
      },
      { property: "og:title", content: "Shop Handmade Gifts — Colors" },
      { property: "og:description", content: "Every handmade Colors piece, filtered by person, vibe, occasion and budget." },
    ],
  }),
  component: ShopPage,
});

type Filters = { cat?: string; recipient?: string; vibe?: string; occasion?: string; budget?: string };

function ShopPage() {
  const { t, lang } = useLang();
  const catalog = useCatalog();
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filters>({});
  const season = useSeason();
  const ar = lang === "ar";

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return catalog.filter((p) => {
      if (f.cat && p.cat !== f.cat) return false;
      if (f.recipient && !p.recipients.includes(f.recipient as never)) return false;
      if (f.vibe && !p.vibes.includes(f.vibe as never)) return false;
      if (f.occasion && !p.occasions.includes(f.occasion as never)) return false;
      if (f.budget && budgetOf(p.price) !== f.budget) return false;
      if (needle) {
        const hay = `${p.name} ${p.nameAr} ${p.desc} ${p.descAr} ${p.recipients.join(" ")} ${p.vibes.join(" ")} ${p.occasions.join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [catalog, q, f]);

  const groups = [
    { key: "cat" as const, group: "category" as const, opts: Object.keys(tagLabels.category), title: t("shop.category") },
    { key: "recipient" as const, group: "recipient" as const, opts: Object.keys(tagLabels.recipient), title: t("s.person") },
    { key: "vibe" as const, group: "vibe" as const, opts: Object.keys(tagLabels.vibe), title: t("s.vibe") },
    { key: "occasion" as const, group: "occasion" as const, opts: Object.keys(tagLabels.occasion), title: t("s.occasion") },
    { key: "budget" as const, group: "budget" as const, opts: Object.keys(tagLabels.budget), title: t("shop.price") },
  ];

  const active = Object.values(f).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="display-huge text-4xl sm:text-6xl">{t("shop.title")}</h1>
      {season.active && <GoldRule className="xmas-rule xmas-rule--start" />}
      <p className="mt-3 text-ink-soft">
        {list.length} {t("shop.results")}
      </p>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t("shop.search")}
        className="mt-6 w-full rounded-full border-2 border-ink/15 bg-card px-6 py-3.5 text-base outline-none focus:border-ink"
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg">{t("shop.filters")}</h2>
            {active > 0 && (
              <button onClick={() => setF({})} className="inline-flex items-center gap-1 text-xs font-bold text-orange">
                <X className="h-3 w-3" /> {t("shop.clear")}
              </button>
            )}
          </div>
          {groups.map((g) => (
            <div key={g.key}>
              <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-ink-soft">{g.title}</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {g.opts.map((o) => {
                  const on = f[g.key] === o;
                  return (
                    <button
                      key={o}
                      onClick={() => setF((prev) => ({ ...prev, [g.key]: on ? undefined : o }))}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        on ? "border-ink bg-ink text-cream" : "border-ink/20 hover:border-ink"
                      }`}
                    >
                      {label(g.group, o, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        <div>
          {list.length === 0 ? (
            <p className="rounded-3xl border-2 border-dashed border-ink/20 p-16 text-center text-ink-soft">
              {t("shop.empty")}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
              {list.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="sr-only">{ar ? "المتجر" : "Shop"}</p>
    </div>
  );
}
