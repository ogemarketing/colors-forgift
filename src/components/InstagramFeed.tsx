import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Instagram, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, categoryLabel, type InstaCategory, type InstaPost } from "@/lib/instagram-cms";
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
  const { ref, className: rc } = useReveal();
  const [filter, setFilter] = useState<"all" | InstaCategory>("all");

  // Read straight from the public table so the feed also works on the static
  // (GitHub Pages) build, where there is no server to run a server function.
  const { data } = useQuery({
    queryKey: ["instagram-posts"],
    enabled: typeof window !== "undefined",
    queryFn: async (): Promise<InstaPost[]> => {
      const { data, error } = await supabase
        .from("instagram_posts")
        .select("id, image_url, image_path, instagram_url, caption, posted_at, category, status")
        .eq("status", "published")
        .order("posted_at", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(60);
      if (error) {
        console.error("Instagram posts fetch failed", error.message);
        return [];
      }
      return (data ?? []) as InstaPost[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const real = data ?? [];
  const hasReal = real.length > 0;

  // Until the first post is published from the admin, show studio photos linking to the profile.
  const posts: InstaPost[] = hasReal
    ? filter === "all"
      ? real
      : real.filter((p) => p.category === filter)
    : catalog.slice(0, 6).map((p) => ({
        id: p.id,
        image_url: p.images[0] ?? "",
        image_path: null,
        instagram_url: site.instagram,
        caption: ar ? p.nameAr : p.name,
        posted_at: "",
        category: "new_products" as const,
        status: "published" as const,
      }));

  const chip = (on: boolean) =>
    `rounded-full border-2 px-4 py-1.5 text-xs font-bold transition-all ${
      on ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink"
    }`;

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

        {hasReal && (
          <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter posts">
            <button type="button" role="tab" aria-selected={filter === "all"} onClick={() => setFilter("all")} className={chip(filter === "all")}>
              {ar ? "الكل" : "All"}
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                role="tab"
                aria-selected={filter === c.value}
                onClick={() => setFilter(c.value)}
                className={chip(filter === c.value)}
              >
                {ar ? c.ar : c.en}
              </button>
            ))}
          </div>
        )}

        {posts.length === 0 ? (
          <p className="mt-10 text-sm text-ink-soft">{ar ? "لسه مفيش بوستات في القسم ده." : "No posts in this category yet."}</p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {posts.map((post, i) => (
              <a
                key={post.id}
                href={post.instagram_url}
                target="_blank"
                rel="noreferrer"
                aria-label={post.caption || "Instagram post"}
                className={`group relative block aspect-square overflow-hidden rounded-2xl border-2 border-ink/10 bg-cream ring-4 ring-transparent transition-all duration-500 hover:-translate-y-1 hover:rotate-0 ${tilts[i % tilts.length]} ${rings[i % rings.length]}`}
              >
                <img
                  src={post.image_url}
                  alt={post.caption ? post.caption.slice(0, 90) : "Colors on Instagram"}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {hasReal && (
                  <span className="pointer-events-none absolute start-2 top-2 rounded-full bg-cream/90 px-2 py-0.5 text-[10px] font-bold text-ink">
                    {categoryLabel(post.category, ar)}
                  </span>
                )}
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/0 transition-colors duration-500 group-hover:bg-ink/25">
                  {post.category === "reels" ? (
                    <Play className="h-7 w-7 text-cream opacity-90" />
                  ) : (
                    <Instagram className="h-7 w-7 text-cream opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  )}
                </span>
                {hasReal && post.caption && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/80 to-transparent p-2 text-[11px] leading-snug text-cream transition-transform duration-500 group-hover:translate-y-0">
                    {post.caption.slice(0, 70)}
                  </span>
                )}
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
