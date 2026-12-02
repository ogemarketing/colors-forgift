import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "@/data/products";
import { tagLabels } from "@/lib/i18n";

/**
 * Founder-managed content from the backend (products, categories, hero videos).
 * Everyone can read it (public RLS policies). Only the founder can write it
 * (is_founder() RLS policies in the database), whatever the UI shows.
 */

export const FOUNDER_EMAIL = "youstinagirgis17@gmail.com";
export const BUCKET = "founder-content";

export type CatRow = { key: string; en: string; ar: string; sort: number };
export type HeroRow = { id: string; slot: number; path: string };
export type ProductRow = { id: string; product: Product; archived: boolean };

export const HERO_SLOTS = [
  "Bunny mirror",
  "Car charm",
  "Name keychain",
  "Tote bag",
  "Tabletop collection",
  "Founder + cloud",
  "Totti pillow",
];

type Cloud = { loaded: boolean; products: ProductRow[]; cats: CatRow[]; heroes: HeroRow[] };
let cloud: Cloud = { loaded: false, products: [], cats: [], heroes: [] };

export function publicUrl(path: string): string {
  if (!path || /^(https?:)?\/\//.test(path) || path.startsWith("/")) return path;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

function emit() {
  window.dispatchEvent(new CustomEvent("colors:cloud"));
  window.dispatchEvent(new CustomEvent("colors:store", { detail: "cloud" }));
}

export async function refreshCloud(): Promise<void> {
  const [p, c, h] = await Promise.all([
    supabase
      .from("catalog_products")
      .select("product_id, data, sort_order, is_archived")
      .order("sort_order"),
    supabase
      .from("product_categories")
      .select("category_key, data, sort_order")
      .order("sort_order"),
    supabase.from("hero_videos").select("id, storage_path, data, sort_order").order("sort_order"),
  ]);
  const products: ProductRow[] = (p.data ?? []).map((r) => {
    const d = r.data as unknown as Product;
    return {
      id: r.product_id,
      archived: r.is_archived,
      product: { ...d, id: r.product_id, images: (d.images ?? []).map(publicUrl) },
    };
  });
  const cats: CatRow[] = (c.data ?? []).map((r) => {
    const d = r.data as { en?: string; ar?: string };
    return {
      key: r.category_key,
      en: d.en ?? r.category_key,
      ar: d.ar ?? d.en ?? r.category_key,
      sort: r.sort_order,
    };
  });
  const heroes: HeroRow[] = (h.data ?? [])
    .map((r) => ({
      id: r.id,
      path: r.storage_path,
      slot: Number((r.data as { slot?: number }).slot),
    }))
    .filter((r) => Number.isInteger(r.slot));

  // categories: renamed or new ones show up everywhere labels are used
  const labels = tagLabels.category as unknown as Record<string, { en: string; ar: string }>;
  for (const k of cats) labels[k.key] = { en: k.en, ar: k.ar };

  cloud = { loaded: true, products, cats, heroes };
  emit();
}

export function getCloud(): Cloud {
  return cloud;
}

let started = false;
export function startCloud() {
  if (started || typeof window === "undefined") return;
  started = true;
  void refreshCloud().catch(() => {});
}

export function useCloud(): Cloud {
  const [c, setC] = useState(cloud);
  useEffect(() => {
    startCloud();
    const on = () => setC({ ...cloud });
    on();
    window.addEventListener("colors:cloud", on);
    return () => window.removeEventListener("colors:cloud", on);
  }, []);
  return c;
}

/** slot index -> public video URL, for slots the founder swapped */
export function useHeroOverrides(): Record<number, string> {
  const { heroes } = useCloud();
  const out: Record<number, string> = {};
  for (const h of heroes) out[h.slot] = publicUrl(h.path);
  return out;
}

/** Base categories plus founder-added ones, with the current names. */
export function allCategories(): { key: string; en: string; ar: string }[] {
  const labels = tagLabels.category as unknown as Record<string, { en: string; ar: string }>;
  return Object.keys(labels).map((key) => ({ key, ...labels[key]! }));
}
