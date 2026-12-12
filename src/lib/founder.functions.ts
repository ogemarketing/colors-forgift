import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const FOUNDER_EMAIL = "youstinagirgis17@gmail.com";
const BUCKET = "founder-content";
/* Where the login link may be sent from: the Lovable hosts, the Cloudflare
   hosts the site is also published on, and localhost while developing. The link
   only ever goes to the founder address, so this list just keeps the endpoint
   from being used to post mail from somewhere unrelated. */
const ORIGIN_OK =
  /^(https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(lovable\.app|lovableproject\.com|pages\.dev|workers\.dev)|http:\/\/localhost:\d+)$/;

let lastSent = 0;

/**
 * Sends the founder a secure email link (first-time invite, or password reset if the
 * account exists), so she sets her own password. It only ever emails the founder
 * address and never returns or accepts a password. Public sign-up stays disabled.
 */
export const requestFounderAccess = createServerFn({ method: "POST" })
  .inputValidator((d: { origin: string }) => d)
  .handler(async ({ data }) => {
    const origin = String(data?.origin ?? "");
    if (!ORIGIN_OK.test(origin)) return { ok: false as const };
    if (Date.now() - lastSent < 60_000) return { ok: true as const };
    lastSent = Date.now();

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const redirectTo = `${origin}/admin?setup=1`;
    try {
      const { data: list } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
      const exists = list?.users?.some((u) => (u.email ?? "").toLowerCase() === FOUNDER_EMAIL);
      if (exists) {
        await supabaseAdmin.auth.resetPasswordForEmail(FOUNDER_EMAIL, { redirectTo });
      } else {
        await supabaseAdmin.auth.admin.inviteUserByEmail(FOUNDER_EMAIL, { redirectTo });
      }
    } catch (e) {
      console.error("founder access email failed", e);
    }
    return { ok: true as const };
  });

/** Creates the public media bucket on first use. Founder only. */
export const ensureFounderBucket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: ok } = await context.supabase.rpc("is_founder", { _user_id: context.userId });
    if (!ok) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin.storage.getBucket(BUCKET);
    if (!existing) {
      const { error } = await supabaseAdmin.storage.createBucket(BUCKET, {
        public: true,
        fileSizeLimit: 80 * 1024 * 1024,
      });
      if (error) throw new Error(error.message);
    } else if (!existing.public) {
      await supabaseAdmin.storage.updateBucket(BUCKET, { public: true });
    }
    return { ok: true as const };
  });
