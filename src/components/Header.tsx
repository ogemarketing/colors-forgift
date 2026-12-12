import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ShoppingBag, Heart } from "lucide-react";
import { site } from "@/data/site";
import { useLang } from "@/lib/i18n";
import { useCart, useWishlist } from "@/lib/store";
import { LogoSeason } from "@/components/christmas/LogoSeason";
import { SeasonWordmark } from "@/components/SeasonWordmark";

const links = [
  { to: "/shop", key: "nav.shop" },
  { to: "/gift-finder", key: "nav.gift" },
  { to: "/under-200", key: "nav.under" },
  { to: "/custom", key: "nav.custom" },
  { to: "/story", key: "nav.story" },
] as const;

export function Header() {
  const { t, lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const { count } = useCart();
  const { ids } = useWishlist();

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all ${
        solid ? "border-b border-ink/10 bg-cream/90 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex min-w-0 shrink items-center gap-2" onClick={() => setOpen(false)}>
          <LogoSeason>
            <SeasonWordmark alt="Colors handmade gifts" className="h-11 w-auto max-w-full object-contain sm:h-12" />
          </LogoSeason>
        </Link>

        <nav className="mx-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="hdr-link rounded-full px-3 py-2 text-sm font-medium text-ink/75 transition-colors hover:bg-ink/5 hover:text-ink"
              activeProps={{ className: "hdr-link rounded-full px-3 py-2 text-sm font-semibold bg-ink/5 text-ink" }}
            >
              {t(l.key)}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-1 lg:ms-0">
          <button
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-cream"
          >
            {t("nav.lang")}
          </button>
          <Link to="/wishlist" className="relative rounded-full p-2 hover:bg-ink/5" aria-label="Wishlist">
            <Heart className="h-5 w-5" />
            {ids.length > 0 && (
              <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-pink px-1 text-[10px] font-bold text-white">
                {ids.length}
              </span>
            )}
          </Link>
          <Link to="/bag" className="relative rounded-full p-2 hover:bg-ink/5" aria-label="Bag">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <button
            className="rounded-full p-2 hover:bg-ink/5 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-ink/10 bg-cream px-4 pb-4 lg:hidden">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="hdr-link block border-b border-ink/5 py-3 font-display text-lg"
            >
              {t(l.key)}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
