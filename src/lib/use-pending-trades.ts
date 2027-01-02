import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPendingTrades, settleTradeOrder } from "./trade.functions";
import { isTradeDue } from "./trade-lifecycle";
import { useWallet } from "./wallet-context";

const SWEEP_MS = 10_000;

/**
 * A trade left open by a closed app is settled as soon as its own countdown has
 * passed, so the stake and its profit return to the balance without a reload.
 */
export function usePendingTradeSettlement() {
  const { address } = useWallet();
  const queryClient = useQueryClient();
  const readPending = useServerFn(getPendingTrades);
  const settle = useServerFn(settleTradeOrder);

  useEffect(() => {
    if (!address) return;
    let cancelled = false;

    const sweep = async () => {
      const pending = await readPending({ data: { walletAddress: address } }).catch(() => []);
      const due = pending.filter((trade) => isTradeDue(trade));
      if (due.length === 0) return;
      for (const trade of due) {
        await settle({ data: { orderId: trade.orderId } }).catch(() => null);
      }
      if (!cancelled) {
        void queryClient.invalidateQueries({ queryKey: ["wallet-balance", address] });
      }
    };

    void sweep();
    const id = window.setInterval(sweep, SWEEP_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [address, queryClient, readPending, settle]);
}
