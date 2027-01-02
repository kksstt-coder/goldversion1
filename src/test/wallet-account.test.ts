import { describe, expect, it } from "vitest";
import { formatJoinedAt, isValidTronWalletAddress } from "@/lib/wallet-account";

describe("wallet account helpers", () => {
  it("shows the registration date only, in UTC", () => {
    expect(formatJoinedAt("2027-01-02T13:32:00+00:00")).toBe("Jan 2, 2027");
    expect(formatJoinedAt("not-a-date")).toBe("—");
  });

  it("accepts a TRON-shaped address and rejects malformed destinations", () => {
    expect(isValidTronWalletAddress(`T${"1".repeat(33)}`)).toBe(true);
    expect(isValidTronWalletAddress("T123")).toBe(false);
    expect(isValidTronWalletAddress(`0x${"1".repeat(40)}`)).toBe(false);
  });
});
