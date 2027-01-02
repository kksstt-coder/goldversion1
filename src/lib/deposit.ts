export const MAX_SLIP_BYTES = 5 * 1024 * 1024;
export const SLIP_TYPES = ["image/jpeg", "image/png"];

export const BANKS = ["AYA Bank", "KBZ Bank", "CB Bank", "Yoma Bank", "MAB Bank", "AGD Bank"];

export type DepositAccount = {
  bank: string;
  tagline: string;
  name: string;
  number: string;
};

/** Sample receiving accounts, one per bank in BANKS. */
export const DEPOSIT_ACCOUNTS: Record<string, DepositAccount> = {
  "AYA Bank": {
    bank: "AYA Bank",
    tagline: "Your Trusted Bank",
    name: "Trading Platform Co., Ltd.",
    number: "1234 5678 9012",
  },
  "KBZ Bank": {
    bank: "KBZ Bank",
    tagline: "The Bank for All",
    name: "Trading Platform Co., Ltd.",
    number: "2234 5678 9013",
  },
  "CB Bank": {
    bank: "CB Bank",
    tagline: "Change for the Better",
    name: "Trading Platform Co., Ltd.",
    number: "3234 5678 9014",
  },
  "Yoma Bank": {
    bank: "Yoma Bank",
    tagline: "We Know Value",
    name: "Trading Platform Co., Ltd.",
    number: "4234 5678 9015",
  },
  "MAB Bank": {
    bank: "MAB Bank",
    tagline: "Myanmar's Global Bank",
    name: "Trading Platform Co., Ltd.",
    number: "5234 5678 9016",
  },
  "AGD Bank": {
    bank: "AGD Bank",
    tagline: "Your Trusted Partner",
    name: "Trading Platform Co., Ltd.",
    number: "6234 5678 9017",
  },
};

/** 1 USDT = 6,000 MMK (user-set rate). */
export const USDT_TO_MMK_RATE = 6000;

/** The receiving account for a selected bank, or null before one is chosen. */
export function depositAccountFor(bank: string): DepositAccount | null {
  return DEPOSIT_ACCOUNTS[bank] ?? null;
}

/** MMK to send for a USDT amount, thousands-separated; null when the amount is not a positive number. */
export function usdtToMmk(raw: string): string | null {
  const value = Number(raw.replace(/,/g, "").trim());
  if (!raw.trim() || !Number.isFinite(value) || value <= 0) return null;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
    value * USDT_TO_MMK_RATE,
  );
}

/** Returns an error message, or null when the slip is acceptable (JPG/PNG, max 5MB). */
export function validateSlip(file: { type: string; size: number }): string | null {
  if (!SLIP_TYPES.includes(file.type)) return "Only JPG or PNG files are allowed.";
  if (file.size > MAX_SLIP_BYTES) return "File is too large. Max size is 5MB.";
  return null;
}

/** Returns an error message, or null when the amount is a positive number. */
export function validateAmount(raw: string): string | null {
  const value = Number(raw.replace(/,/g, "").trim());
  if (!raw.trim() || !Number.isFinite(value) || value <= 0) return "Please enter a valid amount.";
  return null;
}
