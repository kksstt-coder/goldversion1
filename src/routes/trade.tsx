import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  ChevronRight,
  Clock3,
  Info,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/trade")({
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
  const [interval, setInterval] = useState("1m");
  const [notice, setNotice] = useState<string | null>(null);
  return (
    <AppShell>
      <div className="trade-screen -mx-1.5 -my-3 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-bold">Trade</h1>
          <button
            type="button"
            className="trade-history"
            onClick={() => setNotice("Order History — Coming soon")}
          >
            <Clock3 className="size-4" aria-hidden="true" /> Order History{" "}
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <section aria-label="Wallet Balance" className="trade-balance">
            <Wallet className="size-8 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 border-l border-border pl-2.5">
              <p className="text-[11px] text-muted-foreground">Wallet Balance</p>
              <p className="text-lg font-bold tabular-nums">$1,250.00</p>
            </div>
          </section>
          <section aria-label="Available for Trade" className="trade-balance">
            <ChartNoAxesColumnIncreasing
              className="size-8 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0 border-l border-border pl-2.5">
              <p className="text-[11px] text-muted-foreground">Available for Trade</p>
              <p className="text-lg font-bold tabular-nums">$1,250.00</p>
            </div>
          </section>
        </div>
        <section
          aria-label="Gold vs US Dollar"
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5"
        >
          <svg viewBox="0 0 64 56" className="size-14" aria-hidden="true">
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
            <h2 className="flex items-center gap-1 text-xl font-bold">
              XAU/USD <ChevronDown className="size-4" aria-hidden="true" />
            </h2>
            <p className="text-xs text-muted-foreground">Gold vs US Dollar</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold tabular-nums">2,736.50</p>
            <p className="text-xs font-bold text-trade-up">▲ +24.32 (+0.90%)</p>
          </div>
        </section>
        <div className="trade-intervals" role="group" aria-label="Chart interval">
          {["1m", "5m", "15m", "1h", "4h", "1D"].map((value) => (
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
        <GoldChart />
        <section className="trade-status" aria-label="Market information">
          <div className="flex items-center gap-3">
            <Activity className="size-6 text-primary" aria-hidden="true" />
            <span className="flex-1 text-sm text-muted-foreground">Market Status</span>
            <span className="flex items-center gap-2 font-bold text-trade-up">
              <span className="size-2.5 rounded-full bg-trade-up" />
              Open
            </span>
          </div>
          <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-border pt-4">
            <Clock3 className="size-6 text-primary" aria-hidden="true" />
            <span className="text-sm text-muted-foreground">Trading Hours</span>
            <span className="text-[10px] sm:text-xs">Mon – Sat, 00:00 – 24:00 (UTC)</span>
          </div>
        </section>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="trade-action trade-buy"
            onClick={() => setNotice("Buy — Coming soon")}
          >
            <ArrowUpRight aria-hidden="true" />
            Buy
          </button>
          <button
            type="button"
            className="trade-action trade-sell"
            onClick={() => setNotice("Sell — Coming soon")}
          >
            <ArrowDownRight aria-hidden="true" />
            Sell
          </button>
        </div>
        {notice && (
          <p
            role="status"
            className="rounded-xl border border-gold-line bg-card p-3 text-center text-sm text-primary"
          >
            {notice}
          </p>
        )}
        <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
          <Info className="size-3" aria-hidden="true" />
          Demo figures and chart · No live orders
        </p>
      </div>
    </AppShell>
  );
}

// Fixed sample candles reproduce the reference, not a live price feed.
function GoldChart() {
  const closes = [
    2727.1, 2726.7, 2725.8, 2726.6, 2727.8, 2729.1, 2727.4, 2728.4, 2729.5, 2731, 2730.3, 2729.4,
    2730.2, 2731.6, 2733.2, 2734.9, 2733.5, 2732.8, 2731.8, 2730.2, 2731.4, 2731.6, 2732.5, 2730.6,
    2732.1, 2733.3, 2732.8, 2733.5, 2735, 2736.4, 2737.6, 2735.7, 2735.1, 2734.9, 2735.9, 2737.5,
  ];
  const y = (price: number) => 230 - (price - 2725) * 17;
  return (
    <section aria-label="Sample XAU/USD candlestick chart" className="trade-chart">
      <svg
        viewBox="0 0 420 300"
        role="img"
        aria-label="Gold candlestick chart, sample price 2,736.50"
      >
        <defs>
          <clipPath id="trade-plot">
            <rect width="354" height="298" rx="12" />
          </clipPath>
        </defs>
        <g stroke="var(--border)" strokeOpacity="0.45">
          {[0, 60, 120, 180, 240, 300, 354].map((x) => (
            <path key={x} d={`M${x} 0V300`} />
          ))}
          {[35, 95, 155, 215, 260].map((v) => (
            <path key={v} d={`M0 ${v}H354`} />
          ))}
        </g>
        <g clipPath="url(#trade-plot)">
          {closes.map((close, i) => {
            const open = closes[i - 1] ?? 2724.8;
            const up = close >= open;
            const color = up ? "var(--trade-up)" : "var(--trade-down)";
            const x = i * 9.65 + 5;
            return (
              <g key={i} fill={color} stroke={color}>
                <path
                  d={`M${x} ${y(Math.max(open, close) + 0.8)}V${y(Math.min(open, close) - 0.7)}`}
                  strokeWidth="0.8"
                />
                <rect
                  x={x - 3.3}
                  y={y(Math.max(open, close))}
                  width="6.6"
                  height={Math.max(2, Math.abs(y(open) - y(close)))}
                />
                <rect
                  x={x - 3.8}
                  y={300 - (12 + ((i * 13) % 27))}
                  width="7.6"
                  height={12 + ((i * 13) % 27)}
                  opacity="0.65"
                  stroke="none"
                />
              </g>
            );
          })}
        </g>
        <path d={`M0 ${y(2736.5)}H354`} stroke="var(--trade-up)" strokeDasharray="4 3" />
        <g fill="var(--muted-foreground)" fontSize="11" fontFamily="var(--font-sans)">
          {[2740, 2735, 2730, 2725].map((v) => (
            <text key={v} x="362" y={y(v) + 4}>
              {v.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </text>
          ))}
        </g>
        <rect x="354" y={y(2736.5) - 11} width="66" height="23" rx="6" fill="var(--trade-up)" />
        <text x="387" y={y(2736.5) + 4} textAnchor="middle" fill="var(--ink)" fontSize="11">
          2,736.50
        </text>
      </svg>
    </section>
  );
}
