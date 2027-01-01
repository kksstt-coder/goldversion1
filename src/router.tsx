import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient({
    // Keep visited pages' data in the browser for half an hour; the server keeps no timers.
    defaultOptions: { queries: { gcTime: typeof window === "undefined" ? Infinity : 30 * 60_000 } },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    // Fetch a page's code when its link is touched, so most changes need no loading state.
    defaultPreload: "intent",
    // Never hold a pending state longer than the real load.
    defaultPendingMinMs: 0,
  });

  return router;
};
