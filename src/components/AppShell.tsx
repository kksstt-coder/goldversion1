import type { ReactNode } from "react";
import { GoldVaultNavigation } from "@/components/GoldVaultNavigation";
import { GoldVaultLogo } from "@/components/GoldVaultLogo";
import { WalletPanel } from "@/components/WalletPanel";
import { useWallet } from "@/lib/wallet-context";

/** Page frame. Until the wallet is connected every page shows the connect screen and no navigation. */
export function AppShell({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  const { status, address } = useWallet();
  const connected = status === "connected" && Boolean(address);

  return (
    <div className={`flex min-h-dvh flex-col ${connected ? "gv-navigation-space" : ""}`}>
      <header className="border-b border-border">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
          <GoldVaultLogo />
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-line px-3 py-1.5 text-xs font-semibold text-foreground">
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            TRON Mainnet
          </span>
        </div>
      </header>

      {connected ? (
        <main className={`flex-1 px-5 ${compact ? "py-3" : "py-8"}`}>
          <div className="mx-auto w-full max-w-md">{children}</div>
        </main>
      ) : (
        <main className="flex flex-1 items-start justify-center px-5 py-10 sm:items-center sm:py-16">
          <div className="w-full max-w-md">
            <p className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.32em] text-primary">
              Premium Gold Trading
            </p>
            <WalletPanel />
          </div>
        </main>
      )}

      <footer className="border-t border-border px-5 py-5 text-center text-xs text-muted-foreground">
        © GoldVault Exchange · Connection only reads your wallet address. No funds are moved.
      </footer>

      {connected && <GoldVaultNavigation />}
    </div>
  );
}
