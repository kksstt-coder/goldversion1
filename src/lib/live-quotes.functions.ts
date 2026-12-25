import { createServerFn } from '@tanstack/react-start';
import { parseTickers, type QuoteSnapshot } from './live-quotes';
// Public market prices only. No wallet address, account data or caller-supplied URL is sent.
export const getLiveQuotes = createServerFn({ method: 'GET' }).handler(async (): Promise<QuoteSnapshot> => {
  try {
    const response = await fetch('https://api-pub.bitfinex.com/v2/tickers?symbols=tXAUT:USD,tBTCUSD,tETHUSD,tTRXUSD,tUSTUSD', { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Quote provider unavailable');
    const quotes = parseTickers(await response.json());
    if (!Object.keys(quotes).length) throw new Error('No valid quotes');
    return { quotes, fetchedAt: Date.now(), error: null };
  } catch {
    return { quotes: {}, fetchedAt: 0, error: 'Price feed unavailable' };
  }
});
