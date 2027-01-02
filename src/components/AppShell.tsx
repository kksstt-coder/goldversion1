import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { GoldVaultNavigation } from "@/components/GoldVaultNavigation";
import { GoldVaultLogo } from "@/components/GoldVaultLogo";
import { WalletPanel } from "@/components/WalletPanel";
import { useWallet } from "@/lib/wallet-context";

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
        <div className="wallet-connect-content">
          <WalletPanel />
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
