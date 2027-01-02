import { secp256k1 } from "@noble/curves/secp256k1";
import { bytesToHex } from "@noble/hashes/utils";
import { utils } from "tronweb";
import { describe, expect, it } from "vitest";
import { isSignedByTronWallet, isTronChecksumValid, tronAddressOf } from "@/lib/tron-signature";
import { kycBlock } from "@/lib/kyc";
import { withdrawalStatus } from "@/lib/wallet-activity";
import { networkFromQr } from "@/lib/wallet-qr";
import {
  DEFAULT_TERMS,
  validateWithdrawalAddress,
  validateWithdrawalAmount,
  withdrawalMessage,
  withdrawalReceive,
  type WithdrawalRequest,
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

describe("withdrawal signature", () => {
  const key = secp256k1.utils.randomPrivateKey();
  const wallet = tronAddressOf(secp256k1.getPublicKey(key, false));
  const request: WithdrawalRequest = {
    walletAddress: wallet,
    requestId: "9b2f5a52-3c1e-4b7e-9f65-0d8b7a1c2e3f",
    amount: 100,
    fee: 2,
    destination: {
      method: "banking",
      bankName: "ကမ္ဘောဇဘဏ်",
      accountNumber: "123456",
      accountHolder: "Mg Mg",
    },
  };
  // Signed by TronWeb itself, the library behind imToken's signMessageV2.
  const signature = utils.message.signMessage(withdrawalMessage(request), bytesToHex(key));

  it("accepts the account owner's signature", () => {
    expect(isSignedByTronWallet(withdrawalMessage(request), signature, wallet)).toBe(true);
  });
  it("refuses another account or a changed amount", () => {
    expect(isSignedByTronWallet(withdrawalMessage(request), signature, TRON)).toBe(false);
    expect(
      isSignedByTronWallet(withdrawalMessage({ ...request, amount: 101 }), signature, wallet),
    ).toBe(false);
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
