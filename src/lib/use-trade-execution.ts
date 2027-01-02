import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { startTradeOrder, settleTradeOrder } from "./trade.functions";
import { useWallet } from "./wallet-context";
import type { TradeStartOutcome } from "./trade-lifecycle";

export type TradeInput = { amount: number; durationSeconds: number; market: string };

/**
 * Opens a trade against the account's real balance and settles it when its
 * countdown ends, so the stake leaves the balance at the start and comes back
 * with its profit at the end.
 */
export function useTradeExecution() {
  const { address } = useWallet();
  const queryClient = useQueryClient();
  const start = useServerFn(startTradeOrder);
  const settle = useServerFn(settleTradeOrder);

  const startTrade = useCallback(
    async (input: TradeInput): Promise<TradeStartOutcome> => {
      if (!address) return { ok: false, message: "Connect your wallet first." };
      try {
        return await start({ data: { walletAddress: address, ...input } });
      } catch {
        return { ok: false, message: "Could not open your trade. Please try again." };
      }
    },
    [address, start],
  );

  const settleTrade = useCallback(
    async (orderId: string) => {
      try {
        await settle({ data: { orderId } });
      } catch {
        // The order stays pending on the server and is settled on the next Trade visit.
      }
      void queryClient.invalidateQueries({ queryKey: ["wallet-balance", address] });
    },
    [settle, queryClient, address],
  );

  return { startTrade, settleTrade };
}
