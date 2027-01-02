import { describe, expect, it } from "vitest";
import {
  depositAccountFor,
  usdtToMmk,
  USDT_TO_MMK_RATE,
  validateAmount,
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

describe("USDT to MMK conversion", () => {
  it("uses the 6,000 rate and separates thousands", () => {
    expect(USDT_TO_MMK_RATE).toBe(6000);
    expect(usdtToMmk("50")).toBe("300,000");
    expect(usdtToMmk("1,500")).toBe("9,000,000");
    expect(usdtToMmk("0.5")).toBe("3,000");
    expect(usdtToMmk("1.234")).toBe("7,404");
  });

  it("shows nothing for an empty or invalid amount", () => {
    expect(usdtToMmk("")).toBeNull();
    expect(usdtToMmk("0")).toBeNull();
    expect(usdtToMmk("abc")).toBeNull();
  });
});

describe("deposit account per bank", () => {
  it("has a sample account for every bank listed", () => {
    for (const bank of ["AYA Bank", "KBZ Bank", "CB Bank", "Yoma Bank", "MAB Bank", "AGD Bank"]) {
      const account = depositAccountFor(bank);
      expect(account?.bank).toBe(bank);
      expect(account?.number).toMatch(/\d/);
    }
  });

  it("has no account before a bank is chosen", () => {
    expect(depositAccountFor("")).toBeNull();
  });
});
