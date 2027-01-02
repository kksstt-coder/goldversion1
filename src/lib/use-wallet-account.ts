import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { connectWalletAccount, type WalletProfile } from "./wallet-account.functions";
import type { WalletStatus } from "./use-imtoken-wallet";

async function ensureAccountSession(): Promise<void> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error("Could not restore your account session. Please try again.");
  if (data.session) return;

  const { data: anonymousData, error: signInError } = await supabase.auth.signInAnonymously();
  if (signInError || !anonymousData.session) {
    throw new Error("Could not start your account session. Please try again.");
  }
}

/** Creates or restores the profile after the injected wallet has connected. */
export function useWalletAccount(status: WalletStatus, address: string | null) {
  const connectAccount = useServerFn(connectWalletAccount);
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState<WalletProfile | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const requestedAddress = useRef<string | null>(null);

  const { mutate } = useMutation({
    mutationFn: async (walletAddress: string) => {
      await ensureAccountSession();
      return connectAccount({ data: { walletAddress } });
    },
    onSuccess: (nextProfile) => {
      setProfile(nextProfile);
      setAccountError(null);
      queryClient.setQueryData(["wallet-profile", nextProfile.walletAddress], nextProfile);
    },
    onError: () => {
      setAccountError("Could not create your account. Please try again.");
    },
  });

  useEffect(() => {
    if (status !== "connected" || !address) {
      requestedAddress.current = null;
      setProfile(null);
      setAccountError(null);
      return;
    }
    if (requestedAddress.current === address) return;

    requestedAddress.current = address;
    setProfile(null);
    setAccountError(null);
    mutate(address);
  }, [address, mutate, status]);

  return {
    profile,
    accountError,
    accountLoading: status === "connected" && Boolean(address) && !profile && !accountError,
  };
}
