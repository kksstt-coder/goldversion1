import { useCallback, useEffect, useRef, useState } from "react";
import type { ImTokenAdapter } from "@tronweb3/tronwallet-adapter-imtoken";
import { getImTokenStoreUrl, isTronMainnet, type NetworkInfo } from "./tron-network";

export type WalletStatus =
  | "detecting" // looking for imToken's injected TRON wallet
  | "not-found" // page is not open inside the imToken DApp browser
  | "ready" // imToken found, waiting for the user to connect
  | "connecting"
  | "connected";

// Remembers that the user chose to connect, so coming back to the site inside imToken
// restores the connection without asking again.
const SESSION_KEY = "goldvault.wallet.connected";

/** True when this browser connected before, so detection may restore the wallet. */
export function hasSavedWalletSession(): boolean {
  return window.localStorage.getItem(SESSION_KEY) === "1";
}

function readableError(err: unknown): string {
  const msg = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  if (/reject|denied|cancel/i.test(msg)) return "Connection request was declined in imToken.";
  if (/not ?found/i.test(msg)) return "imToken TRON wallet was not found. Open this site in the imToken DApp browser.";
  return msg || "Could not connect to imToken. Please try again.";
}

export function useImTokenWallet() {
  const adapterRef = useRef<ImTokenAdapter | null>(null);
  const [status, setStatus] = useState<WalletStatus>("detecting");
  const [address, setAddress] = useState<string | null>(null);
  const [network, setNetwork] = useState<NetworkInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const loadNetwork = useCallback(async (adapter: ImTokenAdapter) => {
    try {
      const n = await adapter.network();
      setNetwork({ networkType: n.networkType, chainId: n.chainId, fullNode: n.fullNode });
    } catch {
      setNetwork(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsMobile(/android|iphone|ipad|ipod/i.test(navigator.userAgent));

    void (async () => {
      // The SDK touches window, so it is loaded only in the browser.
      const { ImTokenAdapter, supportImToken } = await import("@tronweb3/tronwallet-adapter-imtoken");
      if (cancelled) return;
      const adapter = new ImTokenAdapter({
        // We show our own guidance instead of auto-opening token.im or deep-linking on click.
        openUrlWhenWalletNotFound: false,
        openAppWithDeeplink: false,
        checkTimeout: 3000,
      });
      adapterRef.current = adapter;

      const showConnected = (addr: string) => {
        setAddress(addr);
        setStatus("connected");
        void loadNetwork(adapter);
      };

      adapter.on("connect", (addr) => {
        if (window.localStorage.getItem(SESSION_KEY) === "1" && addr) showConnected(addr);
      });
      adapter.on("disconnect", () => {
        setAddress(null);
        setNetwork(null);
        setStatus(supportImToken() ? "ready" : "not-found");
      });

      // Wait for detection (the adapter polls for imToken's injected wallet).
      const inImTokenAgent = /imtoken/i.test(navigator.userAgent);
      const deadline = Date.now() + (inImTokenAgent ? 3500 : 450);
      while (!cancelled && !supportImToken() && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 150));
      }
      if (cancelled) return;
      if (!supportImToken()) {
        setStatus("not-found");
        return;
      }
      if (adapter.connected && adapter.address) {
        window.localStorage.setItem(SESSION_KEY, "1");
        showConnected(adapter.address);
        return;
      }
      // Inside imToken DApp browser, connect directly right away.
      setStatus("connecting");
      try {
        window.localStorage.setItem(SESSION_KEY, "1");
        await adapter.connect();
        if (cancelled) return;
        const addr = adapter.address;
        if (addr) {
          showConnected(addr);
        } else {
          window.localStorage.removeItem(SESSION_KEY);
          setStatus("ready");
        }
      } catch {
        if (cancelled) return;
        window.localStorage.removeItem(SESSION_KEY);
        setStatus(supportImToken() ? "ready" : "not-found");
      }
    })();

    return () => {
      cancelled = true;
      adapterRef.current?.removeAllListeners();
    };
  }, [loadNetwork]);

  const connect = useCallback(async () => {
    const adapter = adapterRef.current;
    if (!adapter) return;
    setError(null);
    setStatus("connecting");
    try {
      window.localStorage.setItem(SESSION_KEY, "1");
      await adapter.connect();
      const addr = adapter.address;
      if (!addr) throw new Error("imToken did not return a TRON address.");
      setAddress(addr);
      setStatus("connected");
      await loadNetwork(adapter);
    } catch (err) {
      window.localStorage.removeItem(SESSION_KEY);
      setError(readableError(err));
      setStatus(String(adapter.readyState) === "Found" ? "ready" : "not-found");
    }
  }, [loadNetwork]);

  /** Asks the owner to sign a message; signing is free and moves nothing on the blockchain. */
  const signMessage = useCallback(
    async (
      message: string,
    ): Promise<
      | { ok: true; signature: string }
      | { ok: false; message: string; canContinueUnsigned: boolean }
    > => {
      const adapter = adapterRef.current;
      if (!adapter) return { ok: false, message: "Please connect your wallet.", canContinueUnsigned: false };
      try {
        return { ok: true, signature: await adapter.signMessage(message) };
      } catch (err) {
        const reason = err instanceof Error ? err.message : "";
        console.error("[Wallet] Signing failed:", reason);
        const declined = /reject|denied|cancel|declin|取消|拒绝/i.test(reason);
        // Some imToken versions on Android have no message signing at all.
        return {
          ok: false,
          message: declined
            ? "Signature was declined in imToken."
            : "imToken could not sign this request. Continue without a signature?",
          canContinueUnsigned: !declined,
        };
      }
    },
    [],
  );

  const openInImToken = useCallback(async () => {
    const url = getImTokenStoreUrl(navigator.userAgent, navigator.maxTouchPoints);
    if (/android|iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) {
      window.location.href = url;
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }, []);

  return {
    status,
    address,
    network,
    isMainnet: isTronMainnet(network),
    error,
    isMobile,
    connect,
    openInImToken,
    signMessage,
  };
}
