import type { ReactNode } from 'react';
import type { DataProvenance, DataState } from '../contracts';
import { Loading } from '../primitives/Feedback';
import { Provenance, SourceError, Unavailable } from '../parts/DataHonesty';
import { EmptyState } from '../parts/DataParts';

const SERIES_VARS = [
  'var(--sfnxt-chart-1)',
  'var(--sfnxt-chart-2)',
  'var(--sfnxt-chart-3)',
  'var(--sfnxt-chart-4)',
  'var(--sfnxt-chart-5)',
  'var(--sfnxt-chart-6)',
];

export interface ChartFrameProps {
  title: string;
  subtitle?: string;
  state?: DataState;
  provenance?: DataProvenance;
  errorSource?: string;
  unavailableReason?: string;
  onRetry?: () => void;
  children: ReactNode;
  className?: string;
}

export function ChartFrame({
  title,
  subtitle,
  state = 'ready',
  provenance,
  errorSource = 'analytics service',
  unavailableReason = 'Chart series unavailable',
  onRetry,
  children,
  className,
}: ChartFrameProps) {
  return (
    <section className={['sf-chart-frame', className].filter(Boolean).join(' ')} aria-label={title}>
      <div className="sf-chart-frame__head">
        <div>
          <h4 className="sf-chart-frame__title">{title}</h4>
          {subtitle ? <p className="sf-chart-frame__sub">{subtitle}</p> : null}
        </div>
        {provenance ? <Provenance provenance={provenance} /> : null}
      </div>

      {state === 'loading' ? (
        <Loading elapsedMs={700} layout="known" label={`Loading ${title}`} />
      ) : state === 'error' ? (
        <SourceError source={errorSource} onRetry={onRetry} />
      ) : state === 'unavailable' ? (
        <Unavailable reason={unavailableReason} />
      ) : state === 'empty' ? (
        <EmptyState heading="No data points" body="Data will render once metrics are recorded." />
      ) : (
        children
      )}
    </section>
  );
}

export interface BarDatum {
  label: string;
  value: number;
  formatted?: string;
}

export interface BarChartProps {
  data: BarDatum[];
  orientation?: 'horizontal' | 'vertical';
  ariaLabel?: string;
}

export function BarChart({
  data,
  orientation = 'horizontal',
  ariaLabel = 'Bar chart',
}: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  if (orientation === 'vertical') {
    return (
      <div className="sf-barchart--vertical" role="img" aria-label={ariaLabel}>
        {data.map((d, idx) => {
          const pct = Math.max(4, Math.round((d.value / max) * 100));
          return (
            <div key={d.label} className="sf-barchart__vcol">
              <span className="sf-barchart__val">{d.formatted ?? d.value}</span>
              <div className="sf-barchart__vbar-wrap">
                <div
                  className="sf-barchart__vbar"
                  style={{
                    height: `${pct}%`,
                    background: SERIES_VARS[idx % SERIES_VARS.length],
                  }}
                />
              </div>
              <span className="sf-barchart__vlabel">{d.label}</span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="sf-barchart" role="img" aria-label={ariaLabel}>
      {data.map((d, idx) => {
        const pct = Math.max(2, Math.round((d.value / max) * 100));
        return (
          <div key={d.label} className="sf-barchart__row">
            <span className="sf-barchart__label">{d.label}</span>
            <div className="sf-barchart__track">
              <div
                className="sf-barchart__fill"
                style={{
                  width: `${pct}%`,
                  background: SERIES_VARS[idx % SERIES_VARS.length],
                }}
              />
            </div>
            <span className="sf-barchart__val">{d.formatted ?? d.value}</span>
          </div>
        );
      })}
    </div>
  );
}

export interface LineSeries {
  name: string;
  values: number[];
}

export interface LineChartProps {
  labels: string[];
  series: LineSeries[];
  ariaLabel?: string;
}

export function LineChart({ labels, series, ariaLabel = 'Line chart' }: LineChartProps) {
  const width = 420;
  const height = 140;
  const padX = 24;
  const padY = 14;
  const allValues = series.flatMap((s) => s.values);
  const max = Math.max(...allValues, 1);
  const min = Math.min(...allValues, 0);
  const span = Math.max(max - min, 1);
  const stepX = labels.length > 1 ? (width - padX * 2) / (labels.length - 1) : 0;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height + 20}`}
        className="sf-linechart__svg"
        role="img"
        aria-label={ariaLabel}
      >
        {[0, 0.5, 1].map((t) => {
          const y = padY + (height - padY * 2) * t;
          return <line key={t} x1={padX} y1={y} x2={width - padX} y2={y} className="sf-linechart__grid" />;
        })}
        {series.map((s, sIdx) => {
          const points = s.values
            .map((v, i) => {
              const x = padX + i * stepX;
              const y = padY + (height - padY * 2) * (1 - (v - min) / span);
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polyline
              key={s.name}
              fill="none"
              stroke={SERIES_VARS[sIdx % SERIES_VARS.length]}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          );
        })}
        {labels.map((lbl, i) => (
          <text
            key={lbl}
            x={padX + i * stepX}
            y={height + 12}
            textAnchor="middle"
            className="sf-linechart__axis"
          >
            {lbl}
          </text>
        ))}
      </svg>
      {series.length > 1 ? (
        <div className="sf-chart-legend">
          {series.map((s, idx) => (
            <span key={s.name} className="sf-chart-legend__item">
              <span
                className="sf-chart-legend__dot"
                style={{ background: SERIES_VARS[idx % SERIES_VARS.length] }}
              />
              {s.name}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export interface DonutSlice {
  label: string;
  value: number;
}

export interface DonutProps {
  slices: DonutSlice[];
  centerValue?: string;
  centerLabel?: string;
  ariaLabel?: string;
}

export function Donut({
  slices,
  centerValue,
  centerLabel,
  ariaLabel = 'Donut chart',
}: DonutProps) {
  const total = Math.max(
    slices.reduce((sum, s) => sum + s.value, 0),
    1,
  );
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="sf-donut">
      <svg width="120" height="120" viewBox="0 0 120 120" className="sf-donut__svg" role="img" aria-label={ariaLabel}>
        {slices.slice(0, 5).map((slice, idx) => {
          const frac = slice.value / total;
          const dash = frac * circumference;
          const dashOffset = -offset;
          offset += dash;
          return (
            <circle
              key={slice.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={SERIES_VARS[idx % SERIES_VARS.length]}
              strokeWidth="14"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 60 60)"
            />
          );
        })}
        {centerValue ? (
          <text x="60" y="58" textAnchor="middle" className="sf-donut__center-val">
            {centerValue}
          </text>
        ) : null}
        {centerLabel ? (
          <text x="60" y="72" textAnchor="middle" className="sf-donut__center-lbl">
            {centerLabel}
          </text>
        ) : null}
      </svg>

      <div className="sf-donut__legend">
        {slices.slice(0, 5).map((slice, idx) => (
          <div key={slice.label} className="sf-donut__row">
            <span className="sf-donut__name">
              <span
                className="sf-chart-legend__dot"
                style={{ background: SERIES_VARS[idx % SERIES_VARS.length] }}
              />
              {slice.label}
            </span>
            <span className="sf-donut__val">{slice.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface SparklineProps {
  values: number[];
  width?: number;
  height?: number;
  ariaLabel?: string;
}

export function Sparkline({
  values,
  width = 84,
  height = 24,
  ariaLabel = 'Sparkline trend',
}: SparklineProps) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = Math.max(max - min, 1);
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  const points = values
    .map((v, i) => `${(i * step).toFixed(1)},${(height - ((v - min) / span) * (height - 4) - 2).toFixed(1)}`)
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="sf-sparkline" role="img" aria-label={ariaLabel}>
      <polyline
        fill="none"
        stroke="var(--sfnxt-chart-1)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export interface WaterfallSpan {
  id: string;
  label: string;
  startMs: number;
  durationMs: number;
  tone?: 'default' | 'success' | 'warning' | 'risk';
}

export interface WaterfallProps {
  spans: WaterfallSpan[];
  totalMs?: number;
  ariaLabel?: string;
}

export function Waterfall({ spans, totalMs, ariaLabel = 'Execution waterfall' }: WaterfallProps) {
  const computedTotal =
    totalMs ?? Math.max(...spans.map((s) => s.startMs + s.durationMs), 1);

  return (
    <div className="sf-waterfall" role="img" aria-label={ariaLabel}>
      {spans.map((span) => {
        const leftPct = (span.startMs / computedTotal) * 100;
        const widthPct = Math.max(2, (span.durationMs / computedTotal) * 100);
        return (
          <div key={span.id} className="sf-waterfall__row">
            <span className="sf-waterfall__name" title={span.label}>
              {span.label}
            </span>
            <div className="sf-waterfall__track">
              <div
                className="sf-waterfall__span"
                data-tone={span.tone}
                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
              />
            </div>
            <span className="sf-waterfall__ms">{span.durationMs}ms</span>
          </div>
        );
      })}
    </div>
  );
}
