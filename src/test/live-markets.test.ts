import { describe, expect, it } from 'vitest';
import { parseBinanceTickers, parseTickers, quotePrice } from '@/lib/live-quotes';
import { chartConfig, filterMarkets, INTERVALS, TRADE_MARKETS } from '@/lib/trading-chart';
import { INSTRUMENTS, selectInstruments } from '@/lib/market-data';
describe('live market rules', () => {
  it('defaults to Tether Gold/USD rather than spot gold', () => {
    expect(TRADE_MARKETS[0]?.label).toBe('Tether Gold/USD');
    expect(TRADE_MARKETS[0]?.tv).toBe('BINANCE:XAUTUSDT');
  });
  it('takes Tether Gold and crypto from Binance and the other markets from OANDA', () => {
    expect(TRADE_MARKETS.filter((m) => m.source === 'BINANCE').map((m) => m.tv)).toEqual(['BINANCE:XAUTUSDT','BINANCE:BTCUSDT','BINANCE:ETHUSDT']);
    expect(TRADE_MARKETS.filter((m) => m.source === 'OANDA')).toHaveLength(8);
    expect(TRADE_MARKETS).toHaveLength(11);
  });
  it('filters the symbol search by category tab and typed text', () => {
    expect(filterMarkets('all','')).toHaveLength(11);
    expect(filterMarkets('forex','').map((m) => m.id)).toEqual(['EURUSD','GBPUSD','USDJPY','USDCAD']);
    expect(filterMarkets('metals','').map((m) => m.id)).toEqual(['XAUUSD','XAGUSD']);
    expect(filterMarkets('indices','').map((m) => m.id)).toEqual(['US30','GER40']);
    expect(filterMarkets('all','gold').map((m) => m.id)).toEqual(['XAUTUSD','XAUUSD']);
    expect(filterMarkets('all','btc/usd').map((m) => m.id)).toEqual(['BTCUSD']);
    expect(filterMarkets('crypto','eur')).toEqual([]);
  });
  it('reads Binance prices as numbers and rejects malformed rows', () => {
    expect(parseBinanceTickers([{ symbol:'XAUTUSDT', lastPrice:'3624.59', priceChange:'3.70', priceChangePercent:'0.102' },{ symbol:'BTCUSDT', lastPrice:'0', priceChange:'1', priceChangePercent:'1' },{ symbol:'DOGEUSDT', lastPrice:'1', priceChange:'1', priceChangePercent:'1' }]))
      .toEqual({ XAUTUSD: { price:3624.59, change:0.102, changeAmount:3.7 } });
  });
  it('maps every user timeframe to the widget interval', () => {
    expect(Object.entries(INTERVALS).map(([key]) => chartConfig('BTCUSD', key as keyof typeof INTERVALS, 'candlestick').interval)).toEqual(['1','5','15','60','240','D']);
  });
  it('switches candlestick and line styles', () => {
    expect(chartConfig('BTCUSD','1m','candlestick').style).toBe('1');
    expect(chartConfig('BTCUSD','1m','line').style).toBe('2');
  });
  it('requests one volume pane for every market and both styles', () => {
    for (const market of TRADE_MARKETS) for (const style of ['line','candlestick'] as const) {
      expect(chartConfig(market.tv,'1D',style).studies).toEqual(['Volume@tv-basicstudies']);
      expect(chartConfig(market.tv,'1D',style).hide_volume).toBe(true);
    }
  });
  it('uses provider prices and converts 24h fractional changes to percentages', () => {
    expect(parseTickers([['tBTCUSD',1,2,3,4,-10,-0.02,49000]])).toEqual({ BTCUSD: { price:49000, change:-2, changeAmount:-10 } });
  });
  it('rejects invalid, missing and unsupported quotes rather than making up figures', () => {
    expect(parseTickers([['tBTCUSD',1,2,3,4,1,0.01,-5],['tEURUSD',1,2,3,4,1,0.01,5]])).toEqual({});
    expect(quotePrice('EURUSD')).toBe('—');
  });
  it('sorts unavailable prices last in both directions', () => {
    const items = INSTRUMENTS.slice(0,3).map((item,i) => ({...item,change:i === 0 ? NaN : i}));
    expect(selectInstruments(items,{category:'all',query:'',sort:'asc'}).at(-1)?.symbol).toBe('EURUSD');
    expect(selectInstruments(items,{category:'all',query:'',sort:'desc'}).at(-1)?.symbol).toBe('EURUSD');
  });
});
