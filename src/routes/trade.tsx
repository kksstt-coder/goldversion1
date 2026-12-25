import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Activity, Clock3, Info, Wallet, CandlestickChart, ChartLine } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import balanceFrame from "@/assets/trade-balance-frame.webp.asset.json";
import type { CSSProperties } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { liveQuotesOptions } from "@/lib/live-quotes-query";
import { quotePrice } from "@/lib/live-quotes";
import { TRADE_MARKETS, INTERVALS, type ChartStyle } from "@/lib/trading-chart";
import { TradingViewChart } from "@/components/TradingViewChart";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { TetherGoldOrder } from "@/components/tether-gold-order";

export const Route = createFileRoute("/trade")({
  loader: ({ context }) => context.queryClient.ensureQueryData(liveQuotesOptions()),
  errorComponent: () => <AppShell><p>Prices could not load. Please refresh.</p></AppShell>,
  notFoundComponent: () => <AppShell><p>Market not found.</p></AppShell>,
  head: () => ({
    meta: [
      { title: "Trade — GoldVault Exchange" },
      { name: "description", content: "Buy and sell gold on GoldVault Exchange." },
      { property: "og:title", content: "Trade — GoldVault Exchange" },
      { property: "og:description", content: "Buy and sell gold on GoldVault Exchange." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TradePage,
});

function TradePage() {
  const [interval, setInterval] = useState<keyof typeof INTERVALS>("1m");
  const [marketId, setMarketId] = useState("XAUTUSD");
  const [chartStyle, setChartStyle] = useState<ChartStyle>("candlestick");
  const market = TRADE_MARKETS.find((m) => m.id === marketId) ?? TRADE_MARKETS[0];
  const { data } = useSuspenseQuery(liveQuotesOptions());
  const quote = data.quotes[market.id];
  return (
    <AppShell compact>
      <div className="trade-screen">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-bold">Trade</h1>
          <section aria-label="Wallet Balance" className="trade-balance" style={{ "--balance-frame": `url(${balanceFrame.url})` } as CSSProperties}>
            <Wallet className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 border-l border-border pl-2">
              <p className="text-[10px] leading-tight text-muted-foreground">Wallet Balance</p>
              <p className="text-sm font-bold leading-tight tabular-nums whitespace-nowrap">$1,250.00</p>
            </div>
          </section>
        </div>
        <section
          aria-label="Selected market"
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2"
        >
          <svg viewBox="0 0 64 56" className="size-10" aria-hidden="true">
            <defs>
              <linearGradient id="trade-gold" x2="1" y2="1">
                <stop stopColor="var(--gold-bright)" />
                <stop offset="1" stopColor="var(--gold-deep)" />
              </linearGradient>
            </defs>
            <path
              d="m3 35 20-10 15 8-20 12Z M24 36l20-10 17 8-20 12Z M16 16 38 5l17 9-22 12Z"
              fill="url(#trade-gold)"
              stroke="var(--gold-bright)"
            />
            <path d="M3 35v12l15 8V45m6-9v12l17 8V46M16 16v13l17 9V26" fill="var(--gold)" />
            <path
              d="m18 45 20-12v12L18 55m23-9 20-12v12L41 56M33 26l22-12v13L33 38"
              fill="var(--gold-deep)"
            />
          </svg>
          <div className="min-w-0">
            <h2 className="font-bold">
              <Select value={market.id} onValueChange={setMarketId}>
                <SelectTrigger aria-label="Select market" className="h-auto w-full border-0 p-0 text-base font-bold shadow-none"><SelectValue /></SelectTrigger>
                <SelectContent>{TRADE_MARKETS.map((m) => <SelectItem key={m.id} value={m.id}>{m.label}</SelectItem>)}</SelectContent>
              </Select>
            </h2>
            <p className="text-xs text-muted-foreground">{market.name}</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold tabular-nums" title={quote ? "Bitfinex USD quote; refreshes every 15 seconds" : "Price is available inside the TradingView chart"}>{quotePrice(market.id, quote)}</p>
            <p className={`text-xs font-bold ${quote && quote.change < 0 ? "text-trade-down" : "text-trade-up"}`}>{quote ? `${quote.change >= 0 ? "▲ +" : "▼ "}${quote.changeAmount.toFixed(2)} (${quote.change >= 0 ? "+" : ""}${quote.change.toFixed(2)}%)` : "—"}</p>
          </div>
        </section>
        <div className="trade-chart-controls"><div className="trade-intervals" role="group" aria-label="Chart interval">
          {(Object.keys(INTERVALS) as (keyof typeof INTERVALS)[]).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={interval === value}
              onClick={() => setInterval(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="trade-chart-styles" role="group" aria-label="Chart style">
          <button type="button" aria-label="Candlestick chart" aria-pressed={chartStyle === "candlestick"} onClick={() => setChartStyle("candlestick")}><CandlestickChart className="size-4" /></button>
          <button type="button" aria-label="Line chart" aria-pressed={chartStyle === "line"} onClick={() => setChartStyle("line")}><ChartLine className="size-4" /></button>
        </div></div>
        <TradingViewChart symbol={market.tv} interval={interval} style={chartStyle} />
        <section className="trade-status" aria-label="Market information">
          <div className="flex items-center gap-3">
            <Activity className="size-4 text-primary" aria-hidden="true" />
            <span className="flex-1 text-sm text-muted-foreground">Market Status</span>
            <span className="flex items-center gap-2 font-bold text-trade-up">
              <span className="size-2.5 rounded-full bg-trade-up" />
              See chart
            </span>
          </div>
          <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-border pt-2">
            <Clock3 className="size-4 text-primary" aria-hidden="true" />
            <span className="text-sm text-muted-foreground">Trading Hours</span>
            <span className="text-[10px] sm:text-xs">Exchange schedule (UTC)</span>
          </div>
        </section>
        <TetherGoldOrder />
        <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
          <Info className="size-3" aria-hidden="true" />
          TradingView market feed · No live orders
        </p>
      </div>
    </AppShell>
  );
}
