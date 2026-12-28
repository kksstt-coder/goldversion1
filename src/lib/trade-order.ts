export const ORDER_DURATIONS = [
  { seconds: 60, rate: 0.15, min: 100, max: 3_000 },
  { seconds: 120, rate: 0.2, min: 3_000, max: 20_000 },
  { seconds: 180, rate: 0.25, min: 20_000, max: 50_000 },
  { seconds: 300, rate: 0.3, min: 50_000, max: 100_000 },
  { seconds: 600, rate: 0.4, min: 100_000, max: Infinity },
] as const;
export const DEFAULT_DURATION = 120;
export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = Number.MAX_SAFE_INTEGER;
export const FEE = 0;
export const AVAILABLE_BALANCE = 0;
export type OrderSide = 'buy' | 'sell';

export function validateOrder(seconds: number | null, amount: number): string | null {
  const option = ORDER_DURATIONS.find((item) => item.seconds === seconds);
  if (!option) return 'Please select a trade duration.';
  if (!Number.isFinite(amount) || amount < option.min) return `Minimum amount for ${seconds}s is $${option.min.toLocaleString('en-US')}.`;
  if (amount > option.max) return `Maximum amount for ${seconds}s is $${option.max.toLocaleString('en-US')}.`;
  if (!Number.isSafeInteger(amount)) return 'Please enter a valid whole-dollar amount.';
  return null;
}

export function rateFor(seconds: number): number {
  return ORDER_DURATIONS.find((option) => option.seconds === seconds)?.rate ?? 0;
}

export function clampAmount(amount: number | undefined): number {
  if (amount === undefined || !Number.isFinite(amount)) return MIN_AMOUNT;
  return Math.min(MAX_AMOUNT, Math.max(MIN_AMOUNT, Math.floor(amount)));
}

export function expectedReturn(amount: number, returnRate: number): number {
  return Math.round(amount * (1 + returnRate) * 100) / 100;
}

export function profit(amount: number, returnRate: number, fee = 0): number {
  return Math.round((amount * returnRate - fee) * 100) / 100;
}

export function secondsLeft(startMs: number, nowMs: number, durationSeconds: number): number {
  const elapsed = Math.floor((nowMs - startMs) / 1000);
  return Math.min(durationSeconds, Math.max(0, durationSeconds - elapsed));
}

export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatAmount(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

/** Binance's three selected markets all use two decimal places in this window. */
export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value) || value <= 0) return '—';
  return value.toFixed(2);
}

export function formatChange(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  return `${value.toFixed(2)}%`;
}
