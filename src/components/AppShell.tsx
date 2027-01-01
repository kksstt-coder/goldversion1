import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { GoldVaultNavigation } from "@/components/GoldVaultNavigation";
import { GoldVaultLogo } from "@/components/GoldVaultLogo";
import { WalletPanel } from "@/components/WalletPanel";
import { useWallet } from "@/lib/wallet-context";
import { AppImage } from "@/components/AppImage";
import connectBackground from "@/assets/wallet-connect-background.webp.asset.json";
import connectLogo from "@/assets/goldvault-connect-logo.webp.asset.json";

/** Shared brand header used by standard pages and the imported Market screen. */
export function AppHeader() {
  return (
    <header className="border-b border-border bg-background/90">
      <div className="mx-auto grid w-full max-w-[430px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-[15px] py-3">
        <GoldVaultLogo />
        <Link
          to="/notifications"
          aria-label="Notifications"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-gold-line text-foreground transition-colors hover:bg-accent"
        >
          <Bell className="size-5" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}

/** Page frame. Until the wallet is connected every page shows the connect screen and no navigation. */
export function AppShell({
  children,
  compact = false,
  bare = false,
}: {
  children: ReactNode;
  compact?: boolean;
  /** Full-screen page that brings its own frame: no header, footer or navigation. */
  bare?: boolean;
}) {
  const { status, address } = useWallet();
  const connected = status === "connected" && Boolean(address);

  if (!connected) {
    return (
      <main className="wallet-connect-page">
        <AppImage
          className="wallet-connect-background"
          src={connectBackground.url}
          alt=""
          width={768}
          height={1365}
          fetchPriority="high"
        />
        <div className="wallet-connect-content">
          <header className="wallet-connect-brand">
            <AppImage
              src={connectLogo.url}
              alt="GoldVault Exchange"
              width={1920}
              height={640}
              className="wallet-connect-logo"
            />
            <p className="wallet-connect-tagline">
              <span />
              Premium Gold Trading
              <span />
            </p>
          </header>
          <WalletPanel />
          <footer className="wallet-connect-footer">
            <p>GoldVault Exchange · TRON Mainnet</p>
            <p>Connection only reads your wallet address. No funds are moved.</p>
          </footer>
        </div>
      </main>
    );
  }

  if (bare) return <>{children}</>;

  return (
    <div className={`flex min-h-dvh flex-col ${connected ? "gv-navigation-space" : ""}`}>
      <AppHeader />

      <main className={`gv-page-enter flex-1 px-[15px] ${compact ? "py-3" : "py-6"}`}>
        <div className="mx-auto w-full max-w-[430px]">{children}</div>
      </main>

      <footer className="border-t border-border px-5 py-5 text-center text-xs text-muted-foreground">
        © GoldVault Exchange · Connection only reads your wallet address. No funds are moved.
      </footer>

      {connected && <GoldVaultNavigation />}
    </div>
  );
}
