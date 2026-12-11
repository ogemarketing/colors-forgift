// Contact + social details preserved from the previous Colors website.
import logo from "@/assets/wordmark.png.asset.json";
import butterfly from "@/assets/butterfly.jpg.asset.json";
import founder from "@/assets/founder.jpeg.asset.json";
import { asset } from "@/lib/asset";
import { useEffect, useState } from "react";

export const site = {
  whatsappNumber: "201515953893",
  whatsappDisplay: "01515953893",
  email: "hello@colors.studio",
  instagram: "https://www.instagram.com/ccol.orss/",
  facebook: "https://www.facebook.com/groups/472065903985715/?ref=share_group_link",
  tiktok: "https://www.tiktok.com/@colors9669?_t=ZS-8rgqBPLdjNA&_r=1",
  // Live product sync sheet carried over from the old site (publish-to-web CSV).
  sheetCsvUrl:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vSmYxvx4a3rHiTOZjpon1uIxe8d7MdojSgE0RNY1z_4pM5E3E5gmoXk1zfv8Y2EsJFbhP2UzxnnOdyK/pub?gid=0&single=true&output=csv",
  logoUrl: asset(logo.url),
  /**
   * The same wordmark, hue-shifted to the poster red for the Christmas season.
   * It lives in `public/brand/`, NOT under `/__l5e/`: that prefix is served from
   * the host's own asset store, so any file added there 404s in production.
   */
  logoRedUrl: asset("/brand/colors-wordmark-red.png"),
  /** the same artwork in cream, for the footer once her pattern is behind it */
  logoCreamUrl: asset("/brand/colors-wordmark-cream.png"),
  butterflyUrl: asset(butterfly.url),
  founderUrl: asset(founder.url),
};

let liveSiteSettings: Partial<Pick<typeof site, "whatsappNumber" | "whatsappDisplay" | "email" | "instagram" | "facebook" | "tiktok">> = {};

export function updateSiteSettings(
  settings: Partial<Pick<typeof site, "whatsappNumber" | "whatsappDisplay" | "email" | "instagram" | "facebook" | "tiktok">>,
) {
  liveSiteSettings = { ...liveSiteSettings, ...settings };
  if (typeof window !== "undefined") window.dispatchEvent(new Event("colors:site-settings"));
}

export function getSiteSetting<K extends "whatsappNumber" | "whatsappDisplay" | "email" | "instagram" | "facebook" | "tiktok">(
  key: K,
): (typeof site)[K] {
  return liveSiteSettings[key] ?? site[key];
}

export function useSiteSettings() {
  const [values, setValues] = useState({ ...site, ...liveSiteSettings });
  useEffect(() => {
    const sync = () => setValues({ ...site, ...liveSiteSettings });
    window.addEventListener("colors:site-settings", sync);
    sync();
    return () => window.removeEventListener("colors:site-settings", sync);
  }, []);
  return values;
}

export function waLink(message: string) {
  return `https://wa.me/${getSiteSetting("whatsappNumber")}?text=${encodeURIComponent(message)}`;
}
