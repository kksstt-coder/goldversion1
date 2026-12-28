import { describe, expect, it } from 'vitest';
import { clampAmount, expectedReturn, formatAmount, formatClock, formatPrice, profit, rateFor, secondsLeft, validateOrder } from '@/lib/trade-order';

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
    expect(clampAmount(10_000_000)).toBe(10_000_000);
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


describe('duration amount rules', () => {
  it.each([[60, 100, 3000], [120, 3000, 20000], [180, 20000, 50000], [300, 50000, 100000]])('enforces %ss inclusive limits', (seconds, min, max) => {
    expect(validateOrder(seconds, min)).toBeNull();
    expect(validateOrder(seconds, max)).toBeNull();
    expect(validateOrder(seconds, min - 1)).toBe(`Minimum amount for ${seconds}s is $${min.toLocaleString('en-US')}.`);
    expect(validateOrder(seconds, max + 1)).toBe(`Maximum amount for ${seconds}s is $${max.toLocaleString('en-US')}.`);
  });
  it('requires 600s minimum with no business maximum', () => {
    expect(validateOrder(600, 99999)).toBe('Minimum amount for 600s is $100,000.');
    expect(validateOrder(600, 100000)).toBeNull();
    expect(validateOrder(600, 100000000000)).toBeNull();
  });
  it('requires an explicit duration', () => { expect(validateOrder(null, 100)).toBe('Please select a trade duration.'); });
});
