import { ArrowRight, Check, Loader2, LockKeyhole, Smartphone, Wallet } from "lucide-react";
import { useWallet } from "@/lib/wallet-context";
import { AppImage } from "@/components/AppImage";
import walletArt from "@/assets/gold-tron-wallet.webp.asset.json";

export function WalletPanel() {
  const { status, error, isMobile, connect, openInImToken } = useWallet();
  return (
    <section className="wallet-connect-panel" aria-labelledby="wallet-heading">
      <AppImage src={walletArt.url} alt="" width={1536} height={1024} className="wallet-connect-art" />
      <h1 id="wallet-heading" className="wallet-connect-heading">
        Connect <span>Wallet</span>
      </h1>
      <p className="wallet-connect-description">
        Connect your TRON wallet to access<br />GoldVault Exchange.
      </p>
      <div className="wallet-provider-row">
        <span className="wallet-provider-icon" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none"><path d="M11 15c-6-1-7 9 0 12 10 6 23-1 22-18-6-2-15 1-16 7-1 6 6 8 9 3" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /><path d="M11 15c4-5 9 0 5 4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
        </span>
        <div className="wallet-provider-copy">
          <p>imToken Wallet</p>
          <p>TRON Network <span>• Recommended</span></p>
        </div>
        <span className="wallet-provider-state" role="status">
          {status === "detecting" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : status === "not-found" ? <Smartphone className="size-4" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
          {status === "detecting" ? "Checking" : status === "not-found" ? "Not detected" : "Connect"}
        </span>
      </div>
      {status === "not-found" ? (
        <>
          <p className="wallet-connect-guidance">Please open this website inside the <strong>imToken app’s DApp browser</strong> to connect your TRON wallet.</p>
          {isMobile && <button type="button" className="wallet-connect-button" onClick={() => void openInImToken()}><Wallet aria-hidden="true" />Open in imToken<ArrowRight aria-hidden="true" /></button>}
        </>
      ) : (
        <button type="button" className="wallet-connect-button" onClick={() => void connect()} disabled={status !== "ready"}>
          {status === "connecting" ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Wallet aria-hidden="true" />}
          {status === "connecting" ? "Waiting for imToken…" : status === "detecting" ? "Checking wallet…" : "Connect imToken Wallet"}
          <ArrowRight aria-hidden="true" />
        </button>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="wallet-connect-security">
        <LockKeyhole className="size-4 shrink-0" aria-hidden="true" />
        Secure Connection via imToken DApp Browser
      </div>
    </section>
  );
}
