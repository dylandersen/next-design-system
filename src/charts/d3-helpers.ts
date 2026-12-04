import { useEffect, useState, type RefObject } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal } from 'd3-sankey';

export { d3, sankey, sankeyLinkHorizontal };

export const CHART_SERIES_TOKENS = [
  'var(--sfnxt-chart-1)',
  'var(--sfnxt-chart-2)',
  'var(--sfnxt-chart-3)',
  'var(--sfnxt-chart-4)',
  'var(--sfnxt-chart-5)',
  'var(--sfnxt-chart-6)',
  'var(--sfnxt-chart-7)',
  'var(--sfnxt-chart-8)',
] as const;

export type ChartTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export const CHART_TONE_TOKENS: Record<ChartTone, string> = {
  neutral: 'var(--text-secondary)',
  info: 'var(--accent-info)',
  success: 'var(--status-success)',
  warning: 'var(--status-warning)',
  danger: 'var(--sfnxt-risk)',
};

export function getSeriesToken(index: number): string {
  return CHART_SERIES_TOKENS[((index % CHART_SERIES_TOKENS.length) + CHART_SERIES_TOKENS.length) % CHART_SERIES_TOKENS.length];
}

export function formatCompactNumber(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function useContainerWidth(ref: RefObject<HTMLElement | null>, fallback = 560): number {
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 40) setWidth(Math.round(w));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return width;
}
