export const TRADE_MARKETS = [
  { id: 'XAUTUSD', label: 'Tether Gold/USD', name: 'Tether Gold vs US Dollar', tv: 'BITFINEX:XAUTUSD' },
  { id: 'XAUUSD', label: 'XAU/USD', name: 'Gold vs US Dollar', tv: 'OANDA:XAUUSD' },
  { id: 'XAGUSD', label: 'XAG/USD', name: 'Silver vs US Dollar', tv: 'OANDA:XAGUSD' },
  { id: 'BTCUSD', label: 'BTC/USD', name: 'Bitcoin vs US Dollar', tv: 'BITFINEX:BTCUSD' },
  { id: 'ETHUSD', label: 'ETH/USD', name: 'Ethereum vs US Dollar', tv: 'BITFINEX:ETHUSD' },
  { id: 'EURUSD', label: 'EUR/USD', name: 'Euro vs US Dollar', tv: 'OANDA:EURUSD' },
  { id: 'GBPUSD', label: 'GBP/USD', name: 'Pound vs US Dollar', tv: 'OANDA:GBPUSD' },
  { id: 'USDJPY', label: 'USD/JPY', name: 'US Dollar vs Japanese Yen', tv: 'OANDA:USDJPY' },
  { id: 'USDCAD', label: 'USD/CAD', name: 'US Dollar vs Canadian Dollar', tv: 'OANDA:USDCAD' },
  { id: 'US30', label: 'US30', name: 'Dow Jones 30', tv: 'OANDA:US30USD' },
  { id: 'GER40', label: 'GER40', name: 'Germany 40', tv: 'OANDA:DE40EUR' },
] as const;
export type ChartStyle = 'candlestick' | 'line';
export const INTERVALS = { '1m': '1', '5m': '5', '15m': '15', '1h': '60', '4h': '240', '1D': 'D' } as const;
export function chartConfig(symbol: string, interval: keyof typeof INTERVALS, style: ChartStyle) {
  return { autosize: true, symbol, interval: INTERVALS[interval], timezone: 'Etc/UTC', theme: 'dark', style: style === 'line' ? '2' : '1', locale: 'en', hide_top_toolbar: true, hide_side_toolbar: true, allow_symbol_change: false, save_image: false, calendar: false, hide_volume: false, studies: ['Volume@tv-basicstudies'], support_host: 'https://www.tradingview.com' };
}
