import { useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { sankey as d3Sankey, sankeyLinkHorizontal } from 'd3-sankey';
import {
  formatCompactNumber,
  getSeriesToken,
  useContainerWidth,
} from './d3-helpers';

/* ==========================================================================
   Shared Series & Legend Types
   ========================================================================== */
export interface D3SeriesDatum {
  x: string;
  y: number;
}

export interface D3Series {
  id: string;
  label: string;
  data: D3SeriesDatum[];
  seriesIndex?: number;
}

/* ==========================================================================
   1. D3LineChart (Multi-series line chart with crosshair & legend toggles)
   ========================================================================== */
export interface D3LineChartProps {
  series: D3Series[];
  height?: number;
  curve?: 'monotone' | 'linear' | 'step';
  showPoints?: boolean;
  showGrid?: boolean;
  targetValue?: number;
  targetLabel?: string;
  valueFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3LineChart({
  series,
  height = 240,
  curve = 'monotone',
  showPoints = true,
  showGrid = true,
  targetValue,
  targetLabel,
  valueFormatter = formatCompactNumber,
  ariaLabel = 'Line chart',
  className,
}: D3LineChartProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const visibleSeries = useMemo(
    () => series.filter((s) => !hiddenIds.has(s.id)),
    [series, hiddenIds],
  );

  const categories = useMemo(() => {
    const first = series[0]?.data ?? [];
    return first.map((d) => d.x);
  }, [series]);

  const margin = { top: 18, right: 20, bottom: 32, left: 48 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(80, height - margin.top - margin.bottom);

  const { xScale, yScale, yTicks, paths } = useMemo(() => {
    const xS = d3.scalePoint<string>().domain(categories).range([0, innerW]).padding(0.15);
    const allVals = visibleSeries.flatMap((s) => s.data.map((d) => d.y));
    if (targetValue !== undefined) allVals.push(targetValue);
    const minVal = Math.min(0, ...(allVals.length ? allVals : [0]));
    const maxVal = Math.max(1, ...(allVals.length ? allVals : [1])) * 1.1;
    const yS = d3.scaleLinear().domain([minVal, maxVal]).nice().range([innerH, 0]);

    const curveFactory =
      curve === 'linear'
        ? d3.curveLinear
        : curve === 'step'
          ? d3.curveStepAfter
          : d3.curveMonotoneX;

    const lineGen = d3
      .line<D3SeriesDatum>()
      .x((d) => xS(d.x) ?? 0)
      .y((d) => yS(d.y))
      .curve(curveFactory);

    return {
      xScale: xS,
      yScale: yS,
      yTicks: yS.ticks(4),
      paths: visibleSeries.map((s, idx) => ({
        series: s,
        color: getSeriesToken(s.seriesIndex ?? idx),
        d: lineGen(s.data) ?? '',
      })),
    };
  }, [categories, visibleSeries, innerW, innerH, curve, targetValue]);

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (series.length - next.size > 1) next.add(id);
      return next;
    });
  };

  const hoveredX = hoverIdx !== null ? categories[hoverIdx] : null;
  const hoveredPos = hoveredX ? xScale(hoveredX) ?? 0 : 0;

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-legend" role="group" aria-label="Toggle series">
          {series.map((s, idx) => {
            const hidden = hiddenIds.has(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className="sf-d3-legend__btn"
                data-hidden={hidden ? 'true' : undefined}
                aria-pressed={!hidden}
                onClick={() => toggleSeries(s.id)}
              >
                <span className="sf-d3-swatch" style={{ background: getSeriesToken(s.seriesIndex ?? idx) }} />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
        {hoveredX ? (
          <div className="sf-d3-readout" role="status">
            <strong>{hoveredX}</strong>
            {paths.map(({ series: s, color }) => {
              const pt = s.data[hoverIdx ?? 0];
              return pt ? (
                <span key={s.id} className="sf-d3-readout__item">
                  <span className="sf-d3-swatch" style={{ background: color }} />
                  {s.label}: <span className="sf-d3-mono">{valueFormatter(pt.y)}</span>
                </span>
              ) : null;
            })}
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {showGrid
            ? yTicks.map((t) => (
                <g key={t} transform={`translate(0,${yScale(t)})`}>
                  <line className="sf-d3-grid" x1={0} x2={innerW} y1={0} y2={0} />
                  <text className="sf-d3-tick" x={-8} y={4} textAnchor="end">
                    {valueFormatter(t)}
                  </text>
                </g>
              ))
            : null}

          {targetValue !== undefined ? (
            <g transform={`translate(0,${yScale(targetValue)})`}>
              <line className="sf-d3-target" x1={0} x2={innerW} y1={0} y2={0} />
              {targetLabel ? (
                <text className="sf-d3-target-label" x={innerW} y={-5} textAnchor="end">
                  {targetLabel}
                </text>
              ) : null}
            </g>
          ) : null}

          {categories.map((cat, idx) => (
            <text
              key={cat}
              className="sf-d3-tick"
              x={xScale(cat) ?? 0}
              y={innerH + 20}
              textAnchor="middle"
              data-active={hoverIdx === idx ? 'true' : undefined}
            >
              {cat}
            </text>
          ))}

          {hoveredX !== null ? (
            <line
              className="sf-d3-crosshair"
              x1={hoveredPos}
              x2={hoveredPos}
              y1={0}
              y2={innerH}
            />
          ) : null}

          {paths.map(({ series: s, color, d }) => (
            <g key={s.id}>
              <path d={d} fill="none" stroke={color} strokeWidth={2.25} strokeLinecap="round" />
              {showPoints
                ? s.data.map((pt, idx) => (
                    <circle
                      key={pt.x}
                      cx={xScale(pt.x) ?? 0}
                      cy={yScale(pt.y)}
                      r={hoverIdx === idx ? 5 : 3}
                      fill={color}
                      className="sf-d3-point"
                    />
                  ))
                : null}
            </g>
          ))}

          {/* Invisible hover columns for crisp snapping */}
          {categories.map((cat, idx) => {
            const cx = xScale(cat) ?? 0;
            const colW = categories.length > 1 ? innerW / categories.length : innerW;
            return (
              <rect
                key={cat}
                x={Math.max(0, cx - colW / 2)}
                y={0}
                width={colW}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   2. D3AreaChart (Stacked or Overlapping Area Chart with d3.stack + d3.area)
   ========================================================================== */
export interface D3AreaChartProps {
  series: D3Series[];
  height?: number;
  stacked?: boolean;
  valueFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3AreaChart({
  series,
  height = 240,
  stacked = true,
  valueFormatter = formatCompactNumber,
  ariaLabel = 'Area chart',
  className,
}: D3AreaChartProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const categories = useMemo(() => (series[0]?.data ?? []).map((d) => d.x), [series]);
  const margin = { top: 18, right: 20, bottom: 32, left: 48 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(80, height - margin.top - margin.bottom);

  const computed = useMemo(() => {
    const xScale = d3.scalePoint<string>().domain(categories).range([0, innerW]).padding(0.1);
    const keys = series.map((s) => s.id);

    if (stacked && series.length > 0) {
      const rows = categories.map((x, idx) => {
        const rec: Record<string, number> = {};
        for (const s of series) rec[s.id] = s.data[idx]?.y ?? 0;
        return rec;
      });
      const stackGen = d3.stack<Record<string, number>>().keys(keys);
      const layers = stackGen(rows);
      const maxY = d3.max(layers, (layer) => d3.max(layer, (d) => d[1])) ?? 1;
      const yScale = d3.scaleLinear().domain([0, maxY * 1.1]).nice().range([innerH, 0]);
      const areaGen = d3
        .area<d3.SeriesPoint<Record<string, number>>>()
        .x((_, i) => xScale(categories[i] ?? '') ?? 0)
        .y0((d) => yScale(d[0]))
        .y1((d) => yScale(d[1]))
        .curve(d3.curveMonotoneX);
      const lineGen = d3
        .line<d3.SeriesPoint<Record<string, number>>>()
        .x((_, i) => xScale(categories[i] ?? '') ?? 0)
        .y((d) => yScale(d[1]))
        .curve(d3.curveMonotoneX);

      return {
        xScale,
        yScale,
        yTicks: yScale.ticks(4),
        layers: layers.map((layer, idx) => ({
          series: series[idx],
          color: getSeriesToken(series[idx]?.seriesIndex ?? idx),
          areaD: areaGen(layer) ?? '',
          lineD: lineGen(layer) ?? '',
        })),
      };
    }

    const maxY = d3.max(series.flatMap((s) => s.data.map((d) => d.y))) ?? 1;
    const yScale = d3.scaleLinear().domain([0, maxY * 1.1]).nice().range([innerH, 0]);
    const areaGen = d3
      .area<D3SeriesDatum>()
      .x((d) => xScale(d.x) ?? 0)
      .y0(innerH)
      .y1((d) => yScale(d.y))
      .curve(d3.curveMonotoneX);
    const lineGen = d3
      .line<D3SeriesDatum>()
      .x((d) => xScale(d.x) ?? 0)
      .y((d) => yScale(d.y))
      .curve(d3.curveMonotoneX);

    return {
      xScale,
      yScale,
      yTicks: yScale.ticks(4),
      layers: series.map((s, idx) => ({
        series: s,
        color: getSeriesToken(s.seriesIndex ?? idx),
        areaD: areaGen(s.data) ?? '',
        lineD: lineGen(s.data) ?? '',
      })),
    };
  }, [series, categories, innerW, innerH, stacked]);

  const hoveredX = hoverIdx !== null ? categories[hoverIdx] : null;

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-legend">
          {computed.layers.map(({ series: s, color }) => (
            <span key={s.id} className="sf-d3-legend__static">
              <span className="sf-d3-swatch" style={{ background: color }} />
              {s.label}
            </span>
          ))}
        </div>
        {hoveredX ? (
          <div className="sf-d3-readout" role="status">
            <strong>{hoveredX}</strong>
            {computed.layers.map(({ series: s, color }) => (
              <span key={s.id} className="sf-d3-readout__item">
                <span className="sf-d3-swatch" style={{ background: color }} />
                {s.label}: <span className="sf-d3-mono">{valueFormatter(s.data[hoverIdx ?? 0]?.y ?? 0)}</span>
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {computed.yTicks.map((t) => (
            <g key={t} transform={`translate(0,${computed.yScale(t)})`}>
              <line className="sf-d3-grid" x1={0} x2={innerW} y1={0} y2={0} />
              <text className="sf-d3-tick" x={-8} y={4} textAnchor="end">
                {valueFormatter(t)}
              </text>
            </g>
          ))}

          {computed.layers.map(({ series: s, color, areaD, lineD }) => (
            <g key={s.id}>
              <path d={areaD} fill={color} fillOpacity={stacked ? 0.24 : 0.16} />
              <path d={lineD} fill="none" stroke={color} strokeWidth={2} />
            </g>
          ))}

          {hoveredX !== null ? (
            <line
              className="sf-d3-crosshair"
              x1={computed.xScale(hoveredX) ?? 0}
              x2={computed.xScale(hoveredX) ?? 0}
              y1={0}
              y2={innerH}
            />
          ) : null}

          {categories.map((cat, idx) => {
            const cx = computed.xScale(cat) ?? 0;
            const colW = categories.length > 1 ? innerW / categories.length : innerW;
            return (
              <g key={cat}>
                <text
                  className="sf-d3-tick"
                  x={cx}
                  y={innerH + 20}
                  textAnchor="middle"
                  data-active={hoverIdx === idx ? 'true' : undefined}
                >
                  {cat}
                </text>
                <rect
                  x={Math.max(0, cx - colW / 2)}
                  y={0}
                  width={colW}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(idx)}
                />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   3. D3BarChart (Grouped, Stacked, or Horizontal Bar Chart)
   ========================================================================== */
export interface D3BarDatum {
  category: string;
  values: Record<string, number>;
}

export interface D3BarChartProps {
  data: D3BarDatum[];
  keys: Array<{ id: string; label: string; seriesIndex?: number }>;
  layout?: 'grouped' | 'stacked' | 'horizontal';
  height?: number;
  valueFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3BarChart({
  data,
  keys,
  layout = 'grouped',
  height = 240,
  valueFormatter = formatCompactNumber,
  ariaLabel = 'Bar chart',
  className,
}: D3BarChartProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [hovered, setHovered] = useState<{ cat: string; key: string; val: number } | null>(null);

  const isHorizontal = layout === 'horizontal';
  const margin = isHorizontal
    ? { top: 12, right: 32, bottom: 28, left: 104 }
    : { top: 16, right: 16, bottom: 32, left: 48 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(80, height - margin.top - margin.bottom);

  const categories = data.map((d) => d.category);
  const keyIds = keys.map((k) => k.id);

  const computed = useMemo(() => {
    if (isHorizontal) {
      const yScale = d3.scaleBand<string>().domain(categories).range([0, innerH]).padding(0.26);
      const maxVal = d3.max(data.flatMap((d) => keyIds.map((k) => d.values[k] ?? 0))) ?? 1;
      const xScale = d3.scaleLinear().domain([0, maxVal * 1.1]).nice().range([0, innerW]);
      return { mode: 'horizontal' as const, xScale, yScale, ticks: xScale.ticks(4) };
    }
    const x0 = d3.scaleBand<string>().domain(categories).range([0, innerW]).padding(0.24);
    if (layout === 'stacked') {
      const rows = data.map((d) => d.values);
      const stacked = d3.stack<Record<string, number>>().keys(keyIds)(rows);
      const maxVal = d3.max(stacked, (layer) => d3.max(layer, (d) => d[1])) ?? 1;
      const yScale = d3.scaleLinear().domain([0, maxVal * 1.1]).nice().range([innerH, 0]);
      return { mode: 'stacked' as const, x0, yScale, stacked, ticks: yScale.ticks(4) };
    }
    const x1 = d3.scaleBand<string>().domain(keyIds).range([0, x0.bandwidth()]).padding(0.12);
    const maxVal = d3.max(data.flatMap((d) => keyIds.map((k) => d.values[k] ?? 0))) ?? 1;
    const yScale = d3.scaleLinear().domain([0, maxVal * 1.1]).nice().range([innerH, 0]);
    return { mode: 'grouped' as const, x0, x1, yScale, ticks: yScale.ticks(4) };
  }, [data, categories, keyIds, layout, isHorizontal, innerW, innerH]);

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-legend">
          {keys.map((k, idx) => (
            <span key={k.id} className="sf-d3-legend__static">
              <span className="sf-d3-swatch" style={{ background: getSeriesToken(k.seriesIndex ?? idx) }} />
              {k.label}
            </span>
          ))}
        </div>
        {hovered ? (
          <div className="sf-d3-readout" role="status">
            <strong>{hovered.cat}</strong> · {hovered.key}: <span className="sf-d3-mono">{valueFormatter(hovered.val)}</span>
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHovered(null)}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {computed.mode === 'horizontal' ? (
            <>
              {computed.ticks.map((t) => (
                <g key={t} transform={`translate(${computed.xScale(t)},0)`}>
                  <line className="sf-d3-grid" x1={0} x2={0} y1={0} y2={innerH} />
                  <text className="sf-d3-tick" x={0} y={innerH + 18} textAnchor="middle">
                    {valueFormatter(t)}
                  </text>
                </g>
              ))}
              {data.map((d) => {
                const y = computed.yScale(d.category) ?? 0;
                const bh = computed.yScale.bandwidth();
                const primaryKey = keys[0];
                const val = primaryKey ? d.values[primaryKey.id] ?? 0 : 0;
                const bw = computed.xScale(val);
                return (
                  <g key={d.category}>
                    <text className="sf-d3-tick" x={-8} y={y + bh / 2 + 4} textAnchor="end">
                      {d.category}
                    </text>
                    <rect
                      x={0}
                      y={y}
                      width={Math.max(2, bw)}
                      height={bh}
                      rx={4}
                      fill={getSeriesToken(primaryKey?.seriesIndex ?? 0)}
                      className="sf-d3-bar"
                      onMouseEnter={() => setHovered({ cat: d.category, key: primaryKey?.label ?? '', val })}
                    />
                    <text className="sf-d3-bar-val" x={bw + 6} y={y + bh / 2 + 4}>
                      {valueFormatter(val)}
                    </text>
                  </g>
                );
              })}
            </>
          ) : computed.mode === 'stacked' ? (
            <>
              {computed.ticks.map((t) => (
                <g key={t} transform={`translate(0,${computed.yScale(t)})`}>
                  <line className="sf-d3-grid" x1={0} x2={innerW} y1={0} y2={0} />
                  <text className="sf-d3-tick" x={-8} y={4} textAnchor="end">
                    {valueFormatter(t)}
                  </text>
                </g>
              ))}
              {computed.stacked.map((layer, kIdx) => {
                const keyMeta = keys[kIdx];
                const color = getSeriesToken(keyMeta?.seriesIndex ?? kIdx);
                return (
                  <g key={layer.key}>
                    {layer.map((seg, i) => {
                      const cat = categories[i] ?? '';
                      const x = computed.x0(cat) ?? 0;
                      const y = computed.yScale(seg[1]);
                      const h = Math.max(0, computed.yScale(seg[0]) - y);
                      const val = seg[1] - seg[0];
                      return (
                        <rect
                          key={cat}
                          x={x}
                          y={y}
                          width={computed.x0.bandwidth()}
                          height={h}
                          rx={kIdx === keys.length - 1 ? 4 : 0}
                          fill={color}
                          className="sf-d3-bar"
                          onMouseEnter={() => setHovered({ cat, key: keyMeta?.label ?? layer.key, val })}
                        />
                      );
                    })}
                  </g>
                );
              })}
              {categories.map((cat) => (
                <text
                  key={cat}
                  className="sf-d3-tick"
                  x={(computed.x0(cat) ?? 0) + computed.x0.bandwidth() / 2}
                  y={innerH + 20}
                  textAnchor="middle"
                >
                  {cat}
                </text>
              ))}
            </>
          ) : (
            <>
              {computed.ticks.map((t) => (
                <g key={t} transform={`translate(0,${computed.yScale(t)})`}>
                  <line className="sf-d3-grid" x1={0} x2={innerW} y1={0} y2={0} />
                  <text className="sf-d3-tick" x={-8} y={4} textAnchor="end">
                    {valueFormatter(t)}
                  </text>
                </g>
              ))}
              {data.map((d) => {
                const gx = computed.x0(d.category) ?? 0;
                return (
                  <g key={d.category} transform={`translate(${gx},0)`}>
                    {keys.map((k, kIdx) => {
                      const val = d.values[k.id] ?? 0;
                      const y = computed.yScale(val);
                      const h = Math.max(0, innerH - y);
                      return (
                        <rect
                          key={k.id}
                          x={computed.x1(k.id) ?? 0}
                          y={y}
                          width={computed.x1.bandwidth()}
                          height={h}
                          rx={4}
                          fill={getSeriesToken(k.seriesIndex ?? kIdx)}
                          className="sf-d3-bar"
                          onMouseEnter={() => setHovered({ cat: d.category, key: k.label, val })}
                        />
                      );
                    })}
                    <text
                      className="sf-d3-tick"
                      x={computed.x0.bandwidth() / 2}
                      y={innerH + 20}
                      textAnchor="middle"
                    >
                      {d.category}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   4. D3DonutChart (d3.pie + d3.arc with interactive slice hover & KPI readout)
   ========================================================================== */
export interface D3DonutSlice {
  id: string;
  label: string;
  value: number;
  seriesIndex?: number;
}

export interface D3DonutChartProps {
  slices: D3DonutSlice[];
  size?: number;
  innerRadiusRatio?: number;
  centerLabel?: string;
  valueFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3DonutChart({
  slices,
  size = 210,
  innerRadiusRatio = 0.64,
  centerLabel = 'Total',
  valueFormatter = formatCompactNumber,
  ariaLabel = 'Donut chart',
  className,
}: D3DonutChartProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const total = slices.reduce((s, d) => s + d.value, 0);
  const radius = size / 2 - 10;
  const innerR = radius * innerRadiusRatio;

  const arcs = useMemo(() => {
    const pieGen = d3.pie<D3DonutSlice>().value((d) => d.value).sort(null).padAngle(0.025);
    const arcGen = d3.arc<d3.PieArcDatum<D3DonutSlice>>().innerRadius(innerR).outerRadius(radius).cornerRadius(4);
    const arcHoverGen = d3
      .arc<d3.PieArcDatum<D3DonutSlice>>()
      .innerRadius(innerR)
      .outerRadius(radius + 5)
      .cornerRadius(5);
    return pieGen(slices).map((datum, idx) => ({
      datum,
      color: getSeriesToken(datum.data.seriesIndex ?? idx),
      d: arcGen(datum) ?? '',
      dHover: arcHoverGen(datum) ?? '',
    }));
  }, [slices, innerR, radius]);

  const activeSlice = slices.find((s) => s.id === activeId) ?? null;

  return (
    <div className={['sf-d3-donut-layout', className].filter(Boolean).join(' ')}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="sf-d3-svg sf-d3-donut-svg"
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setActiveId(null)}
      >
        <g transform={`translate(${size / 2},${size / 2})`}>
          {arcs.map(({ datum, color, d, dHover }) => {
            const isActive = activeId === datum.data.id;
            return (
              <path
                key={datum.data.id}
                d={isActive ? dHover : d}
                fill={color}
                className="sf-d3-slice"
                data-dimmed={activeId && !isActive ? 'true' : undefined}
                onMouseEnter={() => setActiveId(datum.data.id)}
              />
            );
          })}
          {innerRadiusRatio > 0.35 ? (
            <>
              <text className="sf-d3-donut-val" y={-2} textAnchor="middle">
                {valueFormatter(activeSlice ? activeSlice.value : total)}
              </text>
              <text className="sf-d3-donut-sub" y={16} textAnchor="middle">
                {activeSlice
                  ? `${activeSlice.label} (${total > 0 ? Math.round((activeSlice.value / total) * 100) : 0}%)`
                  : centerLabel}
              </text>
            </>
          ) : null}
        </g>
      </svg>

      <div className="sf-d3-donut-legend">
        {slices.map((sl, idx) => {
          const pct = total > 0 ? Math.round((sl.value / total) * 100) : 0;
          return (
            <button
              key={sl.id}
              type="button"
              className="sf-d3-donut-row"
              data-active={activeId === sl.id ? 'true' : undefined}
              onMouseEnter={() => setActiveId(sl.id)}
              onMouseLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(sl.id)}
              onBlur={() => setActiveId(null)}
            >
              <span className="sf-d3-swatch" style={{ background: getSeriesToken(sl.seriesIndex ?? idx) }} />
              <span className="sf-d3-donut-row__label">{sl.label}</span>
              <span className="sf-d3-mono sf-d3-donut-row__val">{valueFormatter(sl.value)}</span>
              <span className="sf-d3-mono sf-d3-donut-row__pct">{pct}%</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   5. D3ScatterPlot (Scatter & Bubble Plot with Quadrant Guides)
   ========================================================================== */
export interface D3ScatterPoint {
  id: string;
  label: string;
  x: number;
  y: number;
  size?: number;
  group?: string;
  seriesIndex?: number;
}

export interface D3ScatterPlotProps {
  points: D3ScatterPoint[];
  xLabel?: string;
  yLabel?: string;
  height?: number;
  showQuadrants?: boolean;
  xFormatter?: (v: number) => string;
  yFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3ScatterPlot({
  points,
  xLabel = 'X',
  yLabel = 'Y',
  height = 250,
  showQuadrants = true,
  xFormatter = formatCompactNumber,
  yFormatter = formatCompactNumber,
  ariaLabel = 'Scatter plot',
  className,
}: D3ScatterPlotProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [active, setActive] = useState<D3ScatterPoint | null>(null);

  const margin = { top: 16, right: 20, bottom: 42, left: 54 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(80, height - margin.top - margin.bottom);

  const { xScale, yScale, rScale, groups } = useMemo(() => {
    const xExt = d3.extent(points, (p) => p.x) as [number, number];
    const yExt = d3.extent(points, (p) => p.y) as [number, number];
    const sExt = d3.extent(points, (p) => p.size ?? 10) as [number, number];
    const xPad = ((xExt[1] ?? 10) - (xExt[0] ?? 0)) * 0.12 || 1;
    const yPad = ((yExt[1] ?? 10) - (yExt[0] ?? 0)) * 0.12 || 1;
    const xS = d3.scaleLinear().domain([(xExt[0] ?? 0) - xPad, (xExt[1] ?? 10) + xPad]).nice().range([0, innerW]);
    const yS = d3.scaleLinear().domain([(yExt[0] ?? 0) - yPad, (yExt[1] ?? 10) + yPad]).nice().range([innerH, 0]);
    const rS = d3.scaleSqrt().domain([sExt[0] ?? 1, sExt[1] ?? 10]).range([5, 16]);
    const grpList = Array.from(new Set(points.map((p) => p.group ?? 'Default')));
    return { xScale: xS, yScale: yS, rScale: rS, groups: grpList };
  }, [points, innerW, innerH]);

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-legend">
          {groups.map((g, idx) => (
            <span key={g} className="sf-d3-legend__static">
              <span className="sf-d3-swatch" style={{ background: getSeriesToken(idx) }} />
              {g}
            </span>
          ))}
        </div>
        {active ? (
          <div className="sf-d3-readout" role="status">
            <strong>{active.label}</strong> · {xLabel}: <span className="sf-d3-mono">{xFormatter(active.x)}</span> · {yLabel}:{' '}
            <span className="sf-d3-mono">{yFormatter(active.y)}</span>
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setActive(null)}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {yScale.ticks(4).map((t) => (
            <g key={t} transform={`translate(0,${yScale(t)})`}>
              <line className="sf-d3-grid" x1={0} x2={innerW} y1={0} y2={0} />
              <text className="sf-d3-tick" x={-8} y={4} textAnchor="end">
                {yFormatter(t)}
              </text>
            </g>
          ))}
          {xScale.ticks(5).map((t) => (
            <g key={t} transform={`translate(${xScale(t)},0)`}>
              <line className="sf-d3-grid" x1={0} x2={0} y1={0} y2={innerH} />
              <text className="sf-d3-tick" x={0} y={innerH + 18} textAnchor="middle">
                {xFormatter(t)}
              </text>
            </g>
          ))}
          {showQuadrants ? (
            <>
              <line className="sf-d3-target" x1={innerW / 2} x2={innerW / 2} y1={0} y2={innerH} />
              <line className="sf-d3-target" x1={0} x2={innerW} y1={innerH / 2} y2={innerH / 2} />
            </>
          ) : null}

          {points.map((pt) => {
            const gIdx = groups.indexOf(pt.group ?? 'Default');
            const color = getSeriesToken(pt.seriesIndex ?? gIdx);
            const isHover = active?.id === pt.id;
            return (
              <circle
                key={pt.id}
                cx={xScale(pt.x)}
                cy={yScale(pt.y)}
                r={pt.size !== undefined ? rScale(pt.size) : isHover ? 7 : 5}
                fill={color}
                fillOpacity={isHover ? 0.95 : 0.72}
                stroke={color}
                strokeWidth={isHover ? 2.5 : 1.5}
                className="sf-d3-point"
                onMouseEnter={() => setActive(pt)}
              />
            );
          })}

          <text className="sf-d3-axis-title" x={innerW / 2} y={innerH + 36} textAnchor="middle">
            {xLabel}
          </text>
          <text
            className="sf-d3-axis-title"
            transform={`translate(${-40},${innerH / 2}) rotate(-90)`}
            textAnchor="middle"
          >
            {yLabel}
          </text>
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   6. D3Heatmap (2D Tokenized Matrix Heatmap with Explicit Numeric Values)
   ========================================================================== */
export interface D3HeatmapCell {
  row: string;
  col: string;
  value: number;
}

export interface D3HeatmapProps {
  cells: D3HeatmapCell[];
  rows: string[];
  cols: string[];
  height?: number;
  showValues?: boolean;
  valueFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3Heatmap({
  cells,
  rows,
  cols,
  height = 230,
  showValues = true,
  valueFormatter = (v) => String(Math.round(v)),
  ariaLabel = 'Heatmap',
  className,
}: D3HeatmapProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [hovered, setHovered] = useState<D3HeatmapCell | null>(null);

  const margin = { top: 26, right: 16, bottom: 16, left: 86 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(80, height - margin.top - margin.bottom);

  const xScale = useMemo(() => d3.scaleBand<string>().domain(cols).range([0, innerW]).padding(0.08), [cols, innerW]);
  const yScale = useMemo(() => d3.scaleBand<string>().domain(rows).range([0, innerH]).padding(0.08), [rows, innerH]);
  const maxVal = Math.max(1, d3.max(cells, (c) => c.value) ?? 1);

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-heat-scale">
          <span>Low</span>
          <span className="sf-d3-heat-bar" aria-hidden="true" />
          <span>High ({valueFormatter(maxVal)})</span>
        </div>
        {hovered ? (
          <div className="sf-d3-readout" role="status">
            <strong>{hovered.row}</strong> × <strong>{hovered.col}</strong>: <span className="sf-d3-mono">{valueFormatter(hovered.value)}</span>
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHovered(null)}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {cols.map((col) => (
            <text
              key={col}
              className="sf-d3-tick"
              x={(xScale(col) ?? 0) + xScale.bandwidth() / 2}
              y={-8}
              textAnchor="middle"
            >
              {col}
            </text>
          ))}
          {rows.map((row) => (
            <text
              key={row}
              className="sf-d3-tick"
              x={-8}
              y={(yScale(row) ?? 0) + yScale.bandwidth() / 2 + 4}
              textAnchor="end"
            >
              {row}
            </text>
          ))}

          {cells.map((cell) => {
            const x = xScale(cell.col) ?? 0;
            const y = yScale(cell.row) ?? 0;
            const bw = xScale.bandwidth();
            const bh = yScale.bandwidth();
            const ratio = Math.max(0.08, Math.min(1, cell.value / maxVal));
            const pct = Math.round(ratio * 84);
            const isHover = hovered?.row === cell.row && hovered?.col === cell.col;
            return (
              <g key={`${cell.row}-${cell.col}`} onMouseEnter={() => setHovered(cell)}>
                <rect
                  x={x}
                  y={y}
                  width={bw}
                  height={bh}
                  rx={5}
                  style={{
                    fill: `color-mix(in srgb, var(--sfnxt-chart-1) ${pct}%, var(--surface-raised))`,
                  }}
                  className="sf-d3-heat-cell"
                  data-active={isHover ? 'true' : undefined}
                />
                {showValues && bw >= 28 && bh >= 20 ? (
                  <text
                    className="sf-d3-heat-val"
                    x={x + bw / 2}
                    y={y + bh / 2 + 4}
                    textAnchor="middle"
                  >
                    {valueFormatter(cell.value)}
                  </text>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   7. D3Treemap (Hierarchical Proportional Treemap with d3.treemap)
   ========================================================================== */
export interface D3TreemapItem {
  id: string;
  label: string;
  group: string;
  value: number;
}

export interface D3TreemapProps {
  items: D3TreemapItem[];
  height?: number;
  valueFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3Treemap({
  items,
  height = 250,
  valueFormatter = formatCompactNumber,
  ariaLabel = 'Treemap',
  className,
}: D3TreemapProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [active, setActive] = useState<D3TreemapItem | null>(null);

  const { leaves, groups } = useMemo(() => {
    const grouped = d3.group(items, (d) => d.group);
    const groupNames = Array.from(grouped.keys());
    const rootData = {
      name: 'root',
      children: groupNames.map((g) => ({
        name: g,
        children: (grouped.get(g) ?? []).map((item) => ({ ...item, name: item.label })),
      })),
    };
    const root = d3
      .hierarchy<Record<string, unknown>>(rootData)
      .sum((d) => (typeof d.value === 'number' ? d.value : 0))
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    d3
      .treemap<Record<string, unknown>>()
      .tile(d3.treemapSquarify)
      .size([width, height])
      .paddingInner(4)
      .paddingOuter(2)(root);

    const leafNodes = root.leaves() as unknown as Array<d3.HierarchyRectangularNode<D3TreemapItem>>;
    return { leaves: leafNodes, groups: groupNames };
  }, [items, width, height]);

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-legend">
          {groups.map((g, idx) => (
            <span key={g} className="sf-d3-legend__static">
              <span className="sf-d3-swatch" style={{ background: getSeriesToken(idx) }} />
              {g}
            </span>
          ))}
        </div>
        {active ? (
          <div className="sf-d3-readout" role="status">
            <strong>{active.label}</strong> ({active.group}): <span className="sf-d3-mono">{valueFormatter(active.value)}</span>
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setActive(null)}
      >
        {leaves.map((leaf) => {
          const item = leaf.data;
          const gIdx = groups.indexOf(item.group);
          const color = getSeriesToken(gIdx);
          const w = Math.max(0, leaf.x1 - leaf.x0);
          const h = Math.max(0, leaf.y1 - leaf.y0);
          const isHover = active?.id === item.id;
          return (
            <g
              key={item.id}
              transform={`translate(${leaf.x0},${leaf.y0})`}
              onMouseEnter={() => setActive(item)}
            >
              <rect
                width={w}
                height={h}
                rx={7}
                style={{
                  fill: `color-mix(in srgb, ${color} ${isHover ? 34 : 22}%, var(--surface-raised))`,
                  stroke: color,
                }}
                strokeWidth={isHover ? 1.8 : 1}
                className="sf-d3-treemap-tile"
              />
              {w > 64 && h > 34 ? (
                <>
                  <text className="sf-d3-treemap-label" x={9} y={19}>
                    {item.label}
                  </text>
                  <text className="sf-d3-treemap-val" x={9} y={35}>
                    {valueFormatter(item.value)}
                  </text>
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ==========================================================================
   8. D3Sankey (Flow Diagram powered by d3-sankey)
   ========================================================================== */
export interface D3SankeyNodeInput {
  id: string;
  label: string;
  seriesIndex?: number;
}

export interface D3SankeyLinkInput {
  source: string;
  target: string;
  value: number;
}

export interface D3SankeyProps {
  nodes: D3SankeyNodeInput[];
  links: D3SankeyLinkInput[];
  height?: number;
  valueFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3Sankey({
  nodes,
  links,
  height = 250,
  valueFormatter = formatCompactNumber,
  ariaLabel = 'Sankey flow diagram',
  className,
}: D3SankeyProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [hoveredLinkIdx, setHoveredLinkIdx] = useState<number | null>(null);

  const layout = useMemo(() => {
    const idToIdx = new Map(nodes.map((n, i) => [n.id, i]));
    const graphNodes = nodes.map((n) => ({ ...n }));
    const graphLinks = links
      .filter((l) => idToIdx.has(l.source) && idToIdx.has(l.target))
      .map((l) => ({
        source: idToIdx.get(l.source)!,
        target: idToIdx.get(l.target)!,
        value: l.value,
      }));

    const gen = d3Sankey<{ id: string; label: string; seriesIndex?: number }, { value: number }>()
      .nodeWidth(14)
      .nodePadding(16)
      .extent([
        [8, 10],
        [Math.max(160, width - 8), height - 10],
      ]);

    const res = gen({
      nodes: graphNodes.map((n) => ({ ...n })),
      links: graphLinks.map((l) => ({ ...l })),
    });
    const linkPath = sankeyLinkHorizontal();
    return { res, linkPath };
  }, [nodes, links, width, height]);

  const activeLink = hoveredLinkIdx !== null ? layout.res.links[hoveredLinkIdx] : null;

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <span className="sf-d3-hint">Hover any flow path to inspect throughput</span>
        {activeLink ? (
          <div className="sf-d3-readout" role="status">
            <strong>{(activeLink.source as { label: string }).label}</strong> →{' '}
            <strong>{(activeLink.target as { label: string }).label}</strong>:{' '}
            <span className="sf-d3-mono">{valueFormatter(activeLink.value)}</span>
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHoveredLinkIdx(null)}
      >
        <g>
          {layout.res.links.map((lk, idx) => {
            const srcNode = lk.source as { index?: number; seriesIndex?: number };
            const color = getSeriesToken(srcNode.seriesIndex ?? srcNode.index ?? idx);
            const isHover = hoveredLinkIdx === idx;
            return (
              <path
                key={idx}
                d={layout.linkPath(lk) ?? ''}
                fill="none"
                stroke={color}
                strokeWidth={Math.max(2, lk.width ?? 2)}
                strokeOpacity={hoveredLinkIdx === null ? 0.34 : isHover ? 0.72 : 0.12}
                className="sf-d3-sankey-link"
                onMouseEnter={() => setHoveredLinkIdx(idx)}
              />
            );
          })}
        </g>
        <g>
          {layout.res.nodes.map((nd, idx) => {
            const x0 = nd.x0 ?? 0;
            const x1 = nd.x1 ?? 0;
            const y0 = nd.y0 ?? 0;
            const y1 = nd.y1 ?? 0;
            const onLeft = x0 < width / 2;
            return (
              <g key={nd.id}>
                <rect
                  x={x0}
                  y={y0}
                  width={Math.max(4, x1 - x0)}
                  height={Math.max(4, y1 - y0)}
                  rx={3}
                  fill={getSeriesToken(nd.seriesIndex ?? idx)}
                />
                <text
                  className="sf-d3-sankey-label"
                  x={onLeft ? x1 + 7 : x0 - 7}
                  y={(y0 + y1) / 2 + 4}
                  textAnchor={onLeft ? 'start' : 'end'}
                >
                  {nd.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   9. D3ForceGraph (Force-Directed Network / Agent Topology via d3.forceSimulation)
   ========================================================================== */
export interface D3GraphNode {
  id: string;
  label: string;
  group?: string;
  radius?: number;
  seriesIndex?: number;
}

export interface D3GraphLink {
  source: string;
  target: string;
  label?: string;
}

export interface D3ForceGraphProps {
  nodes: D3GraphNode[];
  links: D3GraphLink[];
  height?: number;
  ariaLabel?: string;
  className?: string;
}

export function D3ForceGraph({
  nodes,
  links,
  height = 270,
  ariaLabel = 'Force-directed network graph',
  className,
}: D3ForceGraphProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [selectedId, setSelectedId] = useState<string | null>(nodes[0]?.id ?? null);

  const layout = useMemo(() => {
    type SimNode = D3GraphNode & d3.SimulationNodeDatum;
    type SimLink = d3.SimulationLinkDatum<SimNode> & { label?: string };

    const simNodes: SimNode[] = nodes.map((n, i) => ({
      ...n,
      x: width / 2 + Math.cos((i / Math.max(1, nodes.length)) * Math.PI * 2) * 80,
      y: height / 2 + Math.sin((i / Math.max(1, nodes.length)) * Math.PI * 2) * 60,
    }));
    const simLinks: SimLink[] = links.map((l) => ({
      source: l.source,
      target: l.target,
      label: l.label,
    }));

    const sim = d3
      .forceSimulation<SimNode>(simNodes)
      .force(
        'link',
        d3.forceLink<SimNode, SimLink>(simLinks).id((d) => d.id).distance(92),
      )
      .force('charge', d3.forceManyBody().strength(-260))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide<SimNode>().radius((d) => (d.radius ?? 16) + 18))
      .stop();

    for (let i = 0; i < 140; i++) sim.tick();

    for (const n of simNodes) {
      n.x = Math.max(36, Math.min(width - 36, n.x ?? width / 2));
      n.y = Math.max(28, Math.min(height - 28, n.y ?? height / 2));
    }

    const groups = Array.from(new Set(nodes.map((n) => n.group ?? 'Node')));
    return { simNodes, simLinks, groups };
  }, [nodes, links, width, height]);

  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedId) return set;
    set.add(selectedId);
    for (const l of links) {
      if (l.source === selectedId) set.add(l.target);
      if (l.target === selectedId) set.add(l.source);
    }
    return set;
  }, [links, selectedId]);

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? null;

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-legend">
          {layout.groups.map((g, idx) => (
            <span key={g} className="sf-d3-legend__static">
              <span className="sf-d3-swatch" style={{ background: getSeriesToken(idx) }} />
              {g}
            </span>
          ))}
        </div>
        {selectedNode ? (
          <div className="sf-d3-readout" role="status">
            <strong>{selectedNode.label}</strong> ({selectedNode.group ?? 'Node'}) · {Math.max(0, connectedIds.size - 1)} connections
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
      >
        <g>
          {layout.simLinks.map((lk, idx) => {
            const s = lk.source as { id: string; x?: number; y?: number };
            const t = lk.target as { id: string; x?: number; y?: number };
            const isHighlighted = !selectedId || (s.id === selectedId || t.id === selectedId);
            return (
              <line
                key={idx}
                x1={s.x ?? 0}
                y1={s.y ?? 0}
                x2={t.x ?? 0}
                y2={t.y ?? 0}
                className="sf-d3-graph-link"
                data-dimmed={!isHighlighted ? 'true' : undefined}
              />
            );
          })}
        </g>
        <g>
          {layout.simNodes.map((nd) => {
            const gIdx = layout.groups.indexOf(nd.group ?? 'Node');
            const color = getSeriesToken(nd.seriesIndex ?? gIdx);
            const isConnected = !selectedId || connectedIds.has(nd.id);
            const isSelected = selectedId === nd.id;
            const r = nd.radius ?? 14;
            return (
              <g
                key={nd.id}
                transform={`translate(${nd.x ?? 0},${nd.y ?? 0})`}
                className="sf-d3-graph-node"
                data-dimmed={!isConnected ? 'true' : undefined}
                onClick={() => setSelectedId(nd.id)}
                onMouseEnter={() => setSelectedId(nd.id)}
              >
                <circle
                  r={isSelected ? r + 2.5 : r}
                  style={{
                    fill: `color-mix(in srgb, ${color} 26%, var(--surface-panel))`,
                    stroke: color,
                  }}
                  strokeWidth={isSelected ? 2.5 : 1.75}
                />
                <text className="sf-d3-graph-label" y={r + 14} textAnchor="middle">
                  {nd.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   10. D3RadarChart (Multi-Axis Spider / Capability Comparison via d3.lineRadial)
   ========================================================================== */
export interface D3RadarSeries {
  id: string;
  label: string;
  values: number[];
  seriesIndex?: number;
}

export interface D3RadarChartProps {
  axes: string[];
  series: D3RadarSeries[];
  maxValue?: number;
  size?: number;
  ariaLabel?: string;
  className?: string;
}

export function D3RadarChart({
  axes,
  series,
  maxValue = 100,
  size = 250,
  ariaLabel = 'Radar comparison chart',
  className,
}: D3RadarChartProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 42;
  const angleStep = (Math.PI * 2) / Math.max(3, axes.length);
  const rScale = d3.scaleLinear().domain([0, maxValue]).range([0, radius]);

  const radialLine = d3
    .lineRadial<number>()
    .angle((_, i) => i * angleStep)
    .radius((d) => rScale(d))
    .curve(d3.curveLinearClosed);

  const levels = [0.25, 0.5, 0.75, 1];

  return (
    <div className={['sf-d3-wrap sf-d3-radar-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-legend">
          {series.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className="sf-d3-legend__btn"
              onMouseEnter={() => setActiveId(s.id)}
              onMouseLeave={() => setActiveId(null)}
            >
              <span className="sf-d3-swatch" style={{ background: getSeriesToken(s.seriesIndex ?? idx) }} />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="sf-d3-svg"
        role="img"
        aria-label={ariaLabel}
      >
        <g transform={`translate(${cx},${cy})`}>
          {levels.map((lvl) => (
            <circle key={lvl} r={radius * lvl} fill="none" className="sf-d3-grid" />
          ))}

          {axes.map((axis, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const x2 = Math.cos(angle) * radius;
            const y2 = Math.sin(angle) * radius;
            const lx = Math.cos(angle) * (radius + 18);
            const ly = Math.sin(angle) * (radius + 18);
            return (
              <g key={axis}>
                <line className="sf-d3-grid" x1={0} y1={0} x2={x2} y2={y2} />
                <text className="sf-d3-tick" x={lx} y={ly + 4} textAnchor="middle">
                  {axis}
                </text>
              </g>
            );
          })}

          {series.map((s, idx) => {
            const color = getSeriesToken(s.seriesIndex ?? idx);
            const isDim = activeId !== null && activeId !== s.id;
            return (
              <path
                key={s.id}
                d={radialLine(s.values) ?? ''}
                fill={color}
                fillOpacity={isDim ? 0.06 : 0.2}
                stroke={color}
                strokeOpacity={isDim ? 0.35 : 1}
                strokeWidth={2}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   11. D3FunnelChart (Pipeline Conversion Funnel)
   ========================================================================== */
export interface D3FunnelStage {
  id: string;
  label: string;
  value: number;
  seriesIndex?: number;
}

export interface D3FunnelChartProps {
  stages: D3FunnelStage[];
  height?: number;
  valueFormatter?: (v: number) => string;
  ariaLabel?: string;
  className?: string;
}

export function D3FunnelChart({
  stages,
  height = 230,
  valueFormatter = formatCompactNumber,
  ariaLabel = 'Conversion funnel chart',
  className,
}: D3FunnelChartProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 520);
  const [activeId, setActiveId] = useState<string | null>(null);

  const maxVal = Math.max(1, stages[0]?.value ?? 1);
  const rowH = Math.max(28, (height - 16) / Math.max(1, stages.length));
  const labelW = 128;
  const metricW = 108;
  const barAreaW = Math.max(100, width - labelW - metricW);
  const wScale = d3.scaleLinear().domain([0, maxVal]).range([24, barAreaW]);

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setActiveId(null)}
      >
        {stages.map((st, idx) => {
          const nextSt = stages[idx + 1];
          const topW = wScale(st.value);
          const botW = nextSt ? wScale(nextSt.value) : topW * 0.86;
          const y0 = 8 + idx * rowH;
          const y1 = y0 + rowH - 5;
          const cx = labelW + barAreaW / 2;
          const pts = [
            `${cx - topW / 2},${y0}`,
            `${cx + topW / 2},${y0}`,
            `${cx + botW / 2},${y1}`,
            `${cx - botW / 2},${y1}`,
          ].join(' ');
          const convPct = Math.round((st.value / maxVal) * 100);
          const color = getSeriesToken(st.seriesIndex ?? idx);
          const isHover = activeId === st.id;
          return (
            <g key={st.id} onMouseEnter={() => setActiveId(st.id)}>
              <text className="sf-d3-tick" x={labelW - 10} y={(y0 + y1) / 2 + 4} textAnchor="end">
                {st.label}
              </text>
              <polygon
                points={pts}
                fill={color}
                fillOpacity={isHover ? 0.92 : 0.72}
                className="sf-d3-bar"
              />
              <text className="sf-d3-bar-val" x={labelW + barAreaW + 10} y={(y0 + y1) / 2 + 4}>
                {valueFormatter(st.value)} ({convPct}%)
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ==========================================================================
   12. D3Histogram (Statistical Distribution using d3.bin + d3.mean + d3.median)
   ========================================================================== */
export interface D3HistogramProps {
  values: number[];
  bins?: number;
  unit?: string;
  height?: number;
  ariaLabel?: string;
  className?: string;
}

export function D3Histogram({
  values,
  bins = 12,
  unit = 'ms',
  height = 220,
  ariaLabel = 'Distribution histogram',
  className,
}: D3HistogramProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(wrapRef, 560);
  const [hoverBin, setHoverBin] = useState<{ x0: number; x1: number; count: number } | null>(null);

  const margin = { top: 20, right: 20, bottom: 32, left: 42 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(80, height - margin.top - margin.bottom);

  const computed = useMemo(() => {
    const ext = d3.extent(values) as [number, number];
    const xScale = d3.scaleLinear().domain([ext[0] ?? 0, ext[1] ?? 100]).nice().range([0, innerW]);
    const binner = d3.bin().domain(xScale.domain() as [number, number]).thresholds(bins);
    const binList = binner(values);
    const maxCount = Math.max(1, d3.max(binList, (b) => b.length) ?? 1);
    const yScale = d3.scaleLinear().domain([0, maxCount]).nice().range([innerH, 0]);
    const meanVal = d3.mean(values) ?? 0;
    const medianVal = d3.median(values) ?? 0;
    return { xScale, yScale, binList, meanVal, medianVal };
  }, [values, bins, innerW, innerH]);

  return (
    <div ref={wrapRef} className={['sf-d3-wrap', className].filter(Boolean).join(' ')}>
      <div className="sf-d3-toolbar">
        <div className="sf-d3-legend">
          <span className="sf-d3-legend__static">
            Mean: <strong className="sf-d3-mono">{Math.round(computed.meanVal)}{unit}</strong>
          </span>
          <span className="sf-d3-legend__static">
            Median: <strong className="sf-d3-mono">{Math.round(computed.medianVal)}{unit}</strong>
          </span>
          <span className="sf-d3-legend__static">
            n=<strong className="sf-d3-mono">{values.length}</strong>
          </span>
        </div>
        {hoverBin ? (
          <div className="sf-d3-readout" role="status">
            Range <span className="sf-d3-mono">{Math.round(hoverBin.x0)}–{Math.round(hoverBin.x1)}{unit}</span>:{' '}
            <strong>{hoverBin.count}</strong> samples
          </div>
        ) : null}
      </div>

      <svg
        className="sf-d3-svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHoverBin(null)}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {computed.yScale.ticks(4).map((t) => (
            <g key={t} transform={`translate(0,${computed.yScale(t)})`}>
              <line className="sf-d3-grid" x1={0} x2={innerW} y1={0} y2={0} />
              <text className="sf-d3-tick" x={-8} y={4} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          {computed.xScale.ticks(5).map((t) => (
            <text key={t} className="sf-d3-tick" x={computed.xScale(t)} y={innerH + 20} textAnchor="middle">
              {t}{unit}
            </text>
          ))}

          {computed.binList.map((b, i) => {
            const x0 = computed.xScale(b.x0 ?? 0);
            const x1 = computed.xScale(b.x1 ?? 0);
            const bw = Math.max(2, x1 - x0 - 2);
            const y = computed.yScale(b.length);
            const h = Math.max(0, innerH - y);
            return (
              <rect
                key={i}
                x={x0 + 1}
                y={y}
                width={bw}
                height={h}
                rx={3}
                fill={getSeriesToken(1)}
                className="sf-d3-bar"
                onMouseEnter={() => setHoverBin({ x0: b.x0 ?? 0, x1: b.x1 ?? 0, count: b.length })}
              />
            );
          })}

          <line
            className="sf-d3-target"
            x1={computed.xScale(computed.medianVal)}
            x2={computed.xScale(computed.medianVal)}
            y1={0}
            y2={innerH}
          />
          <text
            className="sf-d3-target-label"
            x={computed.xScale(computed.medianVal) + 4}
            y={12}
          >
            p50
          </text>
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   13. D3GaugeChart (Semicircular Threshold Dial via d3.arc)
   ========================================================================== */
export interface D3GaugeChartProps {
  value: number;
  min?: number;
  max?: number;
  warnAt?: number;
  dangerAt?: number;
  label: string;
  unit?: string;
  size?: number;
  className?: string;
}

export function D3GaugeChart({
  value,
  min = 0,
  max = 100,
  warnAt = 75,
  dangerAt = 90,
  label,
  unit = '%',
  size = 210,
  className,
}: D3GaugeChartProps) {
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = max > min ? (clamped - min) / (max - min) : 0;
  const startAngle = -Math.PI / 2;
  const endAngle = Math.PI / 2;
  const valueAngle = startAngle + ratio * Math.PI;

  const r = size / 2 - 14;
  const trackArc = d3.arc<unknown>().innerRadius(r - 16).outerRadius(r).startAngle(startAngle).endAngle(endAngle).cornerRadius(8);
  const fillArc = d3.arc<unknown>().innerRadius(r - 16).outerRadius(r).startAngle(startAngle).endAngle(valueAngle).cornerRadius(8);

  const fillColor =
    clamped >= dangerAt
      ? 'var(--sfnxt-risk)'
      : clamped >= warnAt
        ? 'var(--status-warning)'
        : 'var(--status-success)';

  const svgH = Math.round(size * 0.62);

  return (
    <div className={['sf-d3-gauge', className].filter(Boolean).join(' ')}>
      <svg
        width={size}
        height={svgH}
        viewBox={`0 0 ${size} ${svgH}`}
        className="sf-d3-svg"
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
      >
        <g transform={`translate(${size / 2},${svgH - 16})`}>
          <path d={trackArc({}) ?? ''} className="sf-d3-gauge-track" />
          <path d={fillArc({}) ?? ''} fill={fillColor} />
          <text className="sf-d3-donut-val" y={-22} textAnchor="middle">
            {Math.round(clamped)}{unit}
          </text>
          <text className="sf-d3-donut-sub" y={-4} textAnchor="middle">
            {label}
          </text>
        </g>
      </svg>
    </div>
  );
}

/* ==========================================================================
   14. D3Sparkline (Compact Inline D3 Line / Area / Bar Sparkline)
   ========================================================================== */
export interface D3SparklineProps {
  values: number[];
  variant?: 'line' | 'area' | 'bar';
  width?: number;
  height?: number;
  seriesIndex?: number;
  ariaLabel?: string;
  className?: string;
}

export function D3Sparkline({
  values,
  variant = 'area',
  width = 132,
  height = 36,
  seriesIndex = 0,
  ariaLabel = 'Sparkline',
  className,
}: D3SparklineProps) {
  const color = getSeriesToken(seriesIndex);
  const pad = 4;
  const minV = d3.min(values) ?? 0;
  const maxV = d3.max(values) ?? 1;
  const xScale = d3.scaleLinear().domain([0, Math.max(1, values.length - 1)]).range([pad, width - pad]);
  const yScale = d3.scaleLinear().domain([minV, maxV === minV ? maxV + 1 : maxV]).range([height - pad, pad]);

  const lineD =
    d3
      .line<number>()
      .x((_, i) => xScale(i))
      .y((d) => yScale(d))
      .curve(d3.curveMonotoneX)(values) ?? '';

  const areaD =
    d3
      .area<number>()
      .x((_, i) => xScale(i))
      .y0(height - pad)
      .y1((d) => yScale(d))
      .curve(d3.curveMonotoneX)(values) ?? '';

  const lastVal = values[values.length - 1] ?? 0;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={['sf-d3-sparkline', className].filter(Boolean).join(' ')}
      role="img"
      aria-label={ariaLabel}
    >
      {variant === 'bar' ? (
        values.map((v, i) => {
          const bw = Math.max(2, (width - pad * 2) / Math.max(1, values.length) - 2);
          const x = pad + i * ((width - pad * 2) / Math.max(1, values.length));
          const y = yScale(v);
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={bw}
              height={Math.max(2, height - pad - y)}
              rx={1.5}
              fill={color}
              fillOpacity={i === values.length - 1 ? 1 : 0.65}
            />
          );
        })
      ) : (
        <>
          {variant === 'area' ? <path d={areaD} fill={color} fillOpacity={0.18} /> : null}
          <path d={lineD} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
          {values.length > 0 ? (
            <circle cx={xScale(values.length - 1)} cy={yScale(lastVal)} r={2.8} fill={color} />
          ) : null}
        </>
      )}
    </svg>
  );
}
