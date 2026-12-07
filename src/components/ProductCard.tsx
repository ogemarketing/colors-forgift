import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, Sparkles } from "lucide-react";
import type { Product } from "@/data/products";
import { useLang, label } from "@/lib/i18n";
import { useWishlist } from "@/lib/store";
import { useSeason } from "@/lib/season";
import { useBowIds } from "@/lib/bows";
import { BowMark, BowQuickView } from "@/components/christmas/Bow";

const tints = ["bg-yellow/25", "bg-pink/20", "bg-turquoise/25", "bg-lime/25", "bg-lavender/25", "bg-orange/20"];

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { lang, t } = useLang();
  const { has, toggle } = useWishlist();
  const ar = lang === "ar";
  const saved = has(product.id);
  const { active: seasonOn } = useSeason();
  const bowIds = useBowIds();
  const hasBow = seasonOn && bowIds.has(product.id);
  const [quickOpen, setQuickOpen] = useState(false);

  // a bowed photo opens the quick view; everything else still goes to the product page
  const onImageTap = (e: React.MouseEvent) => {
    if (!hasBow) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    setQuickOpen(true);
  };

  return (
    <>
    <article className="group relative">
      <Link
        to="/product/$id"
        params={{ id: product.id }}
        className="block overflow-hidden rounded-3xl border-2 border-ink/10 bg-card transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-ink group-hover:shadow-pop"
      >
        <div
          onClick={onImageTap}
          className={`relative aspect-square overflow-hidden ${tints[index % tints.length]} ${hasBow ? "cursor-pointer" : ""}`}
        >
          <img
            src={product.images[0]}
            alt={ar ? product.nameAr : product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {hasBow && <BowMark />}
          <div className={`absolute start-3 flex flex-col gap-1.5 ${hasBow ? "top-14" : "top-3"}`}>
            {product.isNew && (
              <span className="rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-ink">{t("shop.new")}</span>
            )}
            {product.limited && (
              <span className="rounded-full bg-pink px-2.5 py-1 text-[11px] font-bold text-white">{t("shop.limited")}</span>
            )}
            {product.personalizable && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-bold text-ink">
                <Sparkles className="h-3 w-3" /> {t("p.personalizable")}
              </span>
            )}
          </div>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
            {label("category", product.cat, lang)}
          </p>
          <h3 className="mt-1 font-display text-lg leading-tight">{ar ? product.nameAr : product.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{ar ? product.descAr : product.desc}</p>
          <p className="mt-3 font-display text-xl text-orange">
            {product.price} <span className="text-sm text-ink-soft">{t("p.egp")}</span>
          </p>
        </div>
      </Link>
      <button
        onClick={() => toggle(product.id)}
        aria-label={saved ? t("p.saved") : t("p.wishlist")}
        className={`absolute end-3 top-3 rounded-full p-2 transition-colors ${
          saved ? "bg-pink text-white" : "bg-cream/90 text-ink hover:bg-pink hover:text-white"
        }`}
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
      </button>
    </article>
    {hasBow && (
      <BowQuickView product={product} open={quickOpen} onClose={() => setQuickOpen(false)} />
    )}
    </>
  );
}
