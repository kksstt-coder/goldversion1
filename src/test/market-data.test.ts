import { describe, expect, it } from 'vitest';
import { CATEGORIES, INSTRUMENTS, formatChange, selectInstruments, homeMarkets, priceLine } from '@/lib/market-data';
import type { LiveQuote } from '@/lib/live-quotes';
const quotes: Record<string, LiveQuote> = Object.fromEntries(INSTRUMENTS.map((m, i) => [m.symbol, { price: i + 1, change: i - 7, changeAmount: 1, volume: i * 100 }]));
describe('selected Binance markets', () => {
  it('has fifteen crypto coins and no Forex category or pairs', () => {
    expect(INSTRUMENTS.map((m) => m.coin)).toEqual(['XAUT','BTC','ETH','BNB','SOL','XRP','TRX','DOGE','ADA','AVAX','LINK','DOT','LTC','SUI','NEAR']);
    expect(INSTRUMENTS.every((m) => m.category === 'crypto')).toBe(true);
    expect(CATEGORIES).toEqual(['all','crypto']);
  });
  it('searches symbols and names', () => {
    expect(selectInstruments(INSTRUMENTS, { category: 'all', query: 'btc/usd' }).map((m) => m.coin)).toEqual(['BTC']);
    expect(selectInstruments(INSTRUMENTS, { category: 'crypto', query: 'Solana' }).map((m) => m.coin)).toEqual(['SOL']);
    expect(selectInstruments(INSTRUMENTS, { category: 'all', query: 'eur' })).toEqual([]);
  });
  it('shows five popular coins ranked by Binance quote volume', () => {
    expect(homeMarkets(quotes, 'Popular').map((m) => m.coin)).toEqual(['NEAR','SUI','LTC','DOT','LINK']);
  });
  it('shows five gainers in descending daily change', () => {
    expect(homeMarkets(quotes, 'Gainers').map((m) => m.change)).toEqual([7,6,5,4,3]);
  });
  it('shows five losers in ascending daily change', () => {
    expect(homeMarkets(quotes, 'Losers').map((m) => m.change)).toEqual([-7,-6,-5,-4,-3]);
  });
  it('sorts new listings by actual first Binance candle date, not catalog order', () => {
    expect(homeMarkets(quotes, 'New Listing', { BTCUSD: 100, SUIUSD: 300, XAUTUSD: 200 }).map((m) => m.coin)).toEqual(['SUI','XAUT','BTC']);
    expect(homeMarkets(quotes, 'New Listing', {})).toEqual([]);
  });
  it('never invents gains or losses for unavailable quotes', () => {
    expect(homeMarkets({}, 'Gainers')).toEqual([]);
    expect(homeMarkets({}, 'Losers')).toEqual([]);
    expect(homeMarkets({}, 'Popular').every((m) => m.price === '—')).toBe(true);
    expect(formatChange(NaN)).toBe('—');
  });
  it('plots only supplied real-price points', () => {
    expect(priceLine([])).toBe('');
    expect(priceLine([100])).toBe('');
    expect(priceLine([100,200])).toBe('M0.0 54.0 L124.0 6.0');
    expect(priceLine([200,100])).toBe('M0.0 6.0 L124.0 54.0');
  });
  it('shows signed two-decimal changes', () => {
    expect(formatChange(0.12)).toBe('+0.12%');
    expect(formatChange(-0.21)).toBe('-0.21%');
  });
});
