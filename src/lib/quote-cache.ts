import type { QueryClient } from '@tanstack/react-query';
import { CRYPTO_MARKETS } from './crypto-markets';
import type { LiveQuote, QuoteSnapshot } from './live-quotes';

export const LIVE_QUOTES_KEY = ['live-quotes'] as const;

/** `at` is when the price reached this device; `saved` marks one remembered from an earlier visit. */
export interface CachedQuote extends LiveQuote { at: number; saved?: boolean }
export interface QuoteCache {
  quotes: Record<string, CachedQuote>;
  /** False while only single streamed coins have arrived and the whole list has not. */
  ready: boolean;
}

const STORAGE_KEY = 'goldvault.last-quotes';
const MAX_SAVED_AGE = 24 * 60 * 60_000;

/** A poll never erases a price it lacks, nor one streamed after the poll was sent. */
export function mergePoll(current: QuoteCache | undefined, incoming: Record<string, LiveQuote>, sentAt: number, now: number): QuoteCache {
  const quotes = { ...current?.quotes };
  for (const [id, quote] of Object.entries(incoming)) {
    const known = quotes[id];
    if (known && !known.saved && known.at > sentAt) continue;
    quotes[id] = { ...quote, at: now };
  }
  return { quotes, ready: true };
}

export function mergeTick(current: QuoteCache | undefined, id: string, quote: LiveQuote, now: number): QuoteCache {
  return { quotes: { ...current?.quotes, [id]: { ...quote, at: now } }, ready: current?.ready ?? false };
}

/** Reads remembered prices, dropping malformed, unlisted and day-old ones. */
export function parseSaved(raw: string | null, now: number): QuoteCache | null {
  let data: unknown;
  try { data = JSON.parse(raw ?? 'null'); } catch { return null; }
  if (typeof data !== 'object' || data === null) return null;
  const quotes: Record<string, CachedQuote> = {};
  for (const { id } of CRYPTO_MARKETS) {
    const item = (data as Record<string, unknown>)[id];
    if (typeof item !== 'object' || item === null) continue;
    const { price, change, changeAmount, volume, at } = item as Partial<Record<string, unknown>>;
    if (typeof price !== 'number' || !(price > 0) || typeof change !== 'number' || typeof changeAmount !== 'number' || typeof at !== 'number') continue;
    if (at > now || now - at > MAX_SAVED_AGE) continue;
    quotes[id] = { price, change, changeAmount, volume: typeof volume === 'number' ? volume : 0, at, saved: true };
  }
  const count = Object.keys(quotes).length;
  return count ? { quotes, ready: count === CRYPTO_MARKETS.length } : null;
}

export function saveQuotes(client: QueryClient): void {
  const quotes = client.getQueryData<QuoteCache>(LIVE_QUOTES_KEY)?.quotes;
  if (!quotes || !Object.keys(quotes).length) return;
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes)); } catch { /* Storage full or blocked. */ }
}

/** Shows the last real prices until fresh ones arrive; the query stays stale so it still fetches. */
export function restoreQuotes(client: QueryClient): void {
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(STORAGE_KEY); } catch { return; }
  const saved = parseSaved(raw, Date.now());
  const state = client.getQueryState<QuoteCache>(LIVE_QUOTES_KEY);
  if (!saved || state?.data?.ready) return;
  client.setQueryData<QuoteCache>(LIVE_QUOTES_KEY, (current) => ({
    quotes: { ...saved.quotes, ...current?.quotes }, ready: saved.ready,
  }), { updatedAt: 0 });
}

/** Puts prices fetched while the server rendered the page into the cache, never over newer ones. */
export function seedQuotes(client: QueryClient, snapshot: QuoteSnapshot | null): void {
  if (!snapshot || !Object.keys(snapshot.quotes).length) return;
  client.setQueryData<QuoteCache>(LIVE_QUOTES_KEY, (current) => mergePoll(current, snapshot.quotes, 0, Date.now()));
}
