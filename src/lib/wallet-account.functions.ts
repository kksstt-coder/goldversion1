import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { TRON_WALLET_ADDRESS_PATTERN } from "./wallet-account";

const walletProfileSchema = z.object({
  username: z.string(),
  walletAddress: z.string(),
  registeredAt: z.string(),
});

export type WalletProfile = z.infer<typeof walletProfileSchema>;

/**
 * The wallet address is the account key, so any phone reaches the same account.
 * Ownership is not proven by a signature: return display identity only, never
 * balances, orders or anything that lets the caller act on the account.
 */
export const connectWalletAccount = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ walletAddress: z.string().regex(TRON_WALLET_ADDRESS_PATTERN) }).parse(input),
  )
  .handler(async ({ data }): Promise<WalletProfile> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile, error } = await supabaseAdmin.rpc("connect_wallet_account", {
      p_wallet_address: data.walletAddress,
    });

    if (error) {
      console.error("[Wallet account] Could not connect wallet account:", error.message);
      throw new Error("Could not create your account. Please try again.");
    }

    return walletProfileSchema.parse(profile);
  });
