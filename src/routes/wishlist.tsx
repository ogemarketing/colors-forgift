import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useCatalog, useWishlist } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Your Wishlist — Colors Handmade Gifts" },
      { name: "description", content: "The handmade Colors pieces you've saved for later — or for someone special." },
      { property: "og:title", content: "Your Wishlist — Colors Handmade Gifts" },
      { property: "og:description", content: "Saved handmade pieces, waiting for you." },
    ],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const { ids } = useWishlist();
  const list = useCatalog().filter((p) => ids.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="display-huge text-4xl sm:text-6xl">{ar ? "المفضلة" : "Wishlist"}</h1>
      <p className="mt-3 text-ink-soft">
        {ar ? "القطع اللي حبيتها ومحفوظة هنا." : "Pieces you loved, saved right here."}
      </p>

      {list.length === 0 ? (
        <div className="mt-10 rounded-3xl border-2 border-dashed border-ink/20 p-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-pink" />
          <p className="mt-4 text-ink-soft">
            {ar ? "لسه مفيش حاجة هنا — دوس على القلب على أي قطعة." : "Nothing here yet — tap the heart on any piece."}
          </p>
          <Link to="/shop" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-bold text-cream">
            {ar ? "اتفرج على المتجر" : "Browse the shop"}
          </Link>
        </div>
      ) : (
        <div className="xmas-ribbon-clip mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
