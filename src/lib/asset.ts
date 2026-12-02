/**
 * Asset URLs for files in `public/`.
 *
 * The Lovable build serves the site from the domain root, but the GitHub Pages
 * build lives under `/colors-forgift/`, so every root-absolute public asset
 * ("/videos/…", "/__l5e/…", "/favicon.png") has to carry the base path with it.
 * `import.meta.env.BASE_URL` is "/" on Lovable and "/colors-forgift/" on Pages,
 * so this is a no-op everywhere except Pages.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function asset(path: string): string {
  if (!path) return path;
  if (/^(https?:)?\/\//.test(path) || path.startsWith("data:") || path.startsWith("blob:")) return path;
  return BASE + (path.startsWith("/") ? path : `/${path}`);
}
