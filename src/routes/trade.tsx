import { createFileRoute, useBlocker } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Wallet, CandlestickChart, ChartLine } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import balanceFrame from "@/assets/trade-balance-frame.webp";
import type { CSSProperties } from "react";
import { TRADE_MARKETS, INTERVALS, type ChartStyle } from "@/lib/trading-chart";
import { TradingViewChart, TradingViewQuote } from "@/components/TradingViewChart";
import { WalletBalance } from "@/components/WalletBalance";
import { MarketPicker } from "@/components/MarketPicker";
import { TetherGoldOrder } from "@/components/tether-gold-order";
import { usePendingTradeSettlement } from "@/lib/use-pending-trades";
import { getLiveQuotes } from "@/lib/live-quotes.functions";
import { liveQuotesOptions } from "@/lib/live-quotes-query";
import { seedQuotes } from "@/lib/quote-cache";

export const Route = createFileRoute("/trade")({
  head: () => ({
    meta: [
      { title: "Trade — GoldVault Exchange" },
      { name: "description", content: "View Binance crypto charts and open Buy or Sell order windows on GoldVault Exchange." },
      { property: "og:title", content: "Trade — GoldVault Exchange" },
      { property: "og:description", content: "View Binance crypto charts and open Buy or Sell order windows on GoldVault Exchange." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://s3.tradingview.com" },
      { rel: "preconnect", href: "https://www.tradingview-widget.com" },
    ],
  }),
  // Opening Trade directly delivers real prices with the page; the wait is capped so a slow feed never holds it.
  loader: async ({ context }) => {
    if (typeof window !== "undefined") {
      void context.queryClient.prefetchQuery(liveQuotesOptions());
      return null;
    }
    return Promise.race([
      getLiveQuotes().catch(() => null),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
    ]);
  },
  component: TradePage,
});

function TradePage() {
  const client = useQueryClient();
  usePendingTradeSettlement();
  const serverQuotes = Route.useLoaderData();
  useEffect(() => seedQuotes(client, serverQuotes), [client, serverQuotes]);
  const [interval, setInterval] = useState<keyof typeof INTERVALS>("4h");
  const [marketId, setMarketId] = useState("XAUTUSD");
  const [chartStyle, setChartStyle] = useState<ChartStyle>("candlestick");
  const [trading, setTrading] = useState(false);
  useBlocker({ shouldBlockFn: () => trading, enableBeforeUnload: trading });
  const market = TRADE_MARKETS.find((m) => m.id === marketId) ?? TRADE_MARKETS[0]!;
  return (
    <AppShell compact>
      <div className="trade-screen">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-bold">Trade</h1>
          <section aria-label="Wallet Balance" className="trade-balance" style={{ "--balance-frame": `url(${balanceFrame})` } as CSSProperties}>
            <Wallet className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 border-l border-border pl-2">
              <p className="text-[10px] leading-tight text-muted-foreground">Wallet Balance</p>
              <p className="text-sm font-bold leading-tight tabular-nums whitespace-nowrap">$<WalletBalance /></p>
            </div>
          </section>
        </div>
        <section aria-label="Selected market" className="trade-market">
          <div className="min-w-0">
            <h2 className="flex min-w-0"><MarketPicker market={market} onSelect={setMarketId} /></h2>
            <p className="truncate text-xs text-muted-foreground">{market.name}</p>
          </div>
          <TradingViewQuote symbol={market.tv} />
        </section>
        <div className="trade-chart-controls">
          <div className="trade-intervals" role="group" aria-label="Chart interval">
            {(Object.keys(INTERVALS) as (keyof typeof INTERVALS)[]).map((value) => (
              <button key={value} type="button" aria-pressed={interval === value} onClick={() => setInterval(value)}>
                {value}
              </button>
            ))}
          </div>
          <div className="trade-chart-styles" role="group" aria-label="Chart style">
            <button type="button" aria-label="Candlestick chart" aria-pressed={chartStyle === "candlestick"} onClick={() => setChartStyle("candlestick")}><CandlestickChart className="size-4" /></button>
            <button type="button" aria-label="Line chart" aria-pressed={chartStyle === "line"} onClick={() => setChartStyle("line")}><ChartLine className="size-4" /></button>
          </div>
        </div>
        <TradingViewChart symbol={market.tv} interval={interval} style={chartStyle} />
        <TetherGoldOrder market={market} balance={<WalletBalance />} onTradingChange={setTrading} />
      </div>
    </AppShell>
  );
}
