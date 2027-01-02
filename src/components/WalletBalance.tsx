import { useQuery } from "@tanstack/react-query";
import { useWallet } from "@/lib/wallet-context";
import { formatUsdt } from "@/lib/wallet-activity";
import { walletBalanceQuery } from "@/lib/wallet-activity-query";

/** The one real balance every screen shows; undefined until it has been read. */
export function useWalletBalance() {
  const { address } = useWallet();
  const { data, isError } = useQuery(walletBalanceQuery(address));
  return { balance: data, isError };
}

/** The balance figure alone, so each screen keeps its own currency label and style. */
export function WalletBalance() {
  const { balance, isError } = useWalletBalance();
  if (balance !== undefined) return <>{formatUsdt(balance)}</>;
  if (isError) return <>Unavailable</>;
  return (
    <span
      role="status"
      aria-label="Loading balance"
      className="inline-block h-[0.8em] w-[4em] animate-pulse rounded bg-current/25 align-middle motion-reduce:animate-none"
    />
  );
}
