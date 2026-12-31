import { createServerFn } from '@tanstack/react-start';
import { parseBinanceTickers, type LiveQuote, type QuoteSnapshot } from './live-quotes';
import { BINANCE_REST_URL } from './crypto-markets';
async function load(url: string, parse: (data: unknown) => Record<string, LiveQuote>): Promise<Record<string, LiveQuote>> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    return response.ok ? parse(await response.json()) : {};
  } catch {
    return {};
  }
}
// Public fixed-symbol Binance prices only: never forward wallet data or accept a caller URL.
export const getLiveQuotes = createServerFn({ method: 'GET' }).handler(async (): Promise<QuoteSnapshot> => {
  const quotes = await load(BINANCE_REST_URL, parseBinanceTickers);
  return { quotes, fetchedAt: Object.keys(quotes).length ? Date.now() : 0, error: Object.keys(quotes).length ? null : 'Price feed unavailable' };
});
