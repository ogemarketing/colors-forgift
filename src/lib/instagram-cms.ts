import type { Database } from "@/integrations/supabase/types";

export type InstaCategory = Database["public"]["Enums"]["insta_category"];
export type InstaStatus = Database["public"]["Enums"]["insta_status"];

export type InstaPost = {
  id: string;
  image_url: string;
  image_path: string | null;
  instagram_url: string;
  caption: string | null;
  posted_at: string;
  category: InstaCategory;
  status: InstaStatus;
};

export const CATEGORIES: { value: InstaCategory; en: string; ar: string }[] = [
  { value: "new_collection", en: "New Collection", ar: "كوليكشن جديد" },
  { value: "new_products", en: "New Products", ar: "منتجات جديدة" },
  { value: "markets_events", en: "Markets & Events", ar: "ماركتس وإيفنتات" },
  { value: "behind_the_scenes", en: "Behind the Scenes", ar: "ورا الكواليس" },
  { value: "reels", en: "Reels", ar: "ريلز" },
];

export function categoryLabel(c: InstaCategory, ar: boolean) {
  const f = CATEGORIES.find((x) => x.value === c);
  return f ? (ar ? f.ar : f.en) : c;
}

export const IG_BUCKET = "instagram-posts";
// Private bucket → long-lived signed links (10 years).
export const IG_SIGNED_TTL = 60 * 60 * 24 * 365 * 10;
