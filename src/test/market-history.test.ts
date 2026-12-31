import { describe, expect, it } from 'vitest';
import { parseCandlePrices, parseFirstCandleDate } from '@/lib/market-history';
describe('Binance candle data', () => {
  it('reads real closing prices and excludes malformed points', () => {
    expect(parseCandlePrices([[1,2,3,4,'123.45'],[1,2,3,4,'-5'],[1,2,3,4,'no'],null])).toEqual([123.45]);
  });
  it('reads the first trading date without making up missing dates', () => {
    expect(parseFirstCandleDate([[1502942400000,'1']])).toBe(1502942400000);
    expect(parseFirstCandleDate([])).toBeNull();
    expect(parseFirstCandleDate([['invalid']])).toBeNull();
  });
});
