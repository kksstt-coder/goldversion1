import { describe, expect, it } from "vitest";
import {
  bankRate,
  formatTransfer,
  normalizeTxId,
  SAMPLE_BANKS,
  USDT_TO_MMK_RATE,
  validateAmount,
  validateLimits,
  validateSlip,
} from "@/lib/deposit";

describe("payment slip rule: JPG, PNG (Max 5MB)", () => {
  it("accepts JPG and PNG up to 5MB", () => {
    expect(validateSlip({ type: "image/jpeg", size: 5 * 1024 * 1024 })).toBeNull();
    expect(validateSlip({ type: "image/png", size: 1000 })).toBeNull();
  });
  it("rejects other types and files over 5MB", () => {
    expect(validateSlip({ type: "application/pdf", size: 1000 })).not.toBeNull();
    expect(validateSlip({ type: "image/png", size: 5 * 1024 * 1024 + 1 })).not.toBeNull();
  });
});

describe("deposit amount rule", () => {
  it("requires a positive number", () => {
    expect(validateAmount("50000")).toBeNull();
    expect(validateAmount("50,000")).toBeNull();
    expect(validateAmount("")).not.toBeNull();
    expect(validateAmount("0")).not.toBeNull();
    expect(validateAmount("abc")).not.toBeNull();
  });
});

describe("amount to transfer in the bank's currency", () => {
  const mmk = { rate: USDT_TO_MMK_RATE, rounding: 2 };

  it("uses the 6,000 rate for MMK and separates thousands", () => {
    expect(USDT_TO_MMK_RATE).toBe(6000);
    expect(formatTransfer("50", mmk)).toBe("300,000");
    expect(formatTransfer("1,500", mmk)).toBe("9,000,000");
    expect(formatTransfer("1.234", mmk)).toBe("7,404");
  });

  it("uses the rate and rounding set on each bank", () => {
    expect(formatTransfer("50", { rate: 35, rounding: 2 })).toBe("1,750");
    expect(formatTransfer("50.5", { rate: 1.35, rounding: 2 })).toBe("68.18");
    expect(formatTransfer("50.5", { rate: 1.35, rounding: 0 })).toBe("68");
  });

  it("shows nothing for an empty or invalid amount", () => {
    for (const raw of ["", "0", "abc"]) expect(formatTransfer(raw, mmk)).toBeNull();
  });

  it("never applies the MMK rate to another currency", () => {
    expect(bankRate("MMK", null)).toBe(6000);
    expect(bankRate("MMK", 5800)).toBe(5800);
    expect(bankRate("THB", 35)).toBe(35);
    expect(bankRate("THB", null)).toBeNull();
  });
});

describe("deposit account per bank", () => {
  it("has a sample account for every bank listed", () => {
    expect(SAMPLE_BANKS.map((b) => b.bank)).toEqual([
      "AYA Bank",
      "KBZ Bank",
      "CB Bank",
      "Yoma Bank",
      "MAB Bank",
      "AGD Bank",
    ]);
    for (const bank of SAMPLE_BANKS) expect(bank.number).toMatch(/\d/);
  });
});

describe("deposit order rules", () => {
  it("takes a transaction hash in one form per network", () => {
    const hash = "AB".repeat(32);
    expect(normalizeTxId("TRC20", ` ${hash} `)).toBe(hash.toLowerCase());
    expect(normalizeTxId("ERC20", hash)).toBe(`0x${hash.toLowerCase()}`);
    expect(normalizeTxId("BEP20", `0x${hash}`)).toBe(`0x${hash.toLowerCase()}`);
    expect(normalizeTxId("TRC20", "abc")).toBeNull();
  });

  it("keeps the amount inside the limits set in the admin panel", () => {
    const limits = { min: 10, max: 50000 };
    expect(validateLimits(9.99, limits, "USDT")).toBe("Minimum deposit is 10 USDT.");
    expect(validateLimits(10, limits, "USDT")).toBeNull();
    expect(validateLimits(50000, limits, "USDT")).toBeNull();
    expect(validateLimits(50001, limits, "USDT")).toBe("Maximum deposit is 50,000 USDT.");
    expect(validateLimits(1, { min: null, max: null }, "USDT")).toBeNull();
  });
});
