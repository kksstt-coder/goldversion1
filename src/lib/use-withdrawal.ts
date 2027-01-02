import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { kycBlock } from "./kyc";
import { kycStatusQuery } from "./kyc-query";
import { useWallet } from "./wallet-context";
import { withdrawalMessage, type WithdrawalRequest } from "./withdrawal";
import { submitWithdrawal } from "./withdrawal.functions";

type Details = Pick<WithdrawalRequest, "amount" | "fee" | "destination"> & {
  /** Set only when the owner chose to go on after imToken could not sign. */
  unsigned?: true;
};

/** Signs the request in imToken, then sends it; `onDone` runs once the order is recorded. */
export function useWithdrawal(onDone: () => void) {
  const { address, signMessage } = useWallet();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: kyc } = useQuery(kycStatusQuery(address));
  const send = useServerFn(submitWithdrawal);
  // The same details keep the same id, so a retry after a lost reply finds the first order.
  const last = useRef<{ key: string; id: string } | null>(null);

  const mutation = useMutation({
    mutationFn: async ({ unsigned, ...details }: Details) => {
      if (!address) return { ok: false as const, message: "Please connect your wallet." };
      const key = JSON.stringify([address, details]);
      if (last.current?.key !== key) last.current = { key, id: crypto.randomUUID() };
      const request = { walletAddress: address, requestId: last.current.id, ...details };
      if (unsigned) return send({ data: { request, signature: null } });
      const signed = await signMessage(withdrawalMessage(request));
      if (!signed.ok) return signed;
      return send({ data: { request, signature: signed.signature } });
    },
    onSuccess: (result, details) => {
      if (!result.ok) {
        const canContinue = "canContinueUnsigned" in result && result.canContinueUnsigned;
        toast.error(
          result.message,
          canContinue
            ? {
                duration: 20_000,
                action: {
                  label: "Continue",
                  onClick: () => mutation.mutate({ ...details, unsigned: true }),
                },
              }
            : undefined,
        );
        return;
      }
      last.current = null;
      toast.success(`Withdrawal order ${result.orderId} submitted. Waiting for confirmation.`);
      void queryClient.invalidateQueries({ queryKey: ["wallet-balance", address] });
      void queryClient.invalidateQueries({ queryKey: ["withdrawal-records", address] });
      onDone();
    },
    onError: () => toast.error("Could not submit your withdrawal. Please try again."),
  });

  /** Shows why the account cannot withdraw yet; true when its KYC is approved. */
  const checkKyc = (): boolean => {
    if (kyc === undefined) {
      toast.error("Your KYC status is still loading. Please try again.");
      return false;
    }
    const block = kycBlock(kyc);
    if (!block) return true;
    toast.error(
      block,
      kyc === "pending"
        ? undefined
        : { action: { label: "Verify", onClick: () => void navigate({ to: "/kyc" }) } },
    );
    return false;
  };

  return { submit: mutation.mutate, isPending: mutation.isPending, checkKyc };
}
