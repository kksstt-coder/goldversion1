import { describe, expect, it } from 'vitest';
import { visibleArea } from '@/lib/use-visible-area';

describe('area left visible by the phone keyboard', () => {
  it('follows the browser pan', () => {
    expect(visibleArea({ height: 390, offsetTop: 370, pageTop: 470 }, 100)).toEqual({ top: 370, height: 390 });
  });
  it('still finds the pan when offsetTop is stale', () => {
    expect(visibleArea({ height: 390, offsetTop: 0, pageTop: 470 }, 100)).toEqual({ top: 370, height: 390 });
  });
  it('never places the window above the screen', () => {
    expect(visibleArea({ height: 390, offsetTop: -20, pageTop: 80 }, 100)).toEqual({ top: 0, height: 390 });
  });
});
