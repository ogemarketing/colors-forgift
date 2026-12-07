import { createFileRoute } from "@tanstack/react-router";
import { useLang } from "@/lib/i18n";
import { useCatalog } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";
import { Butterfly } from "@/components/Butterfly";
import { useSeason } from "@/lib/season";

export const Route = createFileRoute("/under-200")({
  head: () => ({
    meta: [
      { title: "Handmade Gifts Under 200 EGP — Colors" },
      {
        name: "description",
        content:
          "Small budget, same handmade detail. Clay earrings, name keychains and car charms handmade in Egypt for under 200 EGP.",
      },
      { property: "og:title", content: "Handmade Gifts Under 200 EGP — Colors" },
      { property: "og:description", content: "Small budget, same handmade detail — clay pieces under 200 EGP." },
    ],
  }),
  component: UnderPage,
});

function UnderPage() {
  const season = useSeason();
  const { t, lang } = useLang();
  const list = useCatalog().filter((p) => p.price < 200);
  const ar = lang === "ar";

  return (
    <div>
      <section className={`relative overflow-hidden border-b-2 border-ink/10 bg-lavender/25 py-16 ${season.active ? "xmas-lineart" : ""}`}>
        <Butterfly className="pointer-events-none absolute -end-8 top-6 h-44 w-44 text-ink/10 animate-float-soft" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange">
            {ar ? "ميزانية صغيرة" : "small budget"}
          </p>
          <h1 className="mt-3 display-huge text-4xl sm:text-6xl">{t("s.under")}</h1>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">{t("s.underSub")}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
