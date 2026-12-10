import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, Trash2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useCart, useCatalog } from "@/lib/store";
import { waLink } from "@/data/site";
import { useSeason } from "@/lib/season";

export const Route = createFileRoute("/bag")({
  head: () => ({
    meta: [
      { title: "Your Bag — Colors Handmade Gifts" },
      { name: "description", content: "Review your handmade Colors pieces and send your order on WhatsApp." },
      { property: "og:title", content: "Your Bag — Colors" },
      { property: "og:description", content: "Review your picks and order on WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BagPage,
});

function BagPage() {
  const season = useSeason();
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const catalog = useCatalog();
  const { lines, remove, clear } = useCart();

  const items = lines
    .map((l) => ({ line: l, product: catalog.find((p) => p.id === l.id) }))
    .filter((x): x is { line: typeof lines[number]; product: NonNullable<typeof x.product> } => !!x.product);

  const total = items.reduce((s, x) => s + x.product.price * x.line.qty, 0);

  const message = ar
    ? `أهلاً Colors! 🦋 عايز أطلب:\n${items
        .map((x) => [`• ${x.product.nameAr} ×${x.line.qty} — ${x.product.price * x.line.qty} جنيه`, x.line.note ? `  تفاصيل: ${x.line.note}` : ""].filter(Boolean).join("\n"))
        .join("\n")}\nالإجمالي: ${total} جنيه`
    : `Hi Colors! 🦋 I'd like to order:\n${items
        .map((x) => [`• ${x.product.name} ×${x.line.qty} — ${x.product.price * x.line.qty} EGP`, x.line.note ? `  Personalization: ${x.line.note}` : ""].filter(Boolean).join("\n"))
        .join("\n")}\nTotal: ${total} EGP`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="display-huge text-4xl sm:text-5xl">{ar ? "الشنطة" : "Your bag"}</h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-[2rem] border-2 border-dashed border-ink/25 p-10 text-center">
          <p className="text-ink-soft">{ar ? "الشنطة لسه فاضية." : "Your bag is still empty."}</p>
          <Link to="/shop" className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 font-bold text-cream">
            {t("nav.shop")}
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-8 space-y-4">
            {items.map((x) => (
              <li key={x.product.id} className="flex items-center gap-4 rounded-3xl border-2 border-ink/10 bg-card p-4">
                <img src={x.product.images[0]} alt="" className="h-20 w-20 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <Link to="/product/$id" params={{ id: x.product.id }} className="font-display text-lg hover:underline">
                    {ar ? x.product.nameAr : x.product.name}
                  </Link>
                  <p className="text-sm text-ink-soft">
                    ×{x.line.qty} · {x.product.price * x.line.qty} {t("p.egp")}
                  </p>
                  {x.line.note && <p className="mt-1 text-xs text-ink-soft">“{x.line.note}”</p>}
                </div>
                <button onClick={() => remove(x.product.id)} aria-label="Remove" className="rounded-full p-2 hover:bg-ink/5">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-ink bg-card p-6">
            <p className="font-display text-2xl">
              {ar ? "الإجمالي" : "Total"} · <span className="text-orange">{total} {t("p.egp")}</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={clear}
                className={`rounded-full px-5 py-3 text-sm font-bold ${season.active ? "xmas-btn--cream" : "border-2 border-ink/20 hover:border-ink"}`}
              >
                {t("shop.clear")}
              </button>
              <a
                href={waLink(message)}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold ${season.active ? "xmas-btn" : "bg-ink text-cream"}`}
              >
                <MessageCircle className="h-4 w-4" /> {t("f.send")}
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
