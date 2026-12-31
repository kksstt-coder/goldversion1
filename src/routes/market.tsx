import { useBinanceLiveQuotes } from "@/lib/use-binance-live-quotes";
import { useMarketHistory } from "@/lib/use-market-history";
import { useWallet } from "@/lib/wallet-context";
import { useSuspenseQuery } from "@tanstack/react-query";
import { liveQuotesOptions } from "@/lib/live-quotes-query";
import { createFileRoute } from "@tanstack/react-router";

import { AppHeader, AppShell } from "@/components/AppShell";
import { GoldVaultNavigation } from "@/components/GoldVaultNavigation";
import { MarketScreen } from "@/components/market/MarketScreen";
import { parseCategory, parseSort } from "@/lib/market-data";

interface MarketSearch {
  q?: string;
  cat?: string;
  sort?: string;
}

function text(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

export const Route = createFileRoute("/market")({
  validateSearch: (search: Record<string, unknown>): MarketSearch => {
    const q = text(search["q"]).slice(0, 40);
    const cat = text(search["cat"]);
    const sort = text(search["sort"]);
    return { ...(q ? { q } : {}), ...(cat ? { cat } : {}), ...(sort ? { sort } : {}) };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(liveQuotesOptions()),
  errorComponent: () => <AppShell><p>Prices could not load. Please refresh.</p></AppShell>,
  notFoundComponent: () => <AppShell><p>Market not found.</p></AppShell>,
  head: () => ({
    meta: [
      { title: "Market — GoldVault Exchange" },
      {
        name: "description",
        content:
          "Live Binance crypto quotes with search and daily change sorting.",
      },
      { property: "og:title", content: "Market — GoldVault Exchange" },
      {
        property: "og:description",
        content:
          "Live Binance crypto quotes with search and daily change sorting.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketPage,
});

function MarketPage() {
  useSuspenseQuery(liveQuotesOptions());
  const { status } = useWallet();
  const quotes = useBinanceLiveQuotes(status === 'connected');
  const { data: history = {} } = useMarketHistory(status === 'connected');
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <AppShell bare>
      <div className="market-theme">
        <AppHeader />
        <MarketScreen
          quotes={quotes}
          history={history}
          category={parseCategory(search.cat)}
          query={search.q ?? ""}
          sort={parseSort(search.sort)}
          onQueryChange={(value) => {
            void navigate({
              to: ".",
              search: (prev) => {
                const { q: _q, ...rest } = prev;
                return value ? { ...rest, q: value } : rest;
              },
              replace: true,
              resetScroll: false,
            });
          }}
        />
        <GoldVaultNavigation />
      </div>
    </AppShell>
  );
}
