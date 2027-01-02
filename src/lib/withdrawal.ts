// Browser-safe withdrawal rules shared by the forms, the server and the tests.
import { TRON_WALLET_ADDRESS_PATTERN } from "./wallet-account";
import { formatUsdt } from "./wallet-activity";

export const WITHDRAWAL_NETWORKS = ["TRC20", "ERC20", "BEP20"] as const;
export type WithdrawalNetwork = (typeof WITHDRAWAL_NETWORKS)[number];

/** Fee and limits in USD; a null limit means none is set. */
export type WithdrawalTerms = {
  feeType: "fixed" | "percent";
  fee: number;
  min: number | null;
  max: number | null;
};

/** `banking` is null and `networks` is empty while the admin has that method switched off. */
export type WithdrawalOptions = {
  networks: (WithdrawalTerms & { network: WithdrawalNetwork })[];
  banking: WithdrawalTerms | null;
};

/** The fee the forms always showed, used until the admin panel sets its own. */
export const DEFAULT_TERMS: WithdrawalTerms = { feeType: "fixed", fee: 2, min: null, max: null };

const cents = (value: number) => Math.round(value * 100) / 100;

/** The fee for an amount; before an amount is typed, the fixed fee. */
export function withdrawalFee(amount: number, terms: WithdrawalTerms): number {
  return terms.feeType === "percent" ? cents((amount * terms.fee) / 100) : terms.fee;
}

export const withdrawalReceive = (amount: number, terms: WithdrawalTerms) =>
  Math.max(0, cents(amount - withdrawalFee(amount, terms)));

/** Returns an error message, or null when the amount can be withdrawn. */
export function validateWithdrawalAmount(
  amount: number,
  terms: WithdrawalTerms,
  balance: number,
): string | null {
  if (!Number.isInteger(amount) || amount <= 0) return "Please enter a valid amount.";
  if (terms.min !== null && amount < terms.min)
    return `Minimum withdrawal is ${formatUsdt(terms.min)} USD.`;
  if (terms.max !== null && amount > terms.max)
    return `Maximum withdrawal is ${formatUsdt(terms.max)} USD.`;
  if (withdrawalReceive(amount, terms) <= 0) return "Amount must be higher than the fee.";
  if (amount > balance) return "Insufficient balance.";
  return null;
}

/** Returns an error message, or null when the address fits the network it will be paid on. */
export function validateWithdrawalAddress(
  network: WithdrawalNetwork,
  address: string,
  scannedNetwork: string | null = null,
): string | null {
  const fits =
    network === "TRC20"
      ? TRON_WALLET_ADDRESS_PATTERN.test(address)
      : /^0x[0-9a-fA-F]{40}$/.test(address);
  if (!fits) return `Please enter a valid ${network} wallet address.`;
  if (scannedNetwork && scannedNetwork !== network)
    return `The scanned QR code is not for ${network}. Please check the network.`;
  return null;
}

export type WithdrawalDestination =
  | { method: "crypto"; network: WithdrawalNetwork; address: string }
  | { method: "banking"; bankName: string; accountNumber: string; accountHolder: string };

export type WithdrawalRequest = {
  walletAddress: string;
  requestId: string;
  amount: number;
  fee: number;
  destination: WithdrawalDestination;
};

/** What the owner reads and signs in imToken; the server rebuilds it to check the signature. */
export function withdrawalMessage(request: WithdrawalRequest): string {
  const to = request.destination;
  return [
    "GoldVault withdrawal request",
    `Amount: ${request.amount} USD`,
    `Fee: ${request.fee} USD`,
    ...(to.method === "crypto"
      ? [`Network: ${to.network}`, `To: ${to.address}`]
      : [
          `Bank: ${to.bankName}`,
          `Account number: ${to.accountNumber}`,
          `Account name: ${to.accountHolder}`,
        ]),
    `Account: ${request.walletAddress}`,
    `Request: ${request.requestId}`,
  ].join("\n");
}

/** One order per signed request, so sending the same request again cannot withdraw twice. */
export const withdrawalOrderId = (requestId: string) =>
  `WD${requestId.replace(/-/g, "").slice(-14).toUpperCase()}`;
