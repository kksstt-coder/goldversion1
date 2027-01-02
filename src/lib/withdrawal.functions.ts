import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { TRON_WALLET_ADDRESS_PATTERN } from "./wallet-account";
import { WITHDRAWAL_NETWORKS } from "./withdrawal";

// One line only, so a field cannot add lines to the message the owner signs.
const line = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[^\r\n]+$/);

const input = z.object({
  signature: z
    .string()
    .regex(/^(0x)?[0-9a-fA-F]{130}$/)
    .nullable(),
  request: z.object({
    walletAddress: z.string().regex(TRON_WALLET_ADDRESS_PATTERN),
    requestId: z.string().uuid(),
    amount: z.number().int().positive(),
    fee: z.number().nonnegative(),
    destination: z.discriminatedUnion("method", [
      z.object({
        method: z.literal("crypto"),
        network: z.enum(WITHDRAWAL_NETWORKS),
        address: line,
      }),
      z.object({
        method: z.literal("banking"),
        bankName: line,
        accountNumber: z.string().regex(/^\d{4,30}$/),
        accountHolder: line,
      }),
    ]),
  }),
});

export const getWithdrawalOptions = createServerFn({ method: "GET" }).handler(async () => {
  const { readWithdrawalOptions } = await import("./withdrawal.server");
  try {
    return await readWithdrawalOptions();
  } catch (error) {
    console.error("[Withdrawal] Could not read settings:", error);
    throw new Error("Withdrawal details could not be loaded.");
  }
});

/**
 * A given signature must match the exact request. Without one (some Android wallets cannot sign)
 * the order is marked for the admin, and only an account whose KYC was unsigned too may send it.
 */
export const submitWithdrawal = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data }) => {
    const { createWithdrawal } = await import("./withdrawal.server");
    return createWithdrawal(data.request, data.signature);
  });
