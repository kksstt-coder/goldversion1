import { Link } from "@tanstack/react-router";
import { BarChart3, ChevronDown, ChevronUp, ChevronsUpDown, Search, X } from "lucide-react";
import type { CSSProperties } from "react";

import { type LiveQuote } from "@/lib/live-quotes";
import { AppImage } from "@/components/AppImage";
import background from "@/assets/market-background.webp.asset.json";
import {
  CATEGORIES,
  quotedInstruments,
  formatChange,
  selectInstruments,
  type Category,
  type Instrument,
  type SortDirection,
} from "@/lib/market-data";
import { cn } from "@/lib/utils";

import { CategoryIcon } from "./CategoryIcons";
import { CoinLogo } from "./CoinLogo";
import { Sparkline } from "./Sparkline";

const CATEGORY_LABELS: Record<Category, string> = {
  all: "All",
  crypto: "Crypto",
};

// The screen is laid out on an 851-unit-wide artboard that scales with the column width.
const ARTBOARD = { "--spacing": "calc(100cqw / 851)" } as CSSProperties;

function nextSort(sort: SortDirection | undefined): SortDirection | undefined {
  if (sort === undefined) return "desc";
  return sort === "desc" ? "asc" : undefined;
}

function ChangeBadge({ change }: { change: number }) {
  const up = change >= 0;
  const available = Number.isFinite(change);
  return (
    <span
      className={cn(
        "flex h-50 w-139 shrink-0 items-center justify-center gap-8 rounded-full fs-25 font-semibold text-foreground tabular-nums",
        !available ? "bg-secondary text-muted-foreground" : up ? "badge-up" : "badge-down",
      )}
    >
      {available && <svg viewBox="0 0 16 14" className={cn("h-14 w-16 fill-current", !up && "rotate-180")} aria-hidden="true">
        <path d="M8 0 16 14H0Z" />
      </svg>}
      {formatChange(change)}
    </span>
  );
}

function InstrumentRow({ item, prices, quotesLoading, historyLoading }: { item: Instrument; prices: readonly number[]; quotesLoading: boolean; historyLoading: boolean }) {
  return (
    <li data-testid="market-row" title="Binance USDT quote; streaming updates with polling fallback" className="glass-panel grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-12 rad-30 px-18 py-16">
      <CoinLogo coin={item.coin} className="size-64" />
      <div className="min-w-0">
        <h2 className="truncate fs-27 leading-[1.2] font-bold">{item.coin}/USDT</h2>
        <p className="mt-3 truncate fs-20 text-muted-foreground">{item.name}</p>
      </div>
      <div className="text-right">
        <p className="fs-27 font-semibold tabular-nums">{quotesLoading ? <span className="gv-shimmer h-25 w-124" /> : item.price}</p>
        {historyLoading ? <span className="gv-shimmer h-32 w-100" /> : <Sparkline prices={prices} change={item.change} className="ml-auto h-32 w-100" />}
      </div>
      {quotesLoading ? <span className="gv-shimmer h-50 w-139 rounded-full" /> : <ChangeBadge change={item.change} />}
    </li>
  );
}

export function MarketScreen({
  quotes,
  history,
  quotesLoading,
  historyLoading,
  category,
  query,
  sort,
  onQueryChange,
}: {
  quotes: Record<string, LiveQuote>;
  history: Record<string, number[]>;
  quotesLoading: boolean;
  historyLoading: boolean;
  category: Category;
  query: string;
  sort: SortDirection | undefined;
  onQueryChange: (value: string) => void;
}) {
  const instruments = quotedInstruments(quotes);
  const rows = selectInstruments(instruments, { category, query, sort });
  const SortIcon = sort === "desc" ? ChevronDown : sort === "asc" ? ChevronUp : ChevronsUpDown;

  return (
    <div className="flex min-h-screen justify-center bg-background">
      <div className="@container w-full max-w-[430px]">
        <main style={ARTBOARD} className="relative isolate min-h-screen overflow-hidden bg-background px-21 pb-20">
          {/* The artwork is pinned to the top and to the bottom, so its globe and waves keep their shape on any screen height. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <AppImage
              src={background.url}
              alt=""
              fetchPriority="high"
              className="absolute inset-x-0 top-0 w-full [mask-image:linear-gradient(to_bottom,black_38%,transparent_52%)]"
            />
            <AppImage
              src={background.url}
              alt=""
              className="absolute inset-x-0 bottom-0 w-full [mask-image:linear-gradient(to_bottom,transparent_62%,black_78%)]"
            />
          </div>
          <header className="px-17 pt-52">
            <h1 className="fs-68 leading-none font-extrabold tracking-tight [text-shadow:0_0_calc(var(--spacing)*24)_var(--info)]">
              Market
            </h1>
            <p className="mt-14 fs-26 leading-[1.2] font-medium text-soft">Real-Time Market Quotes</p>
          </header>

          <label className="glass-panel mx-5 mt-31 flex h-74 items-center gap-18 rounded-full pr-20 pl-26 focus-within:border-ring">
            <Search className="size-40 shrink-0 text-soft" strokeWidth={2.4} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search symbol..."
              aria-label="Search symbol"
              autoComplete="off"
              spellCheck={false}
              className="h-full min-w-0 flex-1 bg-transparent fs-24 text-foreground outline-hidden placeholder:text-soft [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="Clear search"
                className="flex size-44 shrink-0 items-center justify-center rounded-full text-soft hover:text-foreground"
              >
                <X className="size-28" aria-hidden="true" />
              </button>
            )}
          </label>

          <nav aria-label="Categories" className="mx-5 mt-26 flex gap-12">
            {CATEGORIES.map((c) => {
              const active = c === category;
              return (
                <Link
                  key={c}
                  to="/market"
                  search={(prev) => {
                    const { cat: _cat, ...rest } = prev;
                    return c === "all" ? rest : { ...rest, cat: c };
                  }}
                  replace
                  resetScroll={false}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex h-68 flex-auto items-center justify-center gap-11 rad-30 px-10 fs-24 font-medium whitespace-nowrap transition-[filter] hover:brightness-125",
                    active ? "chip-gold font-semibold" : "glass-panel text-foreground",
                  )}
                >
                  <CategoryIcon category={c} />
                  {CATEGORY_LABELS[c]}
                </Link>
              );
            })}
          </nav>

          <section aria-label="Quotes" className="mt-31">
            <div className="header-panel flex h-71 items-center rad-20 pr-34 pl-26 fs-25 font-medium text-soft">
              <span className="flex-1">Symbol</span>
              <span className="mr-50">Price</span>
              <Link
                to="/market"
                search={(prev) => {
                  const { sort: _sort, ...rest } = prev;
                  const value = nextSort(sort);
                  return value ? { ...rest, sort: value } : rest;
                }}
                replace
                resetScroll={false}
                aria-label={
                  sort === "desc"
                    ? "Change, sorted high to low"
                    : sort === "asc"
                      ? "Change, sorted low to high"
                      : "Sort by change"
                }
                className={cn("flex items-center gap-12 hover:text-foreground", sort && "text-foreground")}
              >
                Change
                <SortIcon className="size-36" strokeWidth={2.6} aria-hidden="true" />
              </Link>
            </div>

            {rows.length > 0 ? (
              <ul className="mt-4 flex flex-col gap-3">
                {rows.map((item) => (
                  <InstrumentRow key={item.symbol} quotesLoading={quotesLoading} historyLoading={historyLoading} item={item} prices={[...(history[item.symbol] ?? []), ...(quotes[item.symbol] ? [quotes[item.symbol]!.price] : [])]} />
                ))}
              </ul>
            ) : (
              <div className="glass-panel mt-4 flex flex-col items-center rad-30 px-40 py-70 text-center">
                <Search className="size-64 text-soft" aria-hidden="true" />
                <p className="mt-20 fs-28 font-semibold">No symbols found</p>
                <p className="mt-8 fs-22 text-muted-foreground">Try another name or pick a different category.</p>
                <Link to="/market" replace resetScroll={false} className="chip-gold mt-28 flex h-60 items-center rounded-full px-36 fs-23 font-semibold">
                  Show all symbols
                </Link>
              </div>
            )}
          </section>

          <section aria-labelledby="overview-title" className="overview-panel mt-22 rad-38 px-24 py-20">
            <div className="flex items-center gap-10">
              <BarChart3 className="size-34 text-gold" aria-hidden="true" />
              <h2 id="overview-title" className="flex-1 fs-26 font-semibold">Market Overview</h2>
              <span className="fs-24 text-primary">15 Crypto Coins</span>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
