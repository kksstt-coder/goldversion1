import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { TRON_WALLET_ADDRESS_PATTERN } from "./wallet-account";

const input = z.object({ walletAddress: z.string().regex(TRON_WALLET_ADDRESS_PATTERN) });

/**
 * Read-only. The owner accepted that, without a wallet signature, anyone who knows an address
 * can read its balance and order lists. Never return TxIDs, slips, accounts or admin notes,
 * and never let an unsigned address change anything.
 */
export const getWalletBalance = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const { readWalletBalance } = await import("./wallet-activity.server");
    try {
      return await readWalletBalance(data.walletAddress);
    } catch (error) {
      console.error("[Wallet activity] Balance failed:", error);
      throw new Error("Balance could not be loaded.");
    }
  });

export const getDepositRecords = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const { readDepositRecords } = await import("./wallet-activity.server");
    try {
      return await readDepositRecords(data.walletAddress);
    } catch (error) {
      console.error("[Wallet activity] Deposit records failed:", error);
      throw new Error("Orders could not be loaded.");
    }
  });

export const getWithdrawalRecords = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const { readWithdrawalRecords } = await import("./wallet-activity.server");
    try {
      return await readWithdrawalRecords(data.walletAddress);
    } catch (error) {
      console.error("[Wallet activity] Withdrawal records failed:", error);
      throw new Error("Orders could not be loaded.");
    }
  });
