import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, MessageCircle, Music2 } from "lucide-react";
import { site, waLink } from "@/data/site";
import { useLang } from "@/lib/i18n";
import { Butterfly } from "@/components/Butterfly";
import { useSeason } from "@/lib/season";
import { seasonPatternStyle } from "@/lib/pattern";

export function Footer() {
  const { t, lang } = useLang();
  const season = useSeason();
  const ar = lang === "ar";

  return (
    <footer
      className={`relative mt-24 overflow-hidden bg-ink text-cream ${season.active ? "xmas-pattern" : ""}`}
      style={season.active ? seasonPatternStyle() : undefined}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5" style={{ background: "var(--gradient-logo)" }} />
      <Butterfly className="pointer-events-none absolute -end-6 top-10 h-40 w-40 text-cream/10" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <img src={season.active ? site.logoCreamUrl : site.logoUrl} alt="Colors" className="h-12 w-auto" />
          <p className="mt-4 max-w-sm text-sm text-cream/70">
            {ar
              ? "هدايا هاند ميد معمولة بالإيد في مصر — كل قطعة مالهاش تاني."
              : "Handmade gifts made by hand in Egypt — every piece one of a kind."}
          </p>
          <a
            href={waLink(ar ? "أهلاً! عايز أسأل عن هدية" : "Hi Colors! I'd like to ask about a gift.")}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink"
          >
            <MessageCircle className="h-4 w-4" /> {site.whatsappDisplay}
          </a>
        </div>

        <div>
          <h3 className="font-display text-lg text-cream">{ar ? "روابط" : "Explore"}</h3>
          <ul className="mt-3 space-y-2 text-sm text-cream/70">
            <li><Link to="/shop" className="hover:text-cream">{t("nav.shop")}</Link></li>
            <li><Link to="/gift-finder" className="hover:text-cream">{t("nav.gift")}</Link></li>
            <li><Link to="/under-200" className="hover:text-cream">{t("nav.under")}</Link></li>
            <li><Link to="/custom" className="hover:text-cream">{t("nav.custom")}</Link></li>
            <li><Link to="/story" className="hover:text-cream">{t("nav.story")}</Link></li>
            <li><Link to="/story" hash="faq" className="hover:text-cream">{ar ? "أسئلة وسياسات" : "FAQ & Policies"}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg text-cream">{t("s.social")}</h3>
          <div className="mt-3 flex gap-2">
            <a href={site.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="rounded-full bg-cream/10 p-2.5 hover:bg-pink">
              <Instagram className="h-5 w-5" />
            </a>
            <a href={site.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="rounded-full bg-cream/10 p-2.5 hover:bg-turquoise">
              <Facebook className="h-5 w-5" />
            </a>
            <a href={site.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok" className="rounded-full bg-cream/10 p-2.5 hover:bg-lavender">
              <Music2 className="h-5 w-5" />
            </a>
          </div>
          <Link to="/admin" className="mt-6 inline-block text-xs text-cream/40 hover:text-cream/80">
            {ar ? "إدارة المنتجات" : "Product admin"}
          </Link>
        </div>
      </div>

      <div className="border-t border-cream/10 py-5 text-center text-xs text-cream/50">{t("footer.rights")}</div>
    </footer>
  );
}
