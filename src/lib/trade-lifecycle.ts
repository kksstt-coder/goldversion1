// Browser-safe rules and shapes for the trade money flow.

export type TradeStartOutcome =
  | { ok: true; orderId: string; amount: number; profit: number; balance: number }
  | { ok: false; message: string };

export type TradeSettlement = {
  orderId: string;
  status: string;
  amount: number;
  profit: number;
  payout: number;
  alreadySettled: boolean;
};

export type PendingTrade = {
  orderId: string;
  amount: number;
  profit: number;
  durationSeconds: number | null;
  market: string;
  startedAt: string;
};

/** A trade may only be settled once its own countdown has fully passed. */
export function isTradeDue(
  trade: { durationSeconds: number | null; startedAt: string },
  now: number = Date.now(),
): boolean {
  if (trade.durationSeconds === null) return false;
  const started = Date.parse(trade.startedAt);
  if (Number.isNaN(started)) return false;
  return now - started >= trade.durationSeconds * 1000;
}
