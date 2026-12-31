import { CRYPTO_MARKETS } from "./crypto-markets";
export type MarketCategory = 'crypto';
export interface TradeMarket { id: string; label: string; name: string; tv: string; source: 'BINANCE'; category: MarketCategory }
export const TRADE_MARKETS: readonly TradeMarket[] = CRYPTO_MARKETS.map((market) => ({
  id: market.id, label: market.coin === 'XAUT' ? 'Tether Gold/USD' : `${market.coin}/USD`,
  name: `${market.name} vs US Dollar`, tv: `BINANCE:${market.binance}`, source: 'BINANCE', category: 'crypto',
}));
/** Symbol search: case-insensitive matching on label, name, id or source. */
export function filterMarkets(query: string): TradeMarket[] {
  const q = query.trim().toLowerCase().replace(/[\s/]/g, '');
  return TRADE_MARKETS.filter((market) => !q || [market.label, market.name, market.id, market.source]
    .some((text) => text.toLowerCase().replace(/[\s/]/g, '').includes(q)));
}
export type ChartStyle = 'candlestick' | 'line';
export const INTERVALS = { '1m': '1', '5m': '5', '15m': '15', '1h': '60', '4h': '240', '1D': 'D' } as const;
export function chartConfig(symbol: string, interval: keyof typeof INTERVALS, style: ChartStyle) {
  return { autosize: true, symbol, interval: INTERVALS[interval], timezone: 'Etc/UTC', theme: 'dark', style: style === 'line' ? '2' : '1', locale: 'en', hide_top_toolbar: true, hide_side_toolbar: true, allow_symbol_change: false, save_image: false, calendar: false, hide_volume: true, studies: [], support_host: 'https://www.tradingview.com' };
}
export function quoteConfig(symbol: string) {
  return { symbol, width: '100%', isTransparent: true, colorTheme: 'dark', locale: 'en' };
}
