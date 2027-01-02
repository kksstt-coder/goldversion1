import { queryOptions, skipToken } from "@tanstack/react-query";
import { getDepositRecords, getWalletBalance, getWithdrawalRecords } from "./wallet-activity.functions";

/** Re-read while the page is visible, so an admin's decision appears without a reload. */
const REFRESH_MS = 10_000;

export const walletBalanceQuery = (walletAddress: string | null) =>
  queryOptions({
    queryKey: ["wallet-balance", walletAddress],
    queryFn: walletAddress ? () => getWalletBalance({ data: { walletAddress } }) : skipToken,
    refetchInterval: REFRESH_MS,
  });

export const depositRecordsQuery = (walletAddress: string | null) =>
  queryOptions({
    queryKey: ["deposit-records", walletAddress],
    queryFn: walletAddress ? () => getDepositRecords({ data: { walletAddress } }) : skipToken,
    refetchInterval: REFRESH_MS,
  });

export const withdrawalRecordsQuery = (walletAddress: string | null) =>
  queryOptions({
    queryKey: ["withdrawal-records", walletAddress],
    queryFn: walletAddress ? () => getWithdrawalRecords({ data: { walletAddress } }) : skipToken,
    refetchInterval: REFRESH_MS,
  });
