import { describe, expect, it } from "vitest";
import { depositStatus, formatUsdt } from "@/lib/wallet-activity";

const submitted = "2027-01-02T14:00:00Z";
const at = (time: string) => Date.parse(`2027-01-02T${time}Z`);

describe("deposit order status", () => {
  it("expires a pending order once 15 minutes pass without an admin action", () => {
    expect(depositStatus("pending", submitted, at("14:14:59"))).toBe("Pending");
    expect(depositStatus("pending", submitted, at("14:15:00"))).toBe("Expired");
  });
  it("keeps the admin's decision however late it is", () => {
    expect(depositStatus("approved", submitted, at("15:00:00"))).toBe("Successful");
    expect(depositStatus("rejected", submitted, at("15:00:00"))).toBe("Failed");
  });
});

describe("balance display", () => {
  it("shows two decimals and never more than the real balance", () => {
    expect(formatUsdt(500)).toBe("500.00");
    expect(formatUsdt(1234.569)).toBe("1,234.56");
    expect(formatUsdt(0.29)).toBe("0.29");
  });
});
