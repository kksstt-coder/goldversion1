import { queryOptions } from '@tanstack/react-query';
import { getLiveQuotes } from './live-quotes.functions';
export const liveQuotesOptions = () => queryOptions({
  queryKey: ['live-quotes'], queryFn: () => getLiveQuotes(), staleTime: 10_000,
  refetchInterval: 15_000, refetchIntervalInBackground: false,
});
