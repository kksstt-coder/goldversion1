import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { TRON_WALLET_ADDRESS_PATTERN } from "./wallet-account";

const walletProfileSchema = z.object({
  profileId: z.number(),
  accountId: z.string(),
  username: z.string(),
  walletAddress: z.string(),
  registeredAt: z.string(),
  lastLoginAt: z.string().nullable(),
  balanceUsd: z.number(),
});

export type WalletProfile = z.infer<typeof walletProfileSchema>;

/** The bearer session identifies the account; the client never supplies its user ID. */
export const connectWalletAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ walletAddress: z.string().regex(TRON_WALLET_ADDRESS_PATTERN) }).parse(input),
  )
  .handler(async ({ data, context }): Promise<WalletProfile> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile, error } = await supabaseAdmin.rpc("connect_wallet_account", {
      p_user_id: context.userId,
      p_wallet_address: data.walletAddress,
    });

    if (error) {
      console.error("[Wallet account] Could not connect wallet account:", error.message);
      throw new Error("Could not create your account. Please try again.");
    }

    return walletProfileSchema.parse(profile);
  });
