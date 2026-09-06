import { createServerFn } from "@tanstack/react-start";

export type InstaPost = {
  id: string;
  image: string;
  permalink: string;
  caption: string;
  isVideo: boolean;
};

type FeedResult = { configured: boolean; posts: InstaPost[] };

// Short server-side cache so we don't hit Instagram on every page view.
let cache: { at: number; data: FeedResult } | null = null;
const TTL_MS = 10 * 60 * 1000;

export const getInstagramFeed = createServerFn({ method: "GET" }).handler(async (): Promise<FeedResult> => {
  const token = process.env["INSTAGRAM_ACCESS_TOKEN"];
  if (!token) return { configured: false, posts: [] };

  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;

  const url =
    "https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=12&access_token=" +
    encodeURIComponent(token);

  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.error(`Instagram feed failed [${res.status}]: ${await res.text()}`);
      return cache?.data ?? { configured: true, posts: [] };
    }
    const json = (await res.json()) as {
      data?: Array<{
        id: string;
        caption?: string;
        media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
        media_url?: string;
        thumbnail_url?: string;
        permalink: string;
      }>;
    };
    const posts: InstaPost[] = (json.data ?? [])
      .map((m) => ({
        id: m.id,
        image: (m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url) ?? "",
        permalink: m.permalink,
        caption: m.caption ?? "",
        isVideo: m.media_type === "VIDEO",
      }))
      .filter((p) => p.image)
      .slice(0, 6);
    const data = { configured: true, posts };
    cache = { at: Date.now(), data };
    return data;
  } catch (err) {
    console.error("Instagram feed error", err);
    return cache?.data ?? { configured: true, posts: [] };
  }
});
