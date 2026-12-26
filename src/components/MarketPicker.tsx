import { useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ChevronDown, Search, X } from 'lucide-react';
import { Dialog, DialogClose, DialogDescription, DialogPortal, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MARKET_TABS, filterMarkets, type MarketTab, type TradeMarket } from '@/lib/trading-chart';

/** Symbol search in the TradingView manner: search field, category tabs and rows tagged with their source. */
export function MarketPicker({ market, onSelect }: { market: TradeMarket; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<MarketTab>('all');
  const [query, setQuery] = useState('');
  const results = filterMarkets(tab, query);
  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) { setQuery(''); setTab('all'); } }}>
      <DialogTrigger asChild>
        <button type="button" className="market-picker-trigger" aria-label="Select market">
          <span className="truncate">{market.label}</span>
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogPortal>
        <DialogPrimitive.Overlay className="market-picker-shade" />
        <DialogPrimitive.Content
          className="market-picker"
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          <header className="market-picker-head">
            <DialogTitle className="text-base font-bold">Symbol Search</DialogTitle>
            <DialogDescription className="sr-only">Search and choose the market shown on the chart.</DialogDescription>
            <DialogClose asChild>
              <button type="button" aria-label="Close symbol search" className="market-picker-close"><X className="size-5" aria-hidden="true" /></button>
            </DialogClose>
          </header>
          <label className="market-picker-search">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input type="search" aria-label="Search symbol" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
          </label>
          <div className="market-picker-tabs" role="group" aria-label="Market category">
            {MARKET_TABS.map((item) => (
              <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>{item.label}</button>
            ))}
          </div>
          <ul className="market-picker-list" aria-label="Markets">
            {results.map((item) => (
              <li key={item.id}>
                <button type="button" aria-current={item.id === market.id ? 'true' : undefined} onClick={() => { onSelect(item.id); setOpen(false); setQuery(''); setTab('all'); }}>
                  <span className="market-picker-symbol">{item.label}</span>
                  <span className="market-picker-name">{item.name}</span>
                  <span className="market-picker-source">{item.source}</span>
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted-foreground">No markets match your search.</li>}
          </ul>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
