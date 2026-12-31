import { CRYPTO_MARKETS, type HomeTab } from './crypto-markets';
import { quotePrice, type LiveQuote } from './live-quotes';
export const CATEGORIES = ['all', 'crypto'] as const;
export type Category = (typeof CATEGORIES)[number];
export type InstrumentCategory = 'crypto';
export type SortDirection = 'asc' | 'desc';
export type IconKind = 'eu' | 'gb' | 'us' | 'de' | 'gold' | 'silver' | 'btc' | 'eth';
export interface Instrument { symbol: string; coin: string; name: string; category: InstrumentCategory; price: string; change: number }
export const INSTRUMENTS: readonly Instrument[] = CRYPTO_MARKETS.map((m) => ({ symbol: m.id, coin: m.coin, name: m.name, category: 'crypto', price: '—', change: NaN }));
export function parseCategory(value?: string): Category { return value === 'crypto' ? 'crypto' : 'all'; }
export function parseSort(value?: string): SortDirection | undefined { return value === 'asc' || value === 'desc' ? value : undefined; }
export function selectInstruments(list: readonly Instrument[], opts: { category: Category; query: string; sort?: SortDirection | undefined }): Instrument[] {
  const q = opts.query.trim().toLowerCase().replace(/[\s/]+/g, '');
  const out = list.filter((item) => (opts.category === 'all' || item.category === opts.category) && (!q || [item.symbol, item.coin, item.name].some((text) => text.toLowerCase().replace(/[\s/]+/g, '').includes(q))));
  if (opts.sort) out.sort((a, b) => {
    if (!Number.isFinite(a.change)) return Number.isFinite(b.change) ? 1 : 0;
    if (!Number.isFinite(b.change)) return -1;
    return (a.change - b.change) * (opts.sort === 'asc' ? 1 : -1);
  });
  return out;
}
export function formatChange(change: number): string { return Number.isFinite(change) ? `${change >= 0 ? '+' : '-'}${Math.abs(change).toFixed(2)}%` : '—'; }
export function quotedInstruments(quotes: Record<string, LiveQuote>): Instrument[] {
  return INSTRUMENTS.map((item) => ({ ...item, price: quotePrice(item.symbol, quotes[item.symbol]), change: quotes[item.symbol]?.change ?? NaN }));
}
/** Five rows per tab, using actual quote volume, daily change or first Binance candle date. */
export function homeMarkets(quotes: Record<string, LiveQuote>, tab: HomeTab, listedAt: Record<string, number> = {}): Instrument[] {
  let rows = quotedInstruments(quotes);
  if (tab === 'Gainers') rows = rows.filter((r) => r.change > 0).sort((a, b) => b.change - a.change);
  if (tab === 'Losers') rows = rows.filter((r) => r.change < 0).sort((a, b) => a.change - b.change);
  if (tab === 'Popular') rows.sort((a, b) => (quotes[b.symbol]?.volume ?? -1) - (quotes[a.symbol]?.volume ?? -1));
  if (tab === 'New Listing') rows = rows.filter((r) => listedAt[r.symbol]).sort((a, b) => (listedAt[b.symbol] ?? 0) - (listedAt[a.symbol] ?? 0));
  return rows.slice(0, 5);
}
/** A real-price line only; no deterministic or invented market trend. */
export function priceLine(prices: readonly number[]): string {
  const valid = prices.filter((v) => Number.isFinite(v) && v > 0);
  if (valid.length < 2) return '';
  const min = Math.min(...valid), spread = Math.max(...valid) - min;
  return valid.map((p, i) => `${i ? 'L' : 'M'}${(i * 124 / (valid.length - 1)).toFixed(1)} ${(spread ? 54 - (p - min) / spread * 48 : 30).toFixed(1)}`).join(' ');
}
