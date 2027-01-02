import { queryOptions } from "@tanstack/react-query";
import { getDepositOptions } from "./deposit.functions";

/** Receiving accounts and addresses: always re-read on entry, since money is sent to them. */
export const depositOptionsQuery = () =>
  queryOptions({
    queryKey: ["deposit-options"],
    queryFn: () => getDepositOptions(),
    staleTime: 10_000,
  });
