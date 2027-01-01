import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BINANCE_STREAM_URL, parseBinanceStreamMessage } from './binance-live';
import { liveQuotesOptions } from './live-quotes-query';
import type { LiveQuote, QuoteSnapshot } from './live-quotes';

/** True only while the first price snapshot is being fetched. Shares the quote cache and request. */
export function useLiveQuotesLoading(enabled: boolean): boolean {
  return useQuery({ ...liveQuotesOptions(), enabled, refetchInterval: false }).isLoading;
}

/** Every screen uses the same quote cache; polling is the fallback when streaming is unavailable. */
export function useBinanceLiveQuotes(enabled: boolean): Record<string, LiveQuote> {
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
        // One streamed coin must not pass for the whole list while the first snapshot is on its way.
        const state = client.getQueryState(['live-quotes']);
        if (!state?.data && state?.fetchStatus === 'fetching') return;
        client.setQueryData<QuoteSnapshot>(['live-quotes'], (current) => ({
          quotes: { ...current?.quotes, [parsed.id]: parsed.quote }, fetchedAt: Date.now(), error: null,
        }));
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
  return data?.quotes ?? {};
}
