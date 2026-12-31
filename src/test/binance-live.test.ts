import { describe, expect, it } from 'vitest';
import { BINANCE_STREAM_URL, parseBinanceStreamMessage } from '@/lib/binance-live';

describe('Binance live order prices', () => {
  it('streams all fifteen Trade markets', () => {
    expect(BINANCE_STREAM_URL).toContain('xautusdt@miniTicker');
    expect(BINANCE_STREAM_URL).toContain('btcusdt@miniTicker');
    expect(BINANCE_STREAM_URL).toContain('ethusdt@miniTicker');
    expect(BINANCE_STREAM_URL).toContain('trxusdt@miniTicker');
    expect(BINANCE_STREAM_URL).toContain('nearusdt@miniTicker');
    expect(BINANCE_STREAM_URL.split('@miniTicker')).toHaveLength(16);
  });
  it('maps a combined miniTicker message to the selected market', () => {
    const parsed = parseBinanceStreamMessage(JSON.stringify({ stream: 'xautusdt@miniTicker', data: { s: 'XAUTUSDT', c: '3626.31', o: '3600.00' } }));
    expect(parsed?.id).toBe('XAUTUSD');
    expect(parsed?.quote.price).toBe(3626.31);
    expect(parsed?.quote.changeAmount).toBeCloseTo(26.31, 10);
    expect(parsed?.quote.change).toBeCloseTo((26.31 / 3600) * 100, 10);
  });
  it('rejects malformed or unsupported stream messages', () => {
    expect(parseBinanceStreamMessage('not-json')).toBeNull();
    expect(parseBinanceStreamMessage({ data: { s: 'EURUSDT', c: '1', o: '1' } })).toBeNull();
    expect(parseBinanceStreamMessage({ data: { s: 'BTCUSDT', c: '0', o: '1' } })).toBeNull();
  });
});
