import { queryOptions } from "@tanstack/react-query";
import { getWithdrawalOptions } from "./withdrawal.functions";

/** Fees and limits the admin set; re-read on entry, since the owner signs the fee shown. */
export const withdrawalOptionsQuery = () =>
  queryOptions({
    queryKey: ["withdrawal-options"],
    queryFn: () => getWithdrawalOptions(),
    staleTime: 10_000,
  });
