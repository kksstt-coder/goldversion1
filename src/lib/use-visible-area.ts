import { useEffect, type RefObject } from 'react';

export interface VisibleArea { top: number; height: number }
type ViewportReading = Pick<VisualViewport, 'height' | 'offsetTop' | 'pageTop'>;

/**
 * The part of the screen the keyboard leaves visible, in fixed-position coordinates.
 * window.innerHeight is ignored on purpose: some in-app browsers shrink it with the
 * keyboard, and offsetTop can lag behind pageTop while the browser pans.
 */
export function visibleArea(viewport: ViewportReading, scrollY: number): VisibleArea {
  return { top: Math.max(0, viewport.offsetTop, viewport.pageTop - scrollY), height: viewport.height };
}

/** Keeps `--gt-visible-top/height` on the element equal to the visible area while enabled. */
export function useVisibleArea(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!enabled || !viewport) return;
    const pageScroll = window.scrollY;
    let last: VisibleArea = { top: -1, height: -1 };
    let frame = 0;
    // Read every frame: imToken's browser does not always fire viewport events for its pan.
    const follow = () => {
      frame = window.requestAnimationFrame(follow);
      const element = ref.current;
      if (!element) return;
      const next = visibleArea(viewport, window.scrollY);
      const resized = next.height !== last.height;
      if (!resized && next.top === last.top && window.scrollY === pageScroll) return;
      element.style.setProperty('--gt-visible-top', `${next.top}px`);
      element.style.setProperty('--gt-visible-height', `${next.height}px`);
      if (last.height >= 0 && (resized || window.scrollY !== pageScroll)) window.scrollTo(0, pageScroll);
      last = next;
      const input = document.activeElement;
      const sheet = input instanceof HTMLInputElement ? input.closest('[role="dialog"]') : null;
      // Amount and Continue are the last rows, so the end of the sheet shows both.
      if (resized && sheet && element.contains(sheet)) sheet.scrollTop = sheet.scrollHeight;
    };
    follow();
    return () => window.cancelAnimationFrame(frame);
  }, [enabled, ref]);
}

/**
 * Focuses an input from a tap without iOS panning the page: iOS sees it above the
 * screen at focus time, so it has nothing to scroll into view.
 */
export function focusWithoutPan(input: HTMLInputElement) {
  input.style.transform = 'translateY(-2000px)';
  input.focus({ preventScroll: true });
  window.requestAnimationFrame(() => { input.style.transform = ''; });
}
