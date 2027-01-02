import { Loader2 } from "lucide-react";
import { useWallet } from "@/lib/wallet-context";

type Candle = { x: number; wickTop: number; wickBottom: number; bodyTop: number; bodyHeight: number; up: boolean };

const CANDLES: readonly Candle[] = [
  { x: 46, wickTop: 42, wickBottom: 122, bodyTop: 61, bodyHeight: 40, up: true },
  { x: 70, wickTop: 70, wickBottom: 150, bodyTop: 88, bodyHeight: 46, up: false },
  { x: 94, wickTop: 88, wickBottom: 196, bodyTop: 100, bodyHeight: 74, up: true },
  { x: 118, wickTop: 62, wickBottom: 144, bodyTop: 78, bodyHeight: 48, up: false },
  { x: 142, wickTop: 118, wickBottom: 176, bodyTop: 126, bodyHeight: 38, up: true },
  { x: 166, wickTop: 55, wickBottom: 128, bodyTop: 66, bodyHeight: 48, up: true },
  { x: 190, wickTop: 44, wickBottom: 124, bodyTop: 48, bodyHeight: 68, up: false },
  { x: 214, wickTop: 78, wickBottom: 152, bodyTop: 88, bodyHeight: 48, up: true },
  { x: 238, wickTop: 34, wickBottom: 102, bodyTop: 48, bodyHeight: 38, up: true },
  { x: 262, wickTop: 52, wickBottom: 132, bodyTop: 68, bodyHeight: 48, up: false },
  { x: 286, wickTop: 96, wickBottom: 178, bodyTop: 116, bodyHeight: 40, up: false },
  { x: 310, wickTop: 70, wickBottom: 144, bodyTop: 78, bodyHeight: 58, up: true },
];

const GRID_Y = [28, 66, 104, 142, 180] as const;

export function WalletPanel() {
  const { status, error, connect, openInImToken } = useWallet();

  const handleAction = () => {
    if (status === "ready") {
      void connect();
      return;
    }
    if (status === "not-found") {
      void openInImToken();
    }
  };

  return (
    <section className="wallet-connect-panel" aria-labelledby="wallet-heading">
      <div className="wallet-connect-card" aria-hidden="true">
        <svg className="wallet-connect-chart" viewBox="0 0 356 208" fill="none">
          {GRID_Y.map((y) => (
            <line key={y} x1="40" y1={y} x2="316" y2={y} className="wallet-connect-grid" />
          ))}
          {CANDLES.map((c) => (
            <g key={c.x} className={c.up ? "wallet-candle-up" : "wallet-candle-down"}>
              <line x1={c.x} y1={c.wickTop} x2={c.x} y2={c.wickBottom} strokeWidth="2.2" strokeLinecap="round" />
              <rect x={c.x - 5.5} y={c.bodyTop} width="11" height={c.bodyHeight} rx="3" />
            </g>
          ))}
        </svg>

        <div className="wallet-connect-btc-card">
          <div className="wallet-connect-btc-row">
            <span className="wallet-connect-btc-badge">
              <svg viewBox="0 0 32 32" fill="none">
                <path
                  d="M21.4 14.3c.4-2.1-1.3-3.2-3.5-3.9l.7-2.8-1.7-.4-.7 2.7c-.4-.1-.9-.2-1.4-.3l.7-2.7-1.7-.4-.7 2.8c-.4-.1-.7-.2-1.1-.3l-2.3-.6-.5 1.8s1.3.3 1.2.3c.7.2.8.6.8 1l-.8 3.2c0 .1.1.1.2.1h-.2l-1.1 4.5c-.1.2-.3.5-.8.4 0 0-1.2-.3-1.2-.3l-.8 1.9 2.2.6c.4.1.8.2 1.2.3l-.7 2.9 1.7.4.7-2.8c.5.1.9.2 1.4.3l-.7 2.8 1.7.4.7-2.9c2.9.6 5.1.3 6-2.3.7-2.1 0-3.3-1.6-4.1 1.1-.3 2-1 2.2-2.5Zm-3.9 5.4c-.5 2.1-4.1 1-5.2.7l.9-3.7c1.2.3 4.8.9 4.3 3Zm.5-5.5c-.5 1.9-3.4.9-4.4.7l.8-3.4c1 .2 4.1.7 3.6 2.7Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <div className="wallet-connect-btc-meta">
              <span className="wallet-connect-btc-symbol">BTC</span>
              <span className="wallet-connect-btc-bar" />
            </div>
          </div>
          <span className="wallet-connect-btc-pill" />
        </div>
      </div>

      <button
        type="button"
        className="wallet-connect-button"
        onClick={handleAction}
        disabled={status === "connecting" || status === "detecting"}
      >
        {status === "connecting" && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        {status === "connecting" ? "Connecting…" : "Connect Wallet"}
      </button>

      <h1 id="wallet-heading" className="wallet-connect-heading">
        Please Connect wallet
      </h1>

      <p className="wallet-connect-description">
        This website can only be able to access in the decentralized wallet browser within TRON Mainnet
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
