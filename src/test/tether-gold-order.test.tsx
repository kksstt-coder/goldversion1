import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TetherGoldOrder } from '@/components/tether-gold-order';
import { TRADE_MARKETS } from '@/lib/trading-chart';

const mocks = vi.hoisted(() => ({ toast: vi.fn(), enabled: vi.fn(), quotes: {} as Record<string, { price: number; change: number; changeAmount: number; saved?: boolean }> }));
vi.mock('@/lib/use-binance-live-quotes', () => ({ useBinanceLiveQuotes: (enabled: boolean) => { mocks.enabled(enabled); return mocks.quotes; } }));

vi.mock('sonner', () => ({ toast: { error: mocks.toast } }));

beforeEach(() => {
  mocks.toast.mockClear();
  mocks.quotes = {
    XAUTUSD: { price: 3626.31, change: 0.05, changeAmount: 1.81 },
    BTCUSD: { price: 49415.99, change: -0.63, changeAmount: -313.2 },
    ETHUSD: { price: 1581.96, change: 0.01, changeAmount: 0.16 },
  };
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

function renderOrder() {
  render(<TetherGoldOrder market={TRADE_MARKETS[0]!} balance="500.00" />);
}
function prepareOrder(seconds = 120, amount = '3000') {
  fireEvent.click(screen.getByRole('radio', { name: new RegExp(`^${seconds} s `) }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Amount' }), { target: { value: amount } });
}
function openOrder(side: 'Buy' | 'Sell' = 'Buy') {
  fireEvent.click(screen.getByRole('button', { name: side }));
}

describe('golden countdown order window', () => {
  it('requests live prices before Buy or Sell is pressed', () => {
    renderOrder();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mocks.enabled).toHaveBeenLastCalledWith(true);
  });
  it('never shows a dash while the first price loads, and holds the order', () => {
    mocks.quotes = {};
    renderOrder(); openOrder();
    expect(screen.getByRole('dialog')).not.toHaveTextContent('—');
    expect(screen.getByRole('status', { name: 'Loading price' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });
  it('shows a remembered price but does not open an order on it', () => {
    mocks.quotes = { XAUTUSD: { price: 3600, change: 0.05, changeAmount: 1.8, saved: true } };
    renderOrder(); openOrder();
    expect(screen.getByRole('dialog')).toHaveTextContent('$3600.00');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });
  it('opens the supplied setup window from Buy', () => {
    renderOrder();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    openOrder();
    expect(screen.getByRole('dialog', { name: 'Tether Gold' })).toBeInTheDocument();
    expect(screen.getByText('XAUTUSDT')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });
  it('offers five times with none selected by default', () => {
    renderOrder();
    openOrder();
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getAllByRole('radio').every((radio) => radio.getAttribute('aria-checked') === 'false')).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: '600 s Ror:40%' }));
    expect(screen.getByRole('radio', { name: '120 s Ror:20%' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('radio', { name: '600 s Ror:40%' })).toHaveAttribute('aria-checked', 'true');
  });
  it('accepts an amount and adjusts it with the step buttons', () => {
    renderOrder();
    openOrder();
    const input = screen.getByRole('textbox', { name: 'Amount' });
    fireEvent.change(input, { target: { value: '25' } });
    fireEvent.click(screen.getByRole('button', { name: 'Increase amount' }));
    expect(input).toHaveValue('26');
    fireEvent.click(screen.getByRole('button', { name: 'Decrease amount' }));
    expect(input).toHaveValue('25');
  });
  it('captures the Binance open price and shows Buy during the countdown', () => {
    renderOrder();
    openOrder();
    prepareOrder();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('timer', { name: 'Time remaining' })).toHaveTextContent('02:00');
    expect(screen.getByText('Open Price').parentElement).toHaveTextContent('3626.31');
    expect(screen.getByText('Current price').parentElement).toHaveTextContent('$3626.31');
    expect(screen.getByText('Type').parentElement).toHaveTextContent('Buy');
  });
  it('shows the supplied result stage when the countdown finishes', () => {
    vi.useFakeTimers();
    renderOrder();
    openOrder();
    prepareOrder(60, '100');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    act(() => { vi.advanceTimersByTime(61_000); });
    expect(screen.getByLabelText('Profit')).toHaveTextContent('+$15');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });
  it('opens Sell and preserves Sell as the order type', () => {
    renderOrder();
    openOrder('Sell');
    prepareOrder();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Type').parentElement).toHaveTextContent('Sell');
  });
  it('shows only a toast when duration or amount is invalid', () => {
    renderOrder(); openOrder();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(mocks.toast).toHaveBeenLastCalledWith('Please select a trade duration.', { duration: 2500 });
    prepareOrder(60, '99');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(mocks.toast).toHaveBeenLastCalledWith('Minimum amount for 60s is $100.', { duration: 2500 });
    prepareOrder(60, '3001');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(mocks.toast).toHaveBeenLastCalledWith('Maximum amount for 60s is $3,000.', { duration: 2500 });
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });
  it('keeps countdown open until result and then allows closing', () => {
    vi.useFakeTimers(); renderOrder(); openOrder(); prepareOrder(60, '100');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('button', { name: 'Close window' })).toBeDisabled();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    fireEvent.pointerDown(document.body);
    expect(screen.getByRole('timer')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(61_000); });
    expect(screen.getByRole('button', { name: 'Close window' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    openOrder('Sell');
    expect(screen.getAllByRole('radio').every((radio) => radio.getAttribute('aria-checked') === 'false')).toBe(true);
  });
  it('accepts 600s amounts beyond the old seven-digit cap', () => {
    renderOrder(); openOrder(); prepareOrder(600, '10000000');
    expect(screen.getByRole('textbox', { name: 'Amount' })).toHaveValue('10000000');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('timer')).toHaveTextContent('10:00');
    expect(screen.getByText('Amount').parentElement).toHaveTextContent('10000000.00');
  });

});
