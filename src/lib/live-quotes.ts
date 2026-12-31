import { BINANCE_IDS } from "./crypto-markets";
export interface LiveQuote { price: number; change: number; changeAmount: number; volume?: number }
export interface QuoteSnapshot { quotes: Record<string, LiveQuote>; fetchedAt: number; error: string | null }
const SYMBOLS: Record<string, string> = { 'tXAUT:USD': 'XAUTUSD', tBTCUSD: 'BTCUSD', tETHUSD: 'ETHUSD', tTRXUSD: 'TRXUSD', tUSTUSD: 'USDTUSD' };
/** Bitfinex trading ticker: daily change, relative change, last price at indices 5/6/7. */
export function parseTickers(data: unknown): Record<string, LiveQuote> {
  const quotes: Record<string, LiveQuote> = {};
  if (!Array.isArray(data)) return quotes;
  for (const row of data) {
    if (!Array.isArray(row) || typeof row[0] !== 'string') continue;
    const symbol = SYMBOLS[row[0]];
    const price: unknown = row[7], change: unknown = row[6], changeAmount: unknown = row[5];
    if (!symbol || typeof price !== 'number' || !Number.isFinite(price) || price <= 0 || typeof change !== 'number' || !Number.isFinite(change) || typeof changeAmount !== 'number' || !Number.isFinite(changeAmount)) continue;
    quotes[symbol] = { price, change: change * 100, changeAmount };
  }
  return quotes;
}
const BINANCE = BINANCE_IDS;
/** Binance 24h ticker rows: lastPrice, priceChange and priceChangePercent arrive as numeric strings. */
export function parseBinanceTickers(data: unknown): Record<string, LiveQuote> {
  const quotes: Record<string, LiveQuote> = {};
  if (!Array.isArray(data)) return quotes;
  for (const row of data as unknown[]) {
    if (typeof row !== 'object' || row === null) continue;
    const item = row as Record<string, unknown>;
    const symbol = typeof item['symbol'] === 'string' ? BINANCE[item['symbol']] : undefined;
    const price = Number(item['lastPrice']), change = Number(item['priceChangePercent']), changeAmount = Number(item['priceChange']);
    if (!symbol || typeof item['lastPrice'] !== 'string' || !Number.isFinite(price) || price <= 0 || !Number.isFinite(change) || !Number.isFinite(changeAmount)) continue;
    quotes[symbol] = { price, change, changeAmount, volume: Number(item['quoteVolume']) || 0 };
  }
  return quotes;
}
export function quotePrice(symbol: string, quote?: LiveQuote): string {
  if (!quote) return '—';
  const decimals = quote.price < 1 ? 5 : quote.price < 10 ? 4 : 2;
  return quote.price.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
