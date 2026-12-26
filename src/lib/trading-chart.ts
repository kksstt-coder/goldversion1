export type MarketCategory = 'crypto' | 'metals' | 'forex' | 'indices';
export interface TradeMarket { id: string; label: string; name: string; tv: string; source: 'BINANCE' | 'OANDA'; category: MarketCategory }
/** Tether Gold and crypto come from Binance (two-decimal ticks); metals, forex and indices from OANDA. */
export const TRADE_MARKETS: readonly TradeMarket[] = [
  { id: 'XAUTUSD', label: 'Tether Gold/USD', name: 'Tether Gold vs US Dollar', tv: 'BINANCE:XAUTUSDT', source: 'BINANCE', category: 'crypto' },
  { id: 'XAUUSD', label: 'XAU/USD', name: 'Gold vs US Dollar', tv: 'OANDA:XAUUSD', source: 'OANDA', category: 'metals' },
  { id: 'XAGUSD', label: 'XAG/USD', name: 'Silver vs US Dollar', tv: 'OANDA:XAGUSD', source: 'OANDA', category: 'metals' },
  { id: 'BTCUSD', label: 'BTC/USD', name: 'Bitcoin vs US Dollar', tv: 'BINANCE:BTCUSDT', source: 'BINANCE', category: 'crypto' },
  { id: 'ETHUSD', label: 'ETH/USD', name: 'Ethereum vs US Dollar', tv: 'BINANCE:ETHUSDT', source: 'BINANCE', category: 'crypto' },
  { id: 'EURUSD', label: 'EUR/USD', name: 'Euro vs US Dollar', tv: 'OANDA:EURUSD', source: 'OANDA', category: 'forex' },
  { id: 'GBPUSD', label: 'GBP/USD', name: 'Pound vs US Dollar', tv: 'OANDA:GBPUSD', source: 'OANDA', category: 'forex' },
  { id: 'USDJPY', label: 'USD/JPY', name: 'US Dollar vs Japanese Yen', tv: 'OANDA:USDJPY', source: 'OANDA', category: 'forex' },
  { id: 'USDCAD', label: 'USD/CAD', name: 'US Dollar vs Canadian Dollar', tv: 'OANDA:USDCAD', source: 'OANDA', category: 'forex' },
  { id: 'US30', label: 'US30', name: 'Dow Jones 30', tv: 'OANDA:US30USD', source: 'OANDA', category: 'indices' },
  { id: 'GER40', label: 'GER40', name: 'Germany 40', tv: 'OANDA:DE40EUR', source: 'OANDA', category: 'indices' },
];
export const MARKET_TABS = [
  { id: 'all', label: 'All' }, { id: 'crypto', label: 'Crypto' }, { id: 'metals', label: 'Metals' },
  { id: 'forex', label: 'Forex' }, { id: 'indices', label: 'Indices' },
] as const;
export type MarketTab = (typeof MARKET_TABS)[number]['id'];
/** Symbol search: category tab plus a case-insensitive match on label, name, id or source. */
export function filterMarkets(tab: MarketTab, query: string): TradeMarket[] {
  const q = query.trim().toLowerCase().replace(/[\s/]/g, '');
  return TRADE_MARKETS.filter((m) => (tab === 'all' || m.category === tab)
    && (!q || [m.label, m.name, m.id, m.source].some((text) => text.toLowerCase().replace(/[\s/]/g, '').includes(q))));
}
export type ChartStyle = 'candlestick' | 'line';
export const INTERVALS = { '1m': '1', '5m': '5', '15m': '15', '1h': '60', '4h': '240', '1D': 'D' } as const;
export function chartConfig(symbol: string, interval: keyof typeof INTERVALS, style: ChartStyle) {
  return { autosize: true, symbol, interval: INTERVALS[interval], timezone: 'Etc/UTC', theme: 'dark', style: style === 'line' ? '2' : '1', locale: 'en', hide_top_toolbar: true, hide_side_toolbar: true, allow_symbol_change: false, save_image: false, calendar: false, hide_volume: true, studies: ['Volume@tv-basicstudies'], support_host: 'https://www.tradingview.com' };
}
export function quoteConfig(symbol: string) {
  return { symbol, width: '100%', isTransparent: true, colorTheme: 'dark', locale: 'en' };
}
