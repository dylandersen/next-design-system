import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  D3AreaChart,
  D3BarChart,
  D3DonutChart,
  D3ForceGraph,
  D3FunnelChart,
  D3GaugeChart,
  D3Heatmap,
  D3Histogram,
  D3LineChart,
  D3RadarChart,
  D3Sankey,
  D3ScatterPlot,
  D3Sparkline,
  D3Treemap,
  d3,
  getSeriesToken,
} from './index';

describe('D3 Charting & Graphing Library', () => {
  it('re-exports d3 helpers and 8 tokenized series colors', () => {
    expect(typeof d3.scaleLinear).toBe('function');
    expect(getSeriesToken(0)).toBe('var(--sfnxt-chart-1)');
    expect(getSeriesToken(7)).toBe('var(--sfnxt-chart-8)');
  });

  it('renders D3LineChart and toggles series visibility', () => {
    render(
      <D3LineChart
        ariaLabel="Throughput line"
        series={[
          { id: 'a', label: 'Series A', data: [{ x: 'Mon', y: 10 }, { x: 'Tue', y: 20 }] },
          { id: 'b', label: 'Series B', data: [{ x: 'Mon', y: 5 }, { x: 'Tue', y: 15 }] },
        ]}
        targetValue={18}
        targetLabel="Target"
      />,
    );
    const svg = screen.getByRole('img', { name: 'Throughput line' });
    expect(svg.querySelectorAll('path').length).toBe(2);

    const btn = screen.getByRole('button', { name: 'Series B' });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(svg.querySelectorAll('path').length).toBe(1);
  });

  it('renders D3AreaChart in stacked and overlapping modes', () => {
    const series = [
      { id: 's1', label: 'SOQL', data: [{ x: 'W1', y: 10 }, { x: 'W2', y: 20 }] },
      { id: 's2', label: 'Slack', data: [{ x: 'W1', y: 8 }, { x: 'W2', y: 14 }] },
    ];
    const { rerender } = render(<D3AreaChart series={series} stacked ariaLabel="Area stacked" />);
    expect(screen.getByRole('img', { name: 'Area stacked' }).querySelectorAll('path').length).toBe(4);
    rerender(<D3AreaChart series={series} stacked={false} ariaLabel="Area overlap" />);
    expect(screen.getByRole('img', { name: 'Area overlap' }).querySelectorAll('path').length).toBe(4);
  });

  it('renders D3BarChart across grouped, stacked, and horizontal layouts', () => {
    const data = [
      { category: 'RevOps', values: { a: 40, b: 20 } },
      { category: 'DealDesk', values: { a: 30, b: 25 } },
    ];
    const keys = [
      { id: 'a', label: 'Auto' },
      { id: 'b', label: 'Gated' },
    ];
    const { rerender } = render(<D3BarChart data={data} keys={keys} layout="grouped" ariaLabel="Bars" />);
    expect(screen.getByRole('img', { name: 'Bars' }).querySelectorAll('rect.sf-d3-bar').length).toBe(4);
    rerender(<D3BarChart data={data} keys={keys} layout="stacked" ariaLabel="Bars" />);
    expect(screen.getByRole('img', { name: 'Bars' }).querySelectorAll('rect.sf-d3-bar').length).toBe(4);
    rerender(<D3BarChart data={data} keys={keys} layout="horizontal" ariaLabel="Bars" />);
    expect(screen.getByRole('img', { name: 'Bars' }).querySelectorAll('rect.sf-d3-bar').length).toBe(2);
  });

  it('renders D3DonutChart, D3ScatterPlot, D3Heatmap, D3Treemap, D3Sankey, D3ForceGraph, D3RadarChart, D3FunnelChart, D3Histogram, D3GaugeChart, and D3Sparkline', () => {
    render(
      <div>
        <D3DonutChart ariaLabel="Donut" slices={[{ id: '1', label: 'A', value: 60 }, { id: '2', label: 'B', value: 40 }]} />
        <D3ScatterPlot ariaLabel="Scatter" points={[{ id: 'p1', label: 'Acme', x: 100, y: 90, size: 20 }]} />
        <D3Heatmap ariaLabel="Heatmap" rows={['R1']} cols={['C1', 'C2']} cells={[{ row: 'R1', col: 'C1', value: 50 }, { row: 'R1', col: 'C2', value: 90 }]} />
        <D3Treemap ariaLabel="Treemap" items={[{ id: 't1', label: 'SOQL', group: 'SF', value: 120 }, { id: 't2', label: 'Slack', group: 'Comms', value: 80 }]} />
        <D3Sankey ariaLabel="Sankey" nodes={[{ id: 'a', label: 'In' }, { id: 'b', label: 'Out' }]} links={[{ source: 'a', target: 'b', value: 100 }]} />
        <D3ForceGraph ariaLabel="Force" nodes={[{ id: 'n1', label: 'Coord' }, { id: 'n2', label: 'RevOps' }]} links={[{ source: 'n1', target: 'n2' }]} />
        <D3RadarChart ariaLabel="Radar" axes={['A', 'B', 'C']} series={[{ id: 'r1', label: 'v2', values: [90, 80, 95] }]} />
        <D3FunnelChart ariaLabel="Funnel" stages={[{ id: 's1', label: 'Start', value: 100 }, { id: 's2', label: 'End', value: 45 }]} />
        <D3Histogram ariaLabel="Histogram" values={[10, 20, 25, 30, 35, 40, 55]} />
        <D3GaugeChart value={82} label="Quota load" />
        <D3Sparkline ariaLabel="Spark" values={[4, 8, 6, 12, 16]} variant="area" />
      </div>,
    );

    expect(screen.getByRole('img', { name: 'Donut' }).querySelectorAll('path').length).toBe(2);
    expect(screen.getByRole('img', { name: 'Scatter' }).querySelectorAll('circle').length).toBe(1);
    expect(screen.getByRole('img', { name: 'Heatmap' }).querySelectorAll('rect').length).toBe(2);
    expect(screen.getByRole('img', { name: 'Treemap' }).querySelectorAll('rect').length).toBe(2);
    expect(screen.getByRole('img', { name: 'Sankey' }).querySelectorAll('path').length).toBe(1);
    expect(screen.getByRole('img', { name: 'Force' }).querySelectorAll('circle').length).toBe(2);
    expect(screen.getByRole('img', { name: 'Radar' }).querySelectorAll('path').length).toBe(1);
    expect(screen.getByRole('img', { name: 'Funnel' }).querySelectorAll('polygon').length).toBe(2);
    expect(screen.getByRole('img', { name: 'Histogram' }).querySelectorAll('rect').length).toBeGreaterThan(0);
    expect(screen.getByRole('meter', { name: 'Quota load' })).toHaveAttribute('aria-valuenow', '82');
    expect(screen.getByRole('img', { name: 'Spark' }).querySelectorAll('path').length).toBe(2);
  });
});
