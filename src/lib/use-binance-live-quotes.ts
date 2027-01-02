import { useEffect } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { BINANCE_STREAM_URL, parseBinanceStreamMessage } from './binance-live';
import { liveQuotesOptions } from './live-quotes-query';
import { LIVE_QUOTES_KEY, mergeTick, restoreQuotes, saveQuotes, type CachedQuote, type QuoteCache } from './quote-cache';

/** True only while the first full price list is being fetched. Shares the quote cache and request. */
export function useLiveQuotesLoading(enabled: boolean): boolean {
  const { data, isFetching } = useQuery({ ...liveQuotesOptions(), enabled, refetchInterval: false });
  return isFetching && !data?.ready;
}

/** App start: shows remembered prices, fetches fresh ones before any page asks, and remembers them on leaving. */
export function useQuoteWarmup(client: QueryClient): void {
  useEffect(() => {
    restoreQuotes(client);
    void client.prefetchQuery(liveQuotesOptions()).then(() => saveQuotes(client));
    const save = () => { if (document.visibilityState === 'hidden') saveQuotes(client); };
    document.addEventListener('visibilitychange', save);
    return () => document.removeEventListener('visibilitychange', save);
  }, [client]);
}

/**
 * Every screen uses the same quote cache; polling is the fallback when streaming is unavailable.
 * Lists wait for the full set of coins; `partial` hands over single coins as soon as they stream in.
 */
export function useBinanceLiveQuotes(enabled: boolean, { partial = false } = {}): Record<string, CachedQuote> {
  const client = useQueryClient();
  const { data } = useQuery({ ...liveQuotesOptions(), enabled });
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let socket: WebSocket | null = null;
    let reconnect: number | undefined;
    const connect = () => {
      if (!active) return;
      socket = new WebSocket(BINANCE_STREAM_URL);
      socket.onmessage = (event) => {
        const parsed = parseBinanceStreamMessage(event.data);
        if (!active || !parsed) return;
        // Before the full list arrives the query stays stale, so one coin never cancels that fetch.
        const ready = client.getQueryData<QuoteCache>(LIVE_QUOTES_KEY)?.ready;
        client.setQueryData<QuoteCache>(LIVE_QUOTES_KEY, (current) => mergeTick(current, parsed.id, parsed.quote, Date.now()),
          ready ? undefined : { updatedAt: 0 });
      };
      socket.onerror = () => socket?.close();
      socket.onclose = () => { if (active) reconnect = window.setTimeout(connect, 3000); };
    };
    connect();
    return () => {
      active = false;
      if (reconnect !== undefined) window.clearTimeout(reconnect);
      if (socket) { socket.onclose = null; socket.close(); }
    };
  }, [enabled, client]);
  return data && (partial || data.ready) ? data.quotes : {};
}
