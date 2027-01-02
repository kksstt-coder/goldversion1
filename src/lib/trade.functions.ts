import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { FEE, ORDER_DURATIONS, profit, rateFor } from "./trade-order";
import { TRON_WALLET_ADDRESS_PATTERN } from "./wallet-account";
import type { PendingTrade, TradeSettlement, TradeStartOutcome } from "./trade-lifecycle";

const walletAddress = z.string().regex(TRON_WALLET_ADDRESS_PATTERN);
const allowedDurations = new Set<number>(ORDER_DURATIONS.map((option) => option.seconds));

const startInput = z.object({
  walletAddress,
  amount: z.number().int().positive(),
  durationSeconds: z.number().refine((value) => allowedDurations.has(value), "Unknown trade duration"),
  market: z.string().min(1).max(40),
});

/**
 * The stake is taken from the account's real balance before the countdown starts,
 * and the profit is worked out here from the same rate table the window shows.
 */
export const startTradeOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => startInput.parse(input))
  .handler(async ({ data }): Promise<TradeStartOutcome> => {
    const { startTrade } = await import("./trade.server");
    return startTrade(
      data.walletAddress,
      data.amount,
      data.durationSeconds,
      profit(data.amount, rateFor(data.durationSeconds), FEE),
      data.market,
    );
  });

/** Returns the stake together with its profit, once and only once. */
export const settleTradeOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ orderId: z.string().min(1).max(80) }).parse(input))
  .handler(async ({ data }): Promise<TradeSettlement> => {
    const { settleTrade } = await import("./trade.server");
    return settleTrade(data.orderId);
  });

/** Orders still waiting for their countdown, so a closed app does not strand a stake. */
export const getPendingTrades = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ walletAddress }).parse(input))
  .handler(async ({ data }): Promise<PendingTrade[]> => {
    const { readPendingTrades } = await import("./trade.server");
    return readPendingTrades(data.walletAddress);
  });
