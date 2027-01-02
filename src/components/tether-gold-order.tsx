import { ArrowDownRight, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { toast } from 'sonner';
import { Dialog, DialogClose, DialogDescription, DialogPortal, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { TradeMarket } from '@/lib/trading-chart';
import { useBinanceLiveQuotes } from '@/lib/use-binance-live-quotes';
import { focusWithoutPan, useVisibleArea } from '@/lib/use-visible-area';
import {
  FEE,
  MAX_AMOUNT,
  MIN_AMOUNT,
  ORDER_DURATIONS,
  clampAmount,
  formatAmount,
  formatChange,
  formatClock,
  formatPrice,
  profit,
  rateFor,
  secondsLeft,
  validateOrder,
  type OrderSide,
} from '@/lib/trade-order';
import { useTradeExecution } from '@/lib/use-trade-execution';

type OrderStage = 'setup' | 'trading' | 'result';
interface TetherGoldOrderProps { market: TradeMarket; balance: ReactNode; onTradingChange?: (trading: boolean) => void }
interface Figure { label: string; value: string }

function TetherGoldIcon() {
  return (
    <svg viewBox="0 0 64 64" className="gt-asset-icon" aria-hidden="true">
      <path d="M17 9h30l15 17-30 31L2 26z" fill="currentColor" />
      <path d="M21 19h22v6h-8v4.2c6.2.4 10.5 1.6 10.5 3.1s-4.3 2.7-10.5 3.1V47h-6V35.4c-6.2-.4-10.5-1.6-10.5-3.1s4.3-2.7 10.5-3.1V25h-8z" fill="var(--gt-ink)" />
    </svg>
  );
}

function TradeFigures({ figures }: { figures: readonly Figure[] }) {
  return (
    <dl className="gt-figures">
      {figures.map((figure) => (
        <div key={figure.label} className="gt-figure">
          <dt>{figure.label}</dt>
          <dd>{figure.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The supplied golden-trade-countdown window, hosted in the existing Buy/Sell dialog. */
export function TetherGoldOrder({ market, balance, onTradingChange }: TetherGoldOrderProps) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<OrderSide>('buy');
  const [stage, setStage] = useState<OrderStage>('setup');
  const [selectedSeconds, setSeconds] = useState<number | null>(null);
  const seconds = selectedSeconds ?? 0;
  const [amountText, setAmountText] = useState(String(MIN_AMOUNT));
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [openPrice, setOpenPrice] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [orderId, setOrderId] = useState<string | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const touchY = useRef(0);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  // Priced from the moment Trade opens, so the window never waits for its first quote.
  const quotes = useBinanceLiveQuotes(true, { partial: true });
  const { startTrade, settleTrade } = useTradeExecution();
  const quote = quotes[market.id];
  const amount = clampAmount(amountText === '' ? undefined : Number(amountText));
  const assetTitle = market.id === 'XAUTUSD' ? 'Tether Gold' : market.label;
  const assetSymbol = market.tv.split(':')[1] ?? market.id;
  const price = formatPrice(quote?.price);
  const change = formatChange(quote?.change);

  useEffect(() => {
    onTradingChange?.(stage === 'trading');
    return () => onTradingChange?.(false);
  }, [stage, onTradingChange]);

  useVisibleArea(hostRef, open);

  useEffect(() => {
    if (stage !== 'trading' || startedAt === null) return;
    let settled = false;
    const tick = () => {
      const left = secondsLeft(startedAt, Date.now(), seconds);
      setRemaining(left);
      if (left > 0 || settled) return;
      settled = true;
      setStage('result');
      // The stake returns with its profit; a failed settle is retried on the next visit.
      if (orderId) void settleTrade(orderId);
    };
    const id = window.setInterval(tick, 250);
    tick();
    return () => window.clearInterval(id);
  }, [stage, startedAt, seconds, orderId, settleTrade]);

  function reset() {
    setStage('setup');
    setSeconds(null);
    setAmountText(String(MIN_AMOUNT));
    setStartedAt(null);
    setOpenPrice(null);
    setRemaining(0);
    setOrderId(null);
  }

  function changeOpen(next: boolean) {
    if (!next && stage === 'trading') return;
    setOpen(next);
    if (!next) reset();
  }

  async function startOrder() {
    const error = validateOrder(selectedSeconds, Number(amountText));
    if (error) { toast.error(error, { duration: 2500 }); return; }
    // A remembered price is for display only; an order opens at a price received now.
    if (!quote || quote.saved) return;
    // The stake leaves the real balance here; the window only opens once it has.
    const outcome = await startTrade({ amount, durationSeconds: seconds, market: market.id });
    if (!outcome.ok) { toast.error(outcome.message, { duration: 2500 }); return; }
    setOrderId(outcome.orderId);
    setOpenPrice(quote.price);
    setStartedAt(Date.now());
    setRemaining(seconds);
    setStage('trading');
  }

  const figures: Figure[] = [
    { label: 'Amount', value: `$ ${amount.toFixed(2)}` },
    { label: 'Open Price', value: formatPrice(openPrice) },
    { label: 'Fee', value: `$ ${formatAmount(FEE)}` },
    { label: 'Expected', value: `+ $${formatAmount(profit(amount, rateFor(seconds), FEE))}` },
    { label: 'Current price', value: quote ? `$${formatPrice(quote.price)}` : '—' },
    { label: 'Type', value: side === 'buy' ? 'Buy' : 'Sell' },
  ];

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <div className="trade-actions">
        <DialogTrigger asChild>
          <button type="button" className="trade-action trade-buy" onClick={(event) => { triggerRef.current = event.currentTarget; setSide('buy'); reset(); }}>
            <ArrowUpRight aria-hidden="true" />
            Buy
          </button>
        </DialogTrigger>
        <DialogTrigger asChild>
          <button type="button" className="trade-action trade-sell" onClick={(event) => { triggerRef.current = event.currentTarget; setSide('sell'); reset(); }}>
            <ArrowDownRight aria-hidden="true" />
            Sell
          </button>
        </DialogTrigger>
      </div>
      <DialogPortal>
        <DialogPrimitive.Overlay className="gt-theme gt-shade" />
        <div ref={hostRef} className="gt-theme gt-host">
          <div className="gt-viewport">
          <DialogPrimitive.Content
            className="gt-sheet"
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => { event.preventDefault(); triggerRef.current?.focus(); }}
            onEscapeKeyDown={(event) => { if (stage === 'trading') event.preventDefault(); }}
            onInteractOutside={(event) => { if (stage === 'trading') event.preventDefault(); }}
          >
            <DialogClose asChild>
              <button type="button" className="gt-grip" aria-label="Close window" disabled={stage === 'trading'}><span /></button>
            </DialogClose>
            <header className="gt-asset-header">
              <TetherGoldIcon />
              <div className="gt-asset-name">
                <DialogTitle asChild><h2>{assetTitle}</h2></DialogTitle>
                <DialogDescription asChild><p>{assetSymbol}</p></DialogDescription>
              </div>
              <div className="gt-asset-price">
                <p>{quote ? `$${price}` : <b role="status" aria-label="Loading price" className="gv-shimmer h-4 w-20" />}</p>
                <span className={quote && quote.change < 0 ? 'gt-change-negative' : undefined}>
                  {quote ? <><i aria-hidden="true" />{change}</> : <b aria-hidden="true" className="gv-shimmer h-3 w-12" />}
                </span>
              </div>
            </header>
            <div className="gt-divider" />
            <h3 className="gt-time-title">Time</h3>
            {stage === 'setup' && (
              <>
                <div role="radiogroup" aria-label="Time" className="gt-time-options">
                  {ORDER_DURATIONS.map((option) => (
                    <button
                      key={option.seconds}
                      type="button"
                      role="radio"
                      aria-checked={seconds === option.seconds}
                      onClick={() => setSeconds(option.seconds)}
                      className="gt-time-option"
                    >
                      <strong>{option.seconds} s</strong>
                      <span>Ror:{Math.round(option.rate * 100)}%</span>
                    </button>
                  ))}
                </div>
                <div className="gt-fee-row"><span>Transaction Fees:</span><span>$ {FEE.toFixed(2)}</span></div>
                <div className="gt-amount-control">
                  <button type="button" aria-label="Decrease amount" disabled={amount <= MIN_AMOUNT} onClick={() => setAmountText(String(clampAmount(amount - 1)))} className="gt-step"><Minus aria-hidden="true" /></button>
                  <input
                    aria-label="Amount"
                    inputMode="numeric"
                    value={amountText}
                    onTouchStart={(event) => { touchY.current = event.touches[0]?.clientY ?? 0; }}
                    onTouchEnd={(event) => {
                      const input = event.currentTarget;
                      const moved = Math.abs((event.changedTouches[0]?.clientY ?? 0) - touchY.current) > 8;
                      if (moved || document.activeElement === input) return;
                      event.preventDefault();
                      focusWithoutPan(input);
                    }}
                    onChange={(event) => setAmountText(event.target.value.replace(/\D/g, ''))}
                  />
                  <button type="button" aria-label="Increase amount" disabled={amount >= MAX_AMOUNT} onClick={() => setAmountText(String(clampAmount(amount + 1)))} className="gt-step"><Plus aria-hidden="true" /></button>
                </div>
                <div className="gt-available-row"><span>Available Balance:</span><span>{balance} USDT</span></div>
                <button type="button" className="gt-continue" onClick={startOrder} disabled={!quote || quote.saved}>Continue</button>
              </>
            )}
            {stage === 'trading' && (
              <>
                <div className="gt-timer-panel">
                  <div className="gt-timer-top">
                    <p role="timer" aria-label="Time remaining" className="gt-timer">{formatClock(remaining)}</p>
                    <p className="gt-total">{seconds} s</p>
                  </div>
                  <div role="progressbar" aria-label="Trade progress" aria-valuemin={0} aria-valuemax={seconds} aria-valuenow={seconds - remaining} className="gt-progress">
                    <div className="gt-progress-fill" style={{ width: `${seconds > 0 ? (remaining / seconds) * 100 : 0}%` }} />
                  </div>
                </div>
                <TradeFigures figures={figures} />
                <button type="button" disabled className="gt-continue gt-trading-button">Trading…</button>
              </>
            )}
            {stage === 'result' && (
              <>
                <div className="gt-profit-panel"><p aria-label="Profit" className="gt-profit">+${formatAmount(profit(amount, rateFor(seconds), FEE))}</p></div>
                <TradeFigures figures={figures} />
                <button type="button" className="gt-continue" onClick={() => changeOpen(false)}>Continue</button>
              </>
            )}
          </DialogPrimitive.Content>
          </div>
        </div>
      </DialogPortal>
    </Dialog>
  );
}
