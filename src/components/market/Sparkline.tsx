import { priceLine } from '@/lib/market-data';
import { cn } from '@/lib/utils';
export function Sparkline({ prices, change, className }: { prices: readonly number[]; change: number; className?: string }) {
  const path = priceLine(prices);
  return <svg viewBox="0 0 124 60" aria-hidden="true" className={cn('h-60 w-124 shrink-0', Number.isFinite(change) ? change < 0 ? 'text-trade-down' : 'text-success' : 'text-muted-foreground', className)}>
    {path && <path d={path} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
  </svg>;
}
