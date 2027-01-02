import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { connectWalletAccount, type WalletProfile } from "./wallet-account.functions";
import type { WalletStatus } from "./use-imtoken-wallet";

/** Creates or restores the profile after the injected wallet has connected. */
export function useWalletAccount(status: WalletStatus, address: string | null) {
  const connectAccount = useServerFn(connectWalletAccount);
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState<WalletProfile | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const requestedAddress = useRef<string | null>(null);

  const { mutate } = useMutation({
    mutationFn: (walletAddress: string) => connectAccount({ data: { walletAddress } }),
    onSuccess: (nextProfile, walletAddress) => {
      // A slower reply for a previously connected wallet must not replace this one.
      if (requestedAddress.current !== walletAddress) return;
      setProfile(nextProfile);
      setAccountError(null);
      queryClient.setQueryData(["wallet-profile", nextProfile.walletAddress], nextProfile);
    },
    onError: (_error, walletAddress) => {
      if (requestedAddress.current !== walletAddress) return;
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
