import type { LiveQuote } from './live-quotes';
import { TRADE_MARKETS } from './trading-chart';

const SYMBOL_TO_ID: Record<string, string> = {};
for (const market of TRADE_MARKETS) {
  const symbol = market.tv.split(':')[1];
  if (symbol) SYMBOL_TO_ID[symbol] = market.id;
}
const SYMBOLS = TRADE_MARKETS.map((market) => market.tv.split(':')[1]).filter((symbol): symbol is string => Boolean(symbol));
export const BINANCE_STREAM_URL = `wss://data-stream.binance.vision/stream?streams=${SYMBOLS.map((symbol) => `${symbol.toLowerCase()}@miniTicker`).join('/')}`;
export const BINANCE_REST_URL = `https://data-api.binance.vision/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(SYMBOLS))}`;

export interface BinanceStreamQuote { id: string; quote: LiveQuote }

/** Reads a public Binance miniTicker message without accepting malformed prices. */
export function parseBinanceStreamMessage(raw: unknown): BinanceStreamQuote | null {
  let message: unknown = raw;
  if (typeof raw === 'string') {
    try { message = JSON.parse(raw); } catch { return null; }
  }
  if (typeof message !== 'object' || message === null) return null;
  const envelope = message as Record<string, unknown>;
  const data = typeof envelope['data'] === 'object' && envelope['data'] !== null ? envelope['data'] : message;
  if (typeof data !== 'object' || data === null) return null;
  const item = data as Record<string, unknown>;
  const symbol = typeof item['s'] === 'string' ? item['s'] : '';
  const id = SYMBOL_TO_ID[symbol];
  const price = Number(item['c']);
  const open = Number(item['o']);
  if (!id || !Number.isFinite(price) || price <= 0 || !Number.isFinite(open) || open <= 0) return null;
  return { id, quote: { price, changeAmount: price - open, change: ((price - open) / open) * 100 } };
}
