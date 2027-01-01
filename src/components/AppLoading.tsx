import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import logo from "@/assets/goldvault-logo.webp.asset.json";
import { waitForInitialAssets } from "@/lib/app-ready";
import { hasSavedWalletSession } from "@/lib/use-imtoken-wallet";
import { useWallet } from "@/lib/wallet-context";

/** First-visit screen; leaves as soon as the page, its fonts and first images are really ready. */
export function BootScreen() {
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");
  const { status } = useWallet();
  const routeReady = useRouterState({ select: (state) => state.status === "idle" });

  useEffect(() => {
    if (phase !== "loading" || !routeReady) return;
    // A returning user's wallet is still being restored: avoid flashing the connect screen.
    if (status === "detecting" && hasSavedWalletSession()) return;
    let active = true;
    void waitForInitialAssets(document).then(() => {
      if (active) setPhase("leaving");
    });
    return () => {
      active = false;
    };
  }, [phase, routeReady, status]);

  if (phase === "done") return null;
  return (
    <div
      role="status"
      data-testid="boot-screen"
      data-leaving={phase === "leaving" || undefined}
      className="gv-boot"
      onAnimationEnd={(event) => {
        if (phase === "leaving" && event.target === event.currentTarget) setPhase("done");
      }}
    >
      <img src={logo.url} alt="" width={553} height={132} fetchPriority="high" className="gv-boot-logo" />
      <span className="gv-boot-track" aria-hidden="true"><span /></span>
      <span className="sr-only">Loading GoldVault Exchange</span>
    </div>
  );
}

/** Thin bar while another page's files load; the current page stays on screen meanwhile. */
export function RouteProgress() {
  const changingPage = useRouterState({
    select: (state) =>
      state.isLoading &&
      state.resolvedLocation !== undefined &&
      state.resolvedLocation.pathname !== state.location.pathname,
  });
  if (!changingPage) return null;
  return (
    <div role="progressbar" aria-label="Loading page" className="gv-route-progress">
      <span />
    </div>
  );
}
