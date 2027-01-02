import { describe, expect, it } from "vitest";
import { isTronChecksumValid } from "@/lib/tron-signature";
import { kycBlock } from "@/lib/kyc";
import { withdrawalStatus } from "@/lib/wallet-activity";
import { networkFromQr } from "@/lib/wallet-qr";
import {
  DEFAULT_TERMS,
  validateWithdrawalAddress,
  validateWithdrawalAmount,
  withdrawalReceive,
} from "@/lib/withdrawal";

const EVM = "0x7aC4e19B52dF08a63E1c9D4b7F20A5e8C36d1B94";
const TRON = "TJjW3UUALVZqzf3FQq4Ze1dHgUcX8aqxnF";

describe("withdrawal amount", () => {
  it("takes the 2 USD fee from the amount", () => {
    expect(withdrawalReceive(100, DEFAULT_TERMS)).toBe(98);
    expect(withdrawalReceive(200, { ...DEFAULT_TERMS, feeType: "percent", fee: 1.5 })).toBe(197);
  });
  it("cannot exceed the balance, and the whole balance is allowed", () => {
    expect(validateWithdrawalAmount(501, DEFAULT_TERMS, 500)).toBe("Insufficient balance.");
    expect(validateWithdrawalAmount(500, DEFAULT_TERMS, 500)).toBeNull();
  });
  it("keeps the admin's limits", () => {
    const terms = { ...DEFAULT_TERMS, min: 10, max: 100 };
    expect(validateWithdrawalAmount(9, terms, 500)).toMatch(/Minimum/);
    expect(validateWithdrawalAmount(101, terms, 500)).toMatch(/Maximum/);
  });
});

describe("withdrawal address", () => {
  it("must fit the chosen network", () => {
    expect(validateWithdrawalAddress("TRC20", TRON)).toBeNull();
    expect(validateWithdrawalAddress("TRC20", EVM)).not.toBeNull();
    expect(validateWithdrawalAddress("BEP20", EVM)).toBeNull();
  });
  it("refuses a scanned code made for another network", () => {
    const hint = networkFromQr(`ethereum:${EVM}@56?value=1`);
    expect(validateWithdrawalAddress("ERC20", EVM, hint)).not.toBeNull();
    expect(validateWithdrawalAddress("BEP20", EVM, hint)).toBeNull();
    expect(networkFromQr(EVM)).toBeNull();
  });
  it("detects a mistyped TRON address", () => {
    expect(isTronChecksumValid(TRON)).toBe(true);
    expect(isTronChecksumValid(TRON.replace("JjW3", "JjW4"))).toBe(false);
  });
});

it("shows the admin's decision on a withdrawal record", () => {
  expect(["pending", "processing", "completed", "rejected"].map(withdrawalStatus)).toEqual([
    "Pending",
    "Pending",
    "Successful",
    "Failed",
  ]);
});

it("lets an account withdraw only once its KYC is approved", () => {
  expect(kycBlock("approved")).toBeNull();
  for (const status of ["none", "pending", "rejected"] as const)
    expect(kycBlock(status)).not.toBeNull();
});
