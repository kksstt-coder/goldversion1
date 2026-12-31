/** The user-selected, fixed Binance USDT universe shared by Home, Market and Trade. */
export const CRYPTO_MARKETS = [
  { coin: 'XAUT', name: 'Tether Gold' },
  { coin: 'BTC', name: 'Bitcoin' },
  { coin: 'ETH', name: 'Ethereum' },
  { coin: 'BNB', name: 'BNB' },
  { coin: 'SOL', name: 'Solana' },
  { coin: 'XRP', name: 'XRP' },
  { coin: 'TRX', name: 'TRON' },
  { coin: 'DOGE', name: 'Dogecoin' },
  { coin: 'ADA', name: 'Cardano' },
  { coin: 'AVAX', name: 'Avalanche' },
  { coin: 'LINK', name: 'Chainlink' },
  { coin: 'DOT', name: 'Polkadot' },
  { coin: 'LTC', name: 'Litecoin' },
  { coin: 'SUI', name: 'Sui' },
  { coin: 'NEAR', name: 'NEAR Protocol' },
].map((market) => ({ ...market, id: `${market.coin}USD`, binance: `${market.coin}USDT` }));
export const BINANCE_IDS: Record<string, string> = Object.fromEntries(CRYPTO_MARKETS.map((m) => [m.binance, m.id]));
export const BINANCE_REST_URL = `https://data-api.binance.vision/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(CRYPTO_MARKETS.map((m) => m.binance)))}`;
export const HOME_TABS = ['Popular', 'Gainers', 'Losers', 'New Listing'] as const;
export type HomeTab = (typeof HOME_TABS)[number];
export function parseHomeTab(value?: string): HomeTab { return HOME_TABS.find((tab) => tab === value) ?? 'Popular'; }
