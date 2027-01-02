import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { PendingTrade, TradeSettlement, TradeStartOutcome } from "./trade-lifecycle";

const startRow = z.object({
  orderId: z.string(),
  amount: z.coerce.number(),
  profit: z.coerce.number(),
  balance: z.coerce.number(),
  startedAt: z.coerce.string(),
});

const settlementRow = z.object({
  orderId: z.string(),
  status: z.string(),
  amount: z.coerce.number(),
  profit: z.coerce.number(),
  payout: z.coerce.number(),
  alreadySettled: z.boolean(),
});

const pendingRow = z.object({
  orderId: z.string(),
  amount: z.coerce.number(),
  profit: z.coerce.number(),
  durationSeconds: z.coerce.number().nullable(),
  market: z.string(),
  startedAt: z.coerce.string(),
});

const INSUFFICIENT = "Insufficient balance. Please deposit first.";
const TRY_AGAIN = "Could not open your trade. Please try again.";

/**
 * Takes the stake out of the account's real balance and records the order in one
 * database transaction, so two taps cannot both spend the same money.
 */
export async function startTrade(
  walletAddress: string,
  amount: number,
  durationSeconds: number,
  profitUsd: number,
  market: string,
): Promise<TradeStartOutcome> {
  const { data, error } = await supabaseAdmin.rpc("start_trade_order", {
    p_wallet_address: walletAddress,
    p_amount: amount,
    p_duration_seconds: durationSeconds,
    p_profit_usd: profitUsd,
    p_market: market,
  });

  if (error) {
    console.error("[Trade] Could not open trade:", error.message);
    return {
      ok: false,
      message: error.message.includes("INSUFFICIENT_BALANCE") ? INSUFFICIENT : TRY_AGAIN,
    };
  }

  try {
    const row = startRow.parse(data);
    return { ok: true, orderId: row.orderId, amount: row.amount, profit: row.profit, balance: row.balance };
  } catch (parseError) {
    console.error("[Trade] Unexpected trade start result:", parseError);
    return { ok: false, message: TRY_AGAIN };
  }
}

/**
 * Returns the stake together with its profit, once and only once. The owner chose
 * win-only for now, so every finished trade pays out; the admin win/loss setting
 * is not applied yet.
 */
export async function settleTrade(orderId: string): Promise<TradeSettlement> {
  const { data, error } = await supabaseAdmin.rpc("settle_trade_order", { p_order_id: orderId });
  if (error) {
    console.error("[Trade] Could not settle trade:", error.message);
    throw new Error("Trade could not be settled.");
  }
  return settlementRow.parse(data);
}

/** Orders still waiting for their countdown, so a closed app does not strand a stake. */
export async function readPendingTrades(walletAddress: string): Promise<PendingTrade[]> {
  const { data, error } = await supabaseAdmin.rpc("pending_trade_orders", {
    p_wallet_address: walletAddress,
  });
  if (error) {
    console.error("[Trade] Could not read pending trades:", error.message);
    throw new Error("Trades could not be loaded.");
  }
  return z.array(pendingRow).parse(data ?? []);
}
