// Browser-safe wallet-account helpers shared by the UI, server function and tests.
export const TRON_WALLET_ADDRESS_PATTERN = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;

export function isValidTronWalletAddress(value: string): boolean {
  return TRON_WALLET_ADDRESS_PATTERN.test(value);
}

/** Account registration is shown as a calendar date, without a time of day. */
export function formatJoinedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
