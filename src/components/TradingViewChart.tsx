import { useEffect, useRef, useState } from 'react';
import { chartConfig, INTERVALS, type ChartStyle } from '@/lib/trading-chart';
export function TradingViewChart({ symbol, interval, style }: { symbol: string; interval: keyof typeof INTERVALS; style: ChartStyle }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    setFailed(false);
    const container = document.createElement('div');
    container.className = 'tradingview-widget-container';
    container.style.cssText = 'height:100%;width:100%';
    const widget = document.createElement('div');
    widget.className = 'tradingview-widget-container__widget';
    widget.style.cssText = 'height:100%;width:100%';
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    script.textContent = JSON.stringify(chartConfig(symbol, interval, style));
    script.onerror = () => setFailed(true);
    container.append(widget, script);
    host.replaceChildren(container);
    return () => { script.onerror = null; container.remove(); };
  }, [symbol, interval, style, attempt]);
  return <section className="trade-chart" aria-label="Live TradingView chart">
    <div ref={ref} className="trade-live-chart" data-testid="tradingview-chart" data-symbol={symbol} data-interval={INTERVALS[interval]} data-style={style} />
    {failed && <p role="alert" className="px-3 py-2 text-xs text-muted-foreground">Chart could not load. <button onClick={() => setAttempt((n) => n + 1)} className="text-primary">Retry chart</button></p>}
  </section>;
}
