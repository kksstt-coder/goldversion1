import { useQuery } from '@tanstack/react-query';
import { getMarketHistory, getListingDates } from './market-history.functions';
export function useMarketHistory(enabled: boolean) {
  return useQuery({ queryKey: ['market-history'], queryFn: () => getMarketHistory(), enabled, staleTime: 300_000, refetchInterval: 300_000 });
}
export function useListingDates(enabled: boolean) {
  return useQuery({ queryKey: ['binance-listing-dates'], queryFn: () => getListingDates(), enabled, staleTime: 86_400_000 });
}
