import { queryOptions } from '@tanstack/react-query';
import { getLiveQuotes } from './live-quotes.functions';
import { LIVE_QUOTES_KEY, mergePoll, type QuoteCache } from './quote-cache';
export const liveQuotesOptions = () => queryOptions({
  queryKey: LIVE_QUOTES_KEY,
  queryFn: async ({ client }): Promise<QuoteCache> => {
    const sentAt = Date.now();
    // A failed poll keeps every price already shown; the stream and the next poll carry on.
    const incoming = await getLiveQuotes().then((snapshot) => snapshot.quotes, () => ({}));
    return mergePoll(client.getQueryData<QuoteCache>(LIVE_QUOTES_KEY), incoming, sentAt, Date.now());
  },
  staleTime: 10_000,
  refetchInterval: 15_000, refetchIntervalInBackground: false,
});
