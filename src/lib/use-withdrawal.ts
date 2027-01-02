import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useWallet } from "./wallet-context";
import { withdrawalMessage, type WithdrawalRequest } from "./withdrawal";
import { submitWithdrawal } from "./withdrawal.functions";

/** Signs the request in imToken, then sends it; `onDone` runs once the order is recorded. */
export function useWithdrawal(onDone: () => void) {
  const { address, signMessage } = useWallet();
  const queryClient = useQueryClient();
  const send = useServerFn(submitWithdrawal);
  // The same details keep the same id, so a retry after a lost reply finds the first order.
  const last = useRef<{ key: string; id: string } | null>(null);

  const mutation = useMutation({
    mutationFn: async (details: Pick<WithdrawalRequest, "amount" | "fee" | "destination">) => {
      if (!address) return { ok: false as const, message: "Please connect your wallet." };
      const key = JSON.stringify([address, details]);
      if (last.current?.key !== key) last.current = { key, id: crypto.randomUUID() };
      const request = { walletAddress: address, requestId: last.current.id, ...details };
      const signed = await signMessage(withdrawalMessage(request));
      if (!signed.ok) return signed;
      return send({ data: { request, signature: signed.signature } });
    },
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.message);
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

  return { submit: mutation.mutate, isPending: mutation.isPending };
}
