import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    // GitHub Pages serves the site from /<repo>/; "/" on Lovable.
    ...(import.meta.env.BASE_URL !== "/" ? { basepath: import.meta.env.BASE_URL.replace(/\/$/, "") } : {}),
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
