import { HOME_TABS, parseHomeTab } from "@/lib/crypto-markets";
import { formatChange, homeMarkets } from "@/lib/market-data";
import { useBinanceLiveQuotes, useLiveQuotesLoading } from "@/lib/use-binance-live-quotes";
import { useMarketHistory, useListingDates } from "@/lib/use-market-history";
import { useWallet } from "@/lib/wallet-context";
import { CoinLogo } from "@/components/market/CoinLogo";
import { Sparkline } from "@/components/market/Sparkline";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  CandlestickChart,
  ClipboardList,
  Gift,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { AppImage } from "@/components/AppImage";
import welcomeBonus from "@/assets/welcome-bonus.webp";
import { AppShell } from "@/components/AppShell";
import { NetworkWarning } from "@/components/ConnectedWallet";
import { HomeBanner } from "@/components/HomeBanner";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => typeof search['tab'] === 'string' ? { tab: search['tab'] } : {},
  errorComponent: () => <AppShell><p>Prices could not load. Please refresh.</p></AppShell>,
  notFoundComponent: () => <AppShell><p>Page not found.</p></AppShell>,
  head: () => ({
    meta: [
      { title: "Home — GoldVault Exchange" },
      { name: "description", content: "GoldVault Exchange, the premium gold trading platform. Connect your imToken TRON wallet to get started." },
      { property: "og:title", content: "Home — GoldVault Exchange" },
      { property: "og:description", content: "GoldVault Exchange, the premium gold trading platform. Connect your imToken TRON wallet to get started." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Look only: these buttons open nothing until the user asks for links.
const QUICK: { label: string; icon: LucideIcon }[] = [
  { label: "Market", icon: CandlestickChart },
  { label: "Wallet", icon: Wallet },
  { label: "Order", icon: ClipboardList },
  { label: "Rewards", icon: Gift },
];

const TABS = HOME_TABS;

const ACTIVITY = [{ title: "Deposit Success", amount: "+100.00 USDT", time: "2 mins ago" }];

const QUICK_CLASS =
  "flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-gold-line bg-panel-gradient px-1 py-3 text-[11px] font-semibold transition-colors active:border-primary";
// Fixed figure columns keep the chart, price and change aligned from row to row.
const COIN_ROW =
  "grid grid-cols-[2rem_minmax(0,1fr)_2.5rem_4.5rem_3.25rem] items-center gap-2 px-3 py-2.5 sm:grid-cols-[2rem_minmax(0,1fr)_5rem_6rem_4rem]";
const PANEL = "rounded-2xl border border-gold-line bg-panel-gradient";

// Other Home sections remain unchanged; only Market Overview is live.
function Index() {
  const { status } = useWallet();
  const enabled = status === 'connected';
  const quotes = useBinanceLiveQuotes(enabled);
  const quotesLoading = useLiveQuotesLoading(enabled);
  const tab = parseHomeTab(Route.useSearch().tab);
  const { data: history = {}, isLoading: historyLoading } = useMarketHistory(enabled);
  const { data: listedAt = {}, isLoading: listingLoading } = useListingDates(enabled && tab === 'New Listing');
  const coins = homeMarkets(quotes, tab, listedAt);
  const rowsLoading = coins.length === 0 && (quotesLoading || listingLoading);

  return (
    <AppShell>
      <div className="-mx-1.5 -my-4 space-y-3.5">
        <h1 className="sr-only">Home</h1>
        <NetworkWarning />
        <HomeBanner />

        <div className="grid grid-cols-4 gap-2">
          {QUICK.map(({ label, icon: Icon }) => (
            <button key={label} type="button" className={QUICK_CLASS}>
              <Icon className="size-6 text-primary" aria-hidden="true" />
              <span className="max-w-full truncate">{label}</span>
            </button>
          ))}
        </div>

        <section aria-labelledby="market-heading" className={PANEL}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3.5 pt-3.5">
            <h2 id="market-heading" className="flex min-w-0 items-center gap-2 text-base font-bold">
              <BarChart3 className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate">Market Overview</span>
            </h2>
            <Link to="/market" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              View All
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto px-3.5">
            {TABS.map((name) => (
              <Link
                key={name}
                to="/"
                search={{ tab: name }}
                replace
                resetScroll={false}
                aria-current={tab === name ? 'true' : undefined}
                className={`inline-flex h-8 shrink-0 items-center rounded-full px-3 text-xs font-semibold transition-colors ${tab === name ? 'bg-gold-gradient text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}
              >{name}</Link>
            ))}
          </div>
          <ul className="mt-2.5 divide-y divide-border border-t border-border">
            {coins.map((coin) => (
              <li
                key={coin.symbol}
                data-testid="home-market-row"
                className={COIN_ROW}
              >
                <CoinLogo coin={coin.coin} className="size-8" />
                <span className="min-w-0">
                  <span className="block truncate text-sm leading-tight font-bold">{coin.coin}</span>
                  <span className="block truncate text-xs leading-tight text-muted-foreground">{coin.name}</span>
                </span>
                {historyLoading ? <span className="gv-shimmer h-5 w-full" /> : <Sparkline prices={[...(history[coin.symbol] ?? []), ...(quotes[coin.symbol] ? [quotes[coin.symbol]!.price] : [])]} change={coin.change} className="h-5 w-full" />}
                <span className="text-right text-xs font-semibold tabular-nums sm:text-sm">{quotesLoading ? <span className="gv-shimmer h-3 w-16" /> : coin.price === "—" ? "—" : `$${coin.price}`}</span>
                <span className={`text-right text-[11px] font-semibold tabular-nums ${!Number.isFinite(coin.change) ? 'text-muted-foreground' : coin.change < 0 ? 'text-trade-down' : 'text-success'}`}>{quotesLoading ? <span className="gv-shimmer h-3 w-10" /> : formatChange(coin.change)}</span>
              </li>
            ))}
            {rowsLoading && Array.from({ length: 5 }, (_, i) => (
              <li key={i} aria-hidden="true" className={COIN_ROW}>
                <span className="gv-shimmer size-8 rounded-full" />
                <span className="gv-shimmer h-8 w-full max-w-20" />
                <span className="gv-shimmer h-5 w-full" />
                <span className="gv-shimmer h-3 w-full" />
                <span className="gv-shimmer h-3 w-full" />
              </li>
            ))}
          </ul>
          {coins.length === 0 && !rowsLoading && <p className="px-3.5 py-5 text-center text-sm text-muted-foreground">{tab === 'Gainers' ? 'No gainers right now.' : tab === 'Losers' ? 'No losers right now.' : 'Market data unavailable.'}</p>}
        </section>

        <button type="button" className="block w-full transition-transform active:scale-[0.99]">
          <AppImage
            src={welcomeBonus}
            alt="Welcome Bonus 100%. Get up to 100% bonus on your first deposit. Claim now."
            width={830}
            height={187}
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
        </button>

        <section aria-labelledby="activity-heading" className={`${PANEL} px-3.5 py-3.5`}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <h2 id="activity-heading" className="flex min-w-0 items-center gap-2 text-base font-bold">
              <Zap className="size-5 shrink-0 fill-primary text-primary" aria-hidden="true" />
              <span className="truncate">Recent Activity</span>
            </h2>
            <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              View All
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-3 space-y-3">
            {ACTIVITY.map((item) => (
              <li key={item.title} className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2.5 text-sm">
                <span className="flex size-6 items-center justify-center rounded-full bg-success text-success-foreground">
                  <ArrowDown className="size-3.5" aria-hidden="true" />
                </span>
                <span className="truncate font-medium">{item.title}</span>
                <span className="font-semibold text-success tabular-nums">{item.amount}</span>
                <span className="text-xs text-muted-foreground">{item.time}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
