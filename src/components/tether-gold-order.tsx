import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogTitle,
  DialogDescription,
  DialogPortal,
} from "@/components/ui/dialog";

export interface GoldOrderSelection {
  symbol: "XAUTUSDT";
  side: "buy" | "sell";
  seconds: number;
  quantity: number;
}

interface TetherGoldOrderProps {
  onContinue?: (selection: GoldOrderSelection) => void;
}

/** Mount inside a sized, positioned container. The host handles real orders. */
export function TetherGoldOrder({ onContinue }: TetherGoldOrderProps) {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [seconds, setSeconds] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState("");
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  function continueOrder() {
    if (seconds === null) {
      setFeedback("Please select a time to continue.");
      return;
    }
    if (onContinue) {
      onContinue({ symbol: "XAUTUSDT", side, seconds, quantity });
    } else {
      setFeedback(`Demo ${side}: ${seconds} s · Quantity ${quantity}. No order placed.`);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setFeedback("");
      }}
    >
      <div className="trade-actions">
        <DialogTrigger asChild>
          <button
            type="button"
            className="trade-action trade-buy"
            onClick={(event) => {
              triggerRef.current = event.currentTarget;
              setSide("buy");
            }}
          >
            <ArrowUpRight aria-hidden="true" />
            Buy
          </button>
        </DialogTrigger>
        <DialogTrigger asChild>
          <button
            type="button"
            className="trade-action trade-sell"
            onClick={(event) => {
              triggerRef.current = event.currentTarget;
              setSide("sell");
            }}
          >
            <ArrowDownRight aria-hidden="true" />
            Sell
          </button>
        </DialogTrigger>
      </div>
      <DialogPortal>
        <DialogPrimitive.Overlay className="go-theme go-market-shade" />
        <div className="go-theme go-host">
          <DialogPrimitive.Content
            className="go-trade-sheet"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              triggerRef.current?.focus();
            }}
          >
            <DialogClose asChild>
              <button type="button" className="go-sheet-grip" aria-label="Close order">
                <span />
              </button>
            </DialogClose>
            <header className="go-asset-header">
              <svg
                className="go-gold-logo"
                viewBox="0 0 94 80"
                role="img"
                aria-label="Tether Gold logo"
              >
                <path fill="currentColor" d="M18 2h58l18 30-47 46L0 32z" />
                <path
                  className="go-logo-ink"
                  d="M27 14h40v8H51v9c13 .4 22 3.5 22 7.5S61.4 46 47 46 21 42.7 21 38.5 30 31.4 43 31v-9H27zM43 33c-10.8.4-18 2.5-18 5s9.8 4.5 22 4.5S69 40.5 69 38s-7.2-4.6-18-5v7h-8zm0 14h8v22h-8z"
                />
              </svg>
              <div className="go-asset-name">
                <DialogTitle asChild>
                  <h2>Tether Gold</h2>
                </DialogTitle>
                <DialogDescription asChild>
                  <p>XAUTUSDT</p>
                </DialogDescription>
              </div>
              <div className="go-asset-price">
                <p>$2504.3306</p>
                <span>
                  <i aria-hidden="true" />
                  0.07%
                </span>
              </div>
            </header>
            <div className="go-sheet-divider" />
            <h3 className="go-time-title">Time</h3>
            <div className="go-time-options" aria-label="Time options">
              {[
                { seconds: 60, rate: 15 },
                { seconds: 120, rate: 20 },
                { seconds: 180, rate: 25 },
                { seconds: 300, rate: 30 },
              ].map((option) => (
                <button
                  type="button"
                  className="go-time-option"
                  key={option.seconds}
                  aria-pressed={seconds === option.seconds}
                  onClick={() => {
                    setSeconds(option.seconds);
                    setFeedback("");
                  }}
                >
                  <strong>{option.seconds} s</strong>
                  <span>Ror:{option.rate}%</span>
                </button>
              ))}
            </div>
            <div className="go-fee-row">
              <span>Transaction Fees:</span>
              <span>$ 0.00</span>
            </div>
            <div className="go-quantity-control">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity === 1}
                onClick={() => {
                  setQuantity((value) => Math.max(1, value - 1));
                  setFeedback("");
                }}
              >
                −
              </button>
              <output aria-label="Quantity" aria-live="polite">
                {quantity}
              </output>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => {
                  setQuantity((value) => value + 1);
                  setFeedback("");
                }}
              >
                +
              </button>
            </div>
            <div className="go-available-row">
              <span>Available Balance:</span>
              <span>0.00 USDT</span>
            </div>
            <button type="button" className="go-continue-button" onClick={continueOrder}>
              Continue
            </button>
            {feedback && (
              <p className="go-order-feedback" role="status" aria-label="Order response">
                {feedback}
              </p>
            )}
          </DialogPrimitive.Content>
        </div>
      </DialogPortal>
    </Dialog>
  );
}
