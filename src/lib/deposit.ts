export const MAX_SLIP_BYTES = 5 * 1024 * 1024;
export const SLIP_TYPES = ["image/jpeg", "image/png"];

export type DepositBank = {
  id: string;
  bank: string;
  tagline: string;
  name: string;
  number: string;
  country: string;
  /** The currency the customer sends, such as MMK, THB or SGD. */
  currency: string;
  /** Bank currency for 1 USDT. */
  rate: number;
  /** Decimals the amount to transfer is rounded to. */
  rounding: number;
  /** Limits in the bank's currency; null when none are set. */
  min: number | null;
  max: number | null;
};

export const DEPOSIT_NETWORKS = ["TRC20", "ERC20", "BEP20"] as const;
export type DepositNetwork = (typeof DEPOSIT_NETWORKS)[number];

export type DepositWallet = {
  network: DepositNetwork;
  address: string;
  /** Limits in USDT; null when none are set. */
  min: number | null;
  max: number | null;
};

export type DepositOptions = { banks: DepositBank[]; wallets: DepositWallet[] };

/** 1 USDT = 6,000 MMK (user-set rate), used when an MMK bank has no rate of its own. */
export const USDT_TO_MMK_RATE = 6000;

/** The rate to charge; null when the bank must stay hidden because its currency has no rate. */
export function bankRate(currency: string, rate: number | null): number | null {
  if (rate !== null && rate > 0) return rate;
  return currency === "MMK" ? USDT_TO_MMK_RATE : null;
}

const sampleBank = (bank: string, tagline: string, number: string): DepositBank => ({
  id: `sample-${bank}`,
  bank,
  tagline,
  name: "Trading Platform Co., Ltd.",
  number,
  country: "Myanmar",
  currency: "MMK",
  rate: USDT_TO_MMK_RATE,
  rounding: 2,
  min: null,
  max: null,
});

/** Sample receiving accounts, shown only while the admin panel has none. */
export const SAMPLE_BANKS: DepositBank[] = [
  sampleBank("AYA Bank", "Your Trusted Bank", "1234 5678 9012"),
  sampleBank("KBZ Bank", "The Bank for All", "2234 5678 9013"),
  sampleBank("CB Bank", "Change for the Better", "3234 5678 9014"),
  sampleBank("Yoma Bank", "We Know Value", "4234 5678 9015"),
  sampleBank("MAB Bank", "Myanmar's Global Bank", "5234 5678 9016"),
  sampleBank("AGD Bank", "Your Trusted Partner", "6234 5678 9017"),
];

/** Sample addresses, shown only while the admin panel has none. */
export const SAMPLE_WALLETS: DepositWallet[] = [
  { network: "TRC20", address: "TQ8f7h2K9vG4jzPqLmY6sD3kFh6eZ1mN2p", min: null, max: null },
  {
    network: "ERC20",
    address: "0x7aC4e19B52dF08a63E1c9D4b7F20A5e8C36d1B94",
    min: null,
    max: null,
  },
  {
    network: "BEP20",
    address: "0x3E9b61F4a8D27c05B1e6A93f4C8d02E7b5A1f6D8",
    min: null,
    max: null,
  },
];

/** The typed amount as a number; null unless it is positive with at most 6 decimals. */
export function parseAmount(raw: string): number | null {
  const text = raw.replace(/,/g, "").trim();
  if (!/^(\d{1,12}(\.\d{0,6})?|\.\d{1,6})$/.test(text)) return null;
  const value = Number(text);
  return value > 0 ? value : null;
}

type Conversion = Pick<DepositBank, "rate" | "rounding">;

/** What to send in the bank's currency for a USDT amount. */
export function transferAmount(usdt: number, { rate, rounding }: Conversion): number {
  const factor = 10 ** rounding;
  return Math.round(Number((usdt * rate * factor).toPrecision(15))) / factor;
}

const formatNumber = (value: number, decimals = 2) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: decimals }).format(value);

/** Amount to send, thousands-separated; null when the USDT amount is not valid. */
export function formatTransfer(raw: string, bank: Conversion): string | null {
  const value = parseAmount(raw);
  return value === null ? null : formatNumber(transferAmount(value, bank), bank.rounding);
}

/** Returns an error message, or null when the amount is inside the limits. */
export function validateLimits(
  value: number,
  limits: { min: number | null; max: number | null },
  currency: string,
): string | null {
  if (limits.min !== null && value < limits.min)
    return `Minimum deposit is ${formatNumber(limits.min)} ${currency}.`;
  if (limits.max !== null && value > limits.max)
    return `Maximum deposit is ${formatNumber(limits.max)} ${currency}.`;
  return null;
}

/** The transaction hash in one fixed form, or null when it is not a hash of that network. */
export function normalizeTxId(network: DepositNetwork, raw: string): string | null {
  const hash = raw.trim().toLowerCase().replace(/^0x/, "");
  if (!/^[0-9a-f]{64}$/.test(hash)) return null;
  return network === "TRC20" ? hash : `0x${hash}`;
}

/** Returns an error message, or null when the slip is acceptable (JPG/PNG, max 5MB). */
export function validateSlip(file: { type: string; size: number }): string | null {
  if (!SLIP_TYPES.includes(file.type)) return "Only JPG or PNG files are allowed.";
  if (file.size > MAX_SLIP_BYTES) return "File is too large. Max size is 5MB.";
  return null;
}

/** Returns an error message, or null when the amount is a positive number. */
export function validateAmount(raw: string): string | null {
  return parseAmount(raw) === null ? "Please enter a valid amount." : null;
}
