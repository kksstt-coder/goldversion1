import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DEPOSIT_NETWORKS, parseAmount } from "./deposit";
import { TRON_WALLET_ADDRESS_PATTERN } from "./wallet-account";

const walletAddress = z.string().regex(TRON_WALLET_ADDRESS_PATTERN);
const amount = z
  .string()
  .max(30)
  .transform((raw, ctx) => {
    const value = parseAmount(raw);
    if (value !== null) return value;
    ctx.addIssue({ code: "custom", message: "Invalid amount" });
    return z.NEVER;
  });

const cryptoInput = z.object({
  walletAddress,
  network: z.enum(DEPOSIT_NETWORKS),
  address: z.string().min(1).max(100),
  amount,
  txId: z.string().max(100),
});

const bankingInput = z.object({
  walletAddress,
  requestId: z.string().uuid(),
  bankId: z.string().min(1).max(60),
  accountNumber: z.string().min(1).max(60),
  currency: z.string().min(1).max(10),
  rate: z.coerce.number().positive(),
  amount,
  slip: z.instanceof(File),
});

export const getDepositOptions = createServerFn({ method: "GET" }).handler(async () => {
  const { readDepositOptions } = await import("./deposit.server");
  return readDepositOptions();
});

/**
 * The wallet address is not proven by a signature, so these only add a pending order.
 * Nothing is credited until an admin approves it, and no account data is returned.
 */
export const submitCryptoDeposit = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => cryptoInput.parse(input))
  .handler(async ({ data }) => {
    const { createCryptoDeposit } = await import("./deposit.server");
    return createCryptoDeposit(data);
  });

export const submitBankingDeposit = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Expected form data");
    return bankingInput.parse(Object.fromEntries(input.entries()));
  })
  .handler(async ({ data }) => {
    const { createBankingDeposit } = await import("./deposit.server");
    return createBankingDeposit(data);
  });
