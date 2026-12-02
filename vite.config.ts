// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc. }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

/**
 * GitHub Pages build.
 *
 * Pages serves a project site from https://<owner>.github.io/<repo>/, so that
 * build needs the repo path as its base and a fully static, prerendered output
 * (no server to run server functions). `PAGES_BASE` is only set by the Pages
 * workflow; Lovable builds leave it unset and keep their normal root-served,
 * server-rendered behaviour.
 */
const pagesBase = process.env["PAGES_BASE"];

const PAGES_ROUTES = [
  "/",
  "/shop",
  "/gift-finder",
  "/under-200",
  "/custom",
  "/story",
  "/bag",
  "/wishlist",
  "/admin",
];

export default defineConfig({
  ...(pagesBase
    ? {
        vite: { base: pagesBase },
        // Static export: the prerenderer writes HTML for every route and no
        // Nitro server bundle is produced (Pages cannot run one).
        nitro: false,
      }
    : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(pagesBase
      ? {
          prerender: {
            enabled: true,
            crawlLinks: true,
            failOnError: false,
            pages: PAGES_ROUTES.map((path) => ({ path })),
          },
        }
      : {}),
  },
});
