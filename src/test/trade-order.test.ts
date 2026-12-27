import { describe, expect, it } from 'vitest';
import { clampAmount, expectedReturn, formatAmount, formatClock, formatPrice, profit, rateFor, secondsLeft } from '@/lib/trade-order';

describe('trade countdown maths', () => {
  it('pays the five supplied rates', () => {
    expect([60, 120, 180, 300, 600].map(rateFor)).toEqual([0.15, 0.2, 0.25, 0.3, 0.4]);
  });
  it('calculates the supplied profit and return', () => {
    expect(expectedReturn(1, 0.2)).toBe(1.2);
    expect(formatAmount(profit(80_000, rateFor(180), 0))).toBe('20000');
    expect(formatAmount(profit(1, 0.2, 0))).toBe('0.20');
  });
  it('keeps amounts within the supplied limits', () => {
    expect(clampAmount(0)).toBe(1);
    expect(clampAmount(undefined)).toBe(1);
    expect(clampAmount(80_000)).toBe(80_000);
    expect(clampAmount(10_000_000)).toBe(9_999_999);
  });
  it('counts down to zero without going negative', () => {
    expect(formatClock(secondsLeft(0, 2_000, 120))).toBe('01:58');
    expect(secondsLeft(0, 120_000, 120)).toBe(0);
    expect(secondsLeft(0, 500_000, 120)).toBe(0);
  });
  it('shows only two decimals and never invents a missing price', () => {
    expect(formatPrice(3626.31000000)).toBe('3626.31');
    expect(formatPrice(undefined)).toBe('—');
    expect(formatPrice(0)).toBe('—');
  });
});
