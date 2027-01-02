import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { KYC_DOCUMENT_TYPES } from "./kyc";
import { TRON_WALLET_ADDRESS_PATTERN } from "./wallet-account";

const walletAddress = z.string().regex(TRON_WALLET_ADDRESS_PATTERN);
const line = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[^\r\n]+$/);

const input = z.object({
  walletAddress,
  requestId: z.string().uuid(),
  signature: z
    .string()
    .regex(/^(0x)?[0-9a-fA-F]{130}$/)
    .nullable()
    .default(null),
  fullName: line,
  documentType: z.enum(KYC_DOCUMENT_TYPES),
  documentNumber: line,
  front: z.instanceof(File),
  back: z.instanceof(File).nullable().default(null),
  selfie: z.instanceof(File),
});

export const getKycStatus = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ walletAddress }).parse(data))
  .handler(async ({ data }) => {
    const { readKycStatus } = await import("./kyc.server");
    try {
      return await readKycStatus(data.walletAddress);
    } catch (error) {
      console.error("[KYC] Status failed:", error);
      throw new Error("KYC status could not be loaded.");
    }
  });

/** Adds a pending submission only; it unlocks nothing until an admin approves it. */
export const submitKyc = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => {
    if (!(data instanceof FormData)) throw new Error("Expected form data");
    return input.parse(Object.fromEntries(data.entries()));
  })
  .handler(async ({ data }) => {
    const { createKyc } = await import("./kyc.server");
    return createKyc(data);
  });
