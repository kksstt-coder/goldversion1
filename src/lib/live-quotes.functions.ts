import { createServerFn } from '@tanstack/react-start';
import { parseBinanceTickers, parseTickers, type LiveQuote, type QuoteSnapshot } from './live-quotes';
const BINANCE_URL = 'https://data-api.binance.vision/api/v3/ticker/24hr?symbols=%5B%22XAUTUSDT%22,%22BTCUSDT%22,%22ETHUSDT%22,%22TRXUSDT%22%5D';
const BITFINEX_URL = 'https://api-pub.bitfinex.com/v2/tickers?symbols=tXAUT:USD,tBTCUSD,tETHUSD,tTRXUSD,tUSTUSD';
async function load(url: string, parse: (data: unknown) => Record<string, LiveQuote>): Promise<Record<string, LiveQuote>> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    return response.ok ? parse(await response.json()) : {};
  } catch {
    return {};
  }
}
// Public market prices only. No wallet address, account data or caller-supplied URL is sent.
// Binance is preferred for Tether Gold and crypto; Bitfinex supplies USDT/USD and fills in when Binance is unreachable.
export const getLiveQuotes = createServerFn({ method: 'GET' }).handler(async (): Promise<QuoteSnapshot> => {
  const [binance, bitfinex] = await Promise.all([load(BINANCE_URL, parseBinanceTickers), load(BITFINEX_URL, parseTickers)]);
  const quotes = { ...bitfinex, ...binance };
  if (!Object.keys(quotes).length) return { quotes: {}, fetchedAt: 0, error: 'Price feed unavailable' };
  return { quotes, fetchedAt: Date.now(), error: null };
});
