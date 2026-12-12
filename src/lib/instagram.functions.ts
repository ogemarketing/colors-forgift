import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { InstaPost } from "@/lib/instagram-cms";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { sanitizeContactSettings } from "@/lib/contact-settings";

export type { InstaPost };

// Public list of published Instagram posts (newest first). Read-only, anon RLS policy.
export const listPublishedInstagramPosts = createServerFn({ method: "GET" }).handler(
  async (): Promise<InstaPost[]> => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return [];

    const supabasePublic = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });

    const { data, error } = await supabasePublic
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
    return data ?? [];
  },
);

export const listFounderInstagramPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isFounder } = await context.supabase.rpc("is_founder", { _user_id: context.userId });
    if (!isFounder) throw new Error("Forbidden");
    const { data, error } = await context.supabase
      .from("instagram_posts")
      .select("id, image_url, image_path, instagram_url, caption, posted_at, category, status")
      .order("posted_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Could not load Instagram posts.");
    return data ?? [];
  });

export const getStorefrontContactSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("website_settings")
    .select("data")
    .eq("setting_key", "contact")
    .maybeSingle();
  if (error) return {};
  return sanitizeContactSettings(data?.data);
});
