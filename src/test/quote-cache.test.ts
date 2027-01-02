import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it } from 'vitest';
import { CRYPTO_MARKETS } from '@/lib/crypto-markets';
import { LIVE_QUOTES_KEY, mergePoll, mergeTick, parseSaved, restoreQuotes, saveQuotes, seedQuotes, type QuoteCache } from '@/lib/quote-cache';

const q = (price: number) => ({ price, change: 1, changeAmount: 1, volume: 0 });
const price = (cache: QuoteCache | undefined | null, id: string) => cache?.quotes[id]?.price;

describe('shared live prices', () => {
  beforeEach(() => window.localStorage.clear());

  it('shows a streamed price before the first full list arrives', () => {
    const cache = mergeTick(undefined, 'BTCUSD', q(10), 5);
    expect(price(cache, 'BTCUSD')).toBe(10);
    expect(cache.ready).toBe(false);
  });
  it('keeps known prices when a poll comes back empty or incomplete', () => {
    const known = mergePoll(undefined, { BTCUSD: q(10), ETHUSD: q(20) }, 0, 1);
    expect(mergePoll(known, {}, 2, 3).quotes).toEqual(known.quotes);
    const partial = mergePoll(known, { BTCUSD: q(11) }, 2, 3);
    expect([price(partial, 'BTCUSD'), price(partial, 'ETHUSD')]).toEqual([11, 20]);
  });
  it('does not let a slow poll replace a newer streamed price', () => {
    const streamed = mergeTick(undefined, 'BTCUSD', q(12), 50);
    expect(price(mergePoll(streamed, { BTCUSD: q(10) }, 40, 60), 'BTCUSD')).toBe(12);
  });
  it('remembers the last real prices and marks them until a fresh one arrives', () => {
    const first = new QueryClient();
    seedQuotes(first, { quotes: Object.fromEntries(CRYPTO_MARKETS.map((m) => [m.id, q(7)])), fetchedAt: 1, error: null });
    saveQuotes(first);
    const next = new QueryClient();
    restoreQuotes(next);
    const restored = next.getQueryData<QuoteCache>(LIVE_QUOTES_KEY);
    expect(restored?.quotes['BTCUSD']).toMatchObject({ price: 7, saved: true });
    expect(restored?.ready).toBe(true);
    expect(mergeTick(restored, 'BTCUSD', q(8), Date.now()).quotes['BTCUSD']?.saved).toBeUndefined();
    expect(mergePoll(restored, { BTCUSD: q(9) }, 0, Date.now()).quotes['BTCUSD']?.saved).toBeUndefined();
  });
  it('ignores damaged and day-old remembered prices', () => {
    expect(parseSaved('not json', 1)).toBeNull();
    expect(parseSaved(JSON.stringify({ BTCUSD: { ...q(7), at: 0 } }), 25 * 60 * 60_000)).toBeNull();
    expect(parseSaved(JSON.stringify({ BTCUSD: { ...q(-7), at: 1 } }), 2)).toBeNull();
  });
});
