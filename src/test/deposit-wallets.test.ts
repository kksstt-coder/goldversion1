import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  wallets: [] as Array<Record<string, unknown>>,
  banks: [] as Array<Record<string, unknown>>,
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      const result = () =>
        table === "deposit_wallets"
          ? { data: state.wallets, error: null }
          : table === "deposit_banks"
            ? { data: state.banks, error: null }
            : table === "app_settings"
              ? { data: { value: { cryptoEnabled: true, bankingEnabled: true } }, error: null }
              : { data: [], error: null };
      const builder: Record<string, unknown> = {
        select: () => builder,
        order: () => builder,
        eq: () => builder,
        maybeSingle: () => Promise.resolve(result()),
        then: (onOk: (value: unknown) => unknown) => Promise.resolve(result()).then(onOk),
      };
      return builder;
    },
  },
}));

import { readDepositOptions } from "@/lib/deposit.server";

beforeEach(() => {
  state.wallets = [];
  state.banks = [];
});

describe("crypto deposit receiving addresses", () => {
  it("shows no address while the admin panel has none", async () => {
    state.wallets = [];
    const options = await readDepositOptions();
    expect(options.wallets).toEqual([]);
  });

  it("shows only the addresses the admin panel has switched on", async () => {
    state.wallets = [
      { network: "TRC20", address: "TRealAddress111", min: 10, max: 5000, active: true },
      { network: "ERC20", address: "TRealAddress222", min: null, max: null, active: false },
    ];
    const options = await readDepositOptions();
    expect(options.wallets).toEqual([
      { network: "TRC20", address: "TRealAddress111", min: 10, max: 5000 },
    ]);
  });
});

describe("bank deposit logos", () => {
  it("returns the public logo URL saved by the admin panel", async () => {
    const logo = "https://example.test/storage/v1/object/public/bank-logos/logos/kbz.png";
    state.banks = [
      {
        id: 1,
        bankName: "KBZ Bank",
        tagline: "The Bank for All",
        logo,
        accountName: "Trading Platform Co., Ltd.",
        accountNumber: "223456789013",
        country: "Myanmar",
        currency: "MMK",
        exchange_rate: 6000,
        rounding: 0,
        min: null,
        max: null,
        active: true,
      },
    ];

    const options = await readDepositOptions();
    expect(options.banks[0]?.logo).toBe(logo);
  });
});
