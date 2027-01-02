import { queryOptions, skipToken } from "@tanstack/react-query";
import { getKycStatus } from "./kyc.functions";

export const kycStatusQuery = (walletAddress: string | null) =>
  queryOptions({
    queryKey: ["kyc-status", walletAddress],
    queryFn: walletAddress ? () => getKycStatus({ data: { walletAddress } }) : skipToken,
    // Re-read while the page is visible, so the admin's approval appears without a reload.
    refetchInterval: 10_000,
  });
