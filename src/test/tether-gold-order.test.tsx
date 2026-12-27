import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TetherGoldOrder } from '@/components/tether-gold-order';
import { TRADE_MARKETS } from '@/lib/trading-chart';

const mocks = vi.hoisted(() => ({ quotes: {} as Record<string, { price: number; change: number; changeAmount: number }> }));
vi.mock('@/lib/use-binance-live-quotes', () => ({ useBinanceLiveQuotes: () => mocks.quotes }));

beforeEach(() => {
  mocks.quotes = {
    XAUTUSD: { price: 3626.31, change: 0.05, changeAmount: 1.81 },
    BTCUSD: { price: 49415.99, change: -0.63, changeAmount: -313.2 },
    ETHUSD: { price: 1581.96, change: 0.01, changeAmount: 0.16 },
  };
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

function renderOrder() {
  render(<TetherGoldOrder market={TRADE_MARKETS[0]!} />);
}
function openOrder(side: 'Buy' | 'Sell' = 'Buy') {
  fireEvent.click(screen.getByRole('button', { name: side }));
}

describe('golden countdown order window', () => {
  it('opens the supplied setup window from Buy', () => {
    renderOrder();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    openOrder();
    expect(screen.getByRole('dialog', { name: 'Tether Gold' })).toBeInTheDocument();
    expect(screen.getByText('XAUTUSDT')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });
  it('offers five times with 120 seconds selected by default', () => {
    renderOrder();
    openOrder();
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('radio', { name: '120 s Ror:20%' })).toHaveAttribute('aria-checked', 'true');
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
    fireEvent.click(screen.getByRole('radio', { name: '60 s Ror:15%' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    act(() => { vi.advanceTimersByTime(61_000); });
    expect(screen.getByLabelText('Profit')).toHaveTextContent('+$0.15');
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });
  it('opens Sell and preserves Sell as the order type', () => {
    renderOrder();
    openOrder('Sell');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Type').parentElement).toHaveTextContent('Sell');
  });
});
