import { createServerFn } from '@tanstack/react-start';
import { CRYPTO_MARKETS } from './crypto-markets';
import { parseCandlePrices, parseFirstCandleDate } from './market-history';

async function candles(symbol: string, first: boolean): Promise<unknown> {
  try {
    const url = `https://data-api.binance.vision/api/v3/klines?symbol=${symbol}&interval=${first ? '1d&startTime=0&limit=1' : '1h&limit=24'}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return response.ok ? await response.json() : [];
  } catch { return []; }
}
// Fixed, small universe; cap outbound concurrency within each request, never cache server promises.
export const getMarketHistory = createServerFn({ method: 'GET' }).handler(async (): Promise<Record<string, number[]>> => {
  const result: Record<string, number[]> = {};
  for (let i = 0; i < CRYPTO_MARKETS.length; i += 3) {
    await Promise.all(CRYPTO_MARKETS.slice(i, i + 3).map(async (m) => { result[m.id] = parseCandlePrices(await candles(m.binance, false)); }));
  }
  return result;
});
export const getListingDates = createServerFn({ method: 'GET' }).handler(async (): Promise<Record<string, number>> => {
  const result: Record<string, number> = {};
  for (let i = 0; i < CRYPTO_MARKETS.length; i += 3) {
    await Promise.all(CRYPTO_MARKETS.slice(i, i + 3).map(async (m) => {
      const date = parseFirstCandleDate(await candles(m.binance, true));
      if (date !== null) result[m.id] = date;
    }));
  }
  return result;
});
