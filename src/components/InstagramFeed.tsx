import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Instagram, Play } from "lucide-react";
import { getInstagramFeed, type InstaPost } from "@/lib/instagram.functions";
import { site } from "@/data/site";
import { useLang } from "@/lib/i18n";
import { useCatalog } from "@/lib/store";
import { useReveal } from "@/lib/reveal";
import { Butterfly } from "@/components/Butterfly";

const tilts = ["-rotate-1", "rotate-1", "rotate-0", "rotate-1", "-rotate-1", "rotate-0"];
const rings = ["hover:ring-orange", "hover:ring-turquoise", "hover:ring-pink", "hover:ring-lime", "hover:ring-lavender", "hover:ring-yellow"];

export function InstagramFeed() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const catalog = useCatalog();
  const fetchFeed = useServerFn(getInstagramFeed);
  const { ref, className: rc } = useReveal();

  const { data } = useQuery({
    queryKey: ["instagram-feed"],
    queryFn: () => fetchFeed(),
    staleTime: 10 * 60 * 1000,
  });

  // Until the Instagram account is connected, show studio photos linking to the profile.
  const posts: InstaPost[] =
    data?.posts.length
      ? data.posts
      : catalog.slice(0, 6).map((p) => ({
          id: p.id,
          image: p.images[0] ?? "",
          permalink: site.instagram,
          caption: ar ? p.nameAr : p.name,
          isVideo: false,
        }));

  return (
    <section ref={ref} className={`${rc} relative overflow-hidden py-24 sm:py-32`} aria-labelledby="insta-title">
      <Butterfly className="pointer-events-none absolute -start-8 bottom-6 h-32 w-32 text-ink/[0.06] animate-float-soft" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-orange">
              <Instagram className="h-4 w-4" /> @ccol.orss
            </p>
            <h2 id="insta-title" className="mt-3 display-huge text-3xl sm:text-5xl">
              {ar ? "من Colors، مؤخرًا ✦" : "From Colors, lately ✦"}
            </h2>
          </div>
          <a
            href={site.instagram}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:bg-ink hover:text-cream"
          >
            <Instagram className="h-4 w-4" /> {ar ? "تابعونا على إنستجرام" : "Follow us on Instagram"}
          </a>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {posts.map((post, i) => (
            <a
              key={post.id}
              href={post.permalink}
              target="_blank"
              rel="noreferrer"
              aria-label={post.caption || "Instagram post"}
              className={`group relative block aspect-square overflow-hidden rounded-2xl border-2 border-ink/10 bg-cream ring-4 ring-transparent transition-all duration-500 hover:-translate-y-1 hover:rotate-0 ${tilts[i % tilts.length]} ${rings[i % rings.length]}`}
            >
              <img
                src={post.image}
                alt={post.caption ? post.caption.slice(0, 90) : "Colors on Instagram"}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/0 transition-colors duration-500 group-hover:bg-ink/25">
                {post.isVideo ? (
                  <Play className="h-7 w-7 text-cream opacity-90" />
                ) : (
                  <Instagram className="h-7 w-7 text-cream opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                )}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
