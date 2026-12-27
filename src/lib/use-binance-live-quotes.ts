import { useEffect, useState } from 'react';
import { BINANCE_REST_URL, BINANCE_STREAM_URL, parseBinanceStreamMessage } from './binance-live';
import { parseBinanceTickers, type LiveQuote } from './live-quotes';

/** Initial public prices plus Binance's streaming updates; no wallet data is sent. */
export function useBinanceLiveQuotes(enabled: boolean): Record<string, LiveQuote> {
  const [quotes, setQuotes] = useState<Record<string, LiveQuote>>({});
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let socket: WebSocket | null = null;
    let reconnect: number | undefined;
    const connect = () => {
      if (!active || typeof WebSocket === 'undefined') return;
      socket = new WebSocket(BINANCE_STREAM_URL);
      socket.onmessage = (event) => {
        const parsed = parseBinanceStreamMessage(event.data);
        if (active && parsed) setQuotes((current) => ({ ...current, [parsed.id]: parsed.quote }));
      };
      socket.onerror = () => socket?.close();
      socket.onclose = () => {
        if (active) reconnect = window.setTimeout(connect, 3000);
      };
    };
    const loadInitial = async () => {
      try {
        const response = await fetch(BINANCE_REST_URL);
        if (!response.ok) return;
        const initial = parseBinanceTickers(await response.json());
        if (active) setQuotes((current) => ({ ...initial, ...current }));
      } catch { /* The stream remains the source of live updates. */ }
    };
    void loadInitial();
    connect();
    return () => {
      active = false;
      if (reconnect !== undefined) window.clearTimeout(reconnect);
      if (socket) { socket.onclose = null; socket.close(); }
    };
  }, [enabled]);
  return quotes;
}
