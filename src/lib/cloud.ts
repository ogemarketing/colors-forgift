import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "@/data/products";
import { tagLabels } from "@/lib/i18n";
import { updateSiteSettings } from "@/data/site";
import { getStorefrontContactSettings } from "@/lib/instagram.functions";

/**
 * Founder-managed content from the backend (products, categories, hero videos).
 * Everyone can read it (public RLS policies). Only the founder can write it
 * (is_founder() RLS policies in the database), whatever the UI shows.
 */

export const FOUNDER_EMAIL = "youstinagirgis17@gmail.com";
export const BUCKET = "founder-content";

export type CatRow = { key: string; en: string; ar: string; sort: number };
export type HeroRow = { id: string; slot: number; path: string };
export type ProductRow = { id: string; product: Product; archived: boolean; addedAt?: string };
export type CampaignRow = { id: string; data: Record<string, unknown>; active: boolean };

export const HERO_SLOTS = [
  "Car charm",
  "Handmade mug",
  "Tote bag",
  "Tabletop collection",
  "Totti pillow",
  "Founder studio",
];

type Cloud = {
  loaded: boolean;
  products: ProductRow[];
  cats: CatRow[];
  heroes: HeroRow[];
  campaigns: CampaignRow[];
  settings: Record<string, unknown>;
};
let cloud: Cloud = { loaded: false, products: [], cats: [], heroes: [], campaigns: [], settings: {} };

/**
 * The media bucket is private: its objects are readable through the
 * "Public can view published founder media" policy, but a plain
 * /object/public/ URL answers "Bucket not found". So founder media is served
 * through short-lived signed URLs, refreshed every time the cloud data loads.
 */
const SIGN_TTL_SECONDS = 60 * 60 * 24 * 7;
let signedUrls: Record<string, string> = {};

function isStoragePath(path: string): boolean {
  return !!path && !/^(https?:)?\/\//.test(path) && !path.startsWith("/") && !path.startsWith("blob:") && !path.startsWith("data:");
}

async function signMedia(paths: string[]): Promise<void> {
  const unique = [...new Set(paths.filter(isStoragePath))];
  if (!unique.length) return;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(unique, SIGN_TTL_SECONDS);
  if (error) {
    console.error("Signing founder media failed", error.message);
    return;
  }
  const next: Record<string, string> = {};
  for (const item of data ?? []) {
    if (item?.path && item?.signedUrl) next[item.path] = item.signedUrl;
  }
  signedUrls = { ...signedUrls, ...next };
}

/** Reverse of publicUrl: the stored row must keep bare storage paths, never signed URLs. */
export function toStoragePath(url: string): string {
  const m = /\/founder-content\/([^?]+)/.exec(url);
  return m ? decodeURI(m[1]!) : url;
}

export function publicUrl(path: string): string {
  if (!path || /^(https?:)?\/\//.test(path) || path.startsWith("/")) return path;
  return signedUrls[path] ?? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

function emit() {
  window.dispatchEvent(new CustomEvent("colors:cloud"));
  window.dispatchEvent(new CustomEvent("colors:store", { detail: "cloud" }));
}

export async function refreshCloud(): Promise<void> {
  const [p, c, h, s, contact] = await Promise.all([
    supabase
      .from("catalog_products")
      .select("product_id, data, sort_order, is_archived, updated_at")
      .order("sort_order"),
    supabase
      .from("product_categories")
      .select("category_key, data, sort_order")
      .order("sort_order"),
    supabase.from("hero_videos").select("id, storage_path, data, sort_order").order("sort_order"),
    supabase
      .from("seasonal_campaigns")
      .select("id, data, is_active")
      .order("sort_order"),
    getStorefrontContactSettings(),
  ]);
  // Sign every founder-uploaded file before mapping it into image/video URLs.
  await signMedia([
    ...(p.data ?? []).flatMap((r) => ((r.data as unknown as Product)?.images ?? []) as string[]),
    ...(h.data ?? []).map((r) => r.storage_path),
    ...((s.data ?? []).map((r) => (r.data as { imagePath?: string } | null)?.imagePath).filter((path): path is string => !!path)),
  ]);

  const products: ProductRow[] = (p.data ?? []).map((r) => {
    const d = r.data as unknown as Product;
    return {
      id: r.product_id,
      archived: r.is_archived,
      ...(r.updated_at ? { addedAt: r.updated_at as string } : {}),
      product: {
        ...d,
        id: r.product_id,
        images: (d.images ?? []).map(publicUrl),
        ...(r.updated_at ? { addedAt: r.updated_at as string } : {}),
      },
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

  const campaigns: CampaignRow[] = (s.data ?? []).map((r) => ({
    id: r.id,
    data: (r.data ?? {}) as Record<string, unknown>,
    active: r.is_active,
  }));

  const settings = { contact: contact as Record<string, unknown> };
  updateSiteSettings(contact as Parameters<typeof updateSiteSettings>[0]);

  cloud = { loaded: true, products, cats, heroes, campaigns, settings };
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
