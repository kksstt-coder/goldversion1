export const ORDER_DURATIONS = [
  { seconds: 60, rate: 0.15 },
  { seconds: 120, rate: 0.2 },
  { seconds: 180, rate: 0.25 },
  { seconds: 300, rate: 0.3 },
  { seconds: 600, rate: 0.4 },
] as const;
export const DEFAULT_DURATION = 120;
export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = 9_999_999;
export const FEE = 0;
export const AVAILABLE_BALANCE = 0;
export type OrderSide = 'buy' | 'sell';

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
