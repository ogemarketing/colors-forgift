/**
 * The contact details the founder edits in the dashboard: the phone number the
 * WhatsApp buttons open, the display form of it, the email and the three social
 * links.
 *
 * The row is readable by everyone, so the storefront reads it with the
 * publishable key rather than through a server function. That keeps the site
 * working on a host that has no service key, and this sanitiser is the one gate
 * both paths go through: only these six keys, and only values that are the
 * shape they claim to be.
 */
export const CONTACT_KEYS = [
  "whatsappNumber",
  "whatsappDisplay",
  "email",
  "instagram",
  "facebook",
  "tiktok",
] as const;

export type ContactSettings = Partial<Record<(typeof CONTACT_KEYS)[number], string>>;

export function sanitizeContactSettings(raw: unknown): ContactSettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const source = raw as Record<string, unknown>;
  const safe: ContactSettings = {};
  for (const key of CONTACT_KEYS) {
    const value = source[key];
    if (typeof value !== "string" || value.length > 300) continue;
    if (key === "whatsappNumber" && !/^\d{8,15}$/.test(value)) continue;
    if (key === "instagram" || key === "facebook" || key === "tiktok") {
      try {
        if (!["https:"].includes(new URL(value).protocol)) continue;
      } catch {
        continue;
      }
    }
    safe[key] = value;
  }
  return safe;
}
