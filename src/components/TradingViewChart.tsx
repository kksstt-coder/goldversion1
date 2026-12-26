import { useEffect, useRef, useState } from 'react';
import { chartConfig, quoteConfig, INTERVALS, type ChartStyle } from '@/lib/trading-chart';

/** Builds a TradingView embed inside host; call only from an effect. Returns its cleanup. */
function mountWidget(host: HTMLElement, widgetName: string, config: object, onError: () => void) {
  const container = document.createElement('div');
  container.className = 'tradingview-widget-container';
  container.style.cssText = 'height:100%;width:100%';
  const widget = document.createElement('div');
  widget.className = 'tradingview-widget-container__widget';
  widget.style.cssText = 'height:100%;width:100%';
  const script = document.createElement('script');
  script.src = `https://s3.tradingview.com/external-embedding/embed-widget-${widgetName}.js`;
  script.async = true;
  script.textContent = JSON.stringify(config);
  script.onerror = onError;
  container.append(widget, script);
  host.replaceChildren(container);
  return () => { script.onerror = null; container.remove(); };
}

export function TradingViewChart({ symbol, interval, style }: { symbol: string; interval: keyof typeof INTERVALS; style: ChartStyle }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    setFailed(false);
    return mountWidget(host, 'advanced-chart', chartConfig(symbol, interval, style), () => setFailed(true));
  }, [symbol, interval, style, attempt]);
  return <section className="trade-chart" aria-label="Live TradingView chart">
    <div ref={ref} className="trade-live-chart" data-testid="tradingview-chart" data-symbol={symbol} data-interval={INTERVALS[interval]} data-style={style} />
    {failed && <p role="alert" className="px-3 py-2 text-xs text-muted-foreground">Chart could not load. <button onClick={() => setAttempt((n) => n + 1)} className="text-primary">Retry chart</button></p>}
  </section>;
}

/** Streaming price and daily change for the selected market, drawn by TradingView. */
export function TradingViewQuote({ symbol }: { symbol: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    setFailed(false);
    return mountWidget(host, 'single-quote', quoteConfig(symbol), () => setFailed(true));
  }, [symbol]);
  return <section className="trade-quote" aria-label="Live price">
    <div ref={ref} className="trade-live-quote" data-testid="tradingview-quote" data-symbol={symbol} />
    {failed && <p role="alert" className="text-xs text-muted-foreground">Live price could not load.</p>}
  </section>;
}
