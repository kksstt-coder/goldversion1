// Browser-safe rules for the balance and deposit records shown to the wallet's account.
export const DEPOSIT_EXPIRY_MS = 15 * 60_000;

export type DepositStatus = "Pending" | "Successful" | "Failed" | "Expired";

export type DepositRecord = {
  orderId: string;
  /** "USDT · TRC20" for crypto, the bank's name for banking. */
  source: string;
  method: "Crypto" | "Banking";
  usdAmount: number;
  submittedAt: string;
  status: DepositStatus;
};

/** An admin decision always wins; only an order still waiting after 15 minutes is expired. */
export function depositStatus(
  status: string,
  submittedAt: string,
  now: number = Date.now(),
): DepositStatus {
  if (status === "approved") return "Successful";
  if (status === "rejected") return "Failed";
  return now - new Date(submittedAt).getTime() >= DEPOSIT_EXPIRY_MS ? "Expired" : "Pending";
}

export type WithdrawalStatus = Exclude<DepositStatus, "Expired">;

export type WithdrawalRecord = Omit<DepositRecord, "status"> & { status: WithdrawalStatus };

/** A withdrawal waits for the admin however long it takes, so it never expires. */
export function withdrawalStatus(status: string): WithdrawalStatus {
  if (status === "completed") return "Successful";
  if (status === "rejected") return "Failed";
  return "Pending";
}

/** Rounded down, so the shown balance never exceeds the real one. */
export function formatUsdt(value: number): string {
  const cents = Math.floor(Number((value * 100).toFixed(4)));
  return (cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
