import { useState } from 'react';
import { SegmentedControl } from '../../primitives';
import {
  ChartFrame,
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
  type D3BarDatum,
  type D3HeatmapCell,
  type D3Series,
} from '../../charts';
import { Specimen } from '../Specimen';

const LINE_SERIES: D3Series[] = [
  {
    id: 'grounded',
    label: 'Grounded runs',
    seriesIndex: 0,
    data: [
      { x: 'Mon', y: 1240 },
      { x: 'Tue', y: 1510 },
      { x: 'Wed', y: 1430 },
      { x: 'Thu', y: 1890 },
      { x: 'Fri', y: 2140 },
      { x: 'Sat', y: 1620 },
      { x: 'Sun', y: 2380 },
    ],
  },
  {
    id: 'approvals',
    label: 'Human-approved writes',
    seriesIndex: 1,
    data: [
      { x: 'Mon', y: 420 },
      { x: 'Tue', y: 510 },
      { x: 'Wed', y: 590 },
      { x: 'Thu', y: 680 },
      { x: 'Fri', y: 820 },
      { x: 'Sat', y: 490 },
      { x: 'Sun', y: 910 },
    ],
  },
  {
    id: 'escalations',
    label: 'Escalations',
    seriesIndex: 5,
    data: [
      { x: 'Mon', y: 84 },
      { x: 'Tue', y: 62 },
      { x: 'Wed', y: 78 },
      { x: 'Thu', y: 51 },
      { x: 'Fri', y: 46 },
      { x: 'Sat', y: 38 },
      { x: 'Sun', y: 42 },
    ],
  },
];

const AREA_SERIES: D3Series[] = [
  {
    id: 'soql',
    label: 'Salesforce SOQL',
    seriesIndex: 0,
    data: [
      { x: 'W1', y: 420 },
      { x: 'W2', y: 510 },
      { x: 'W3', y: 580 },
      { x: 'W4', y: 690 },
      { x: 'W5', y: 760 },
      { x: 'W6', y: 880 },
    ],
  },
  {
    id: 'slack',
    label: 'Slack MCP',
    seriesIndex: 2,
    data: [
      { x: 'W1', y: 260 },
      { x: 'W2', y: 310 },
      { x: 'W3', y: 340 },
      { x: 'W4', y: 410 },
      { x: 'W5', y: 470 },
      { x: 'W6', y: 540 },
    ],
  },
  {
    id: 'docs',
    label: 'Knowledge RAG',
    seriesIndex: 4,
    data: [
      { x: 'W1', y: 180 },
      { x: 'W2', y: 220 },
      { x: 'W3', y: 270 },
      { x: 'W4', y: 310 },
      { x: 'W5', y: 360 },
      { x: 'W6', y: 420 },
    ],
  },
];

const BAR_DATA: D3BarDatum[] = [
  { category: 'Revenue Ops', values: { resolved: 482, gated: 96, escalated: 18 } },
  { category: 'Deal Desk', values: { resolved: 340, gated: 142, escalated: 24 } },
  { category: 'Support Triage', values: { resolved: 620, gated: 54, escalated: 31 } },
  { category: 'SecOps Audit', values: { resolved: 290, gated: 118, escalated: 12 } },
];

const BAR_KEYS = [
  { id: 'resolved', label: 'Autonomous', seriesIndex: 0 },
  { id: 'gated', label: 'Approval-gated', seriesIndex: 3 },
  { id: 'escalated', label: 'Escalated', seriesIndex: 5 },
];

const DONUT_SLICES = [
  { id: 'sfdc', label: 'Salesforce H360', value: 46200, seriesIndex: 0 },
  { id: 'slack', label: 'Slack Workspace', value: 28400, seriesIndex: 1 },
  { id: 'jira', label: 'Jira & GitHub', value: 19100, seriesIndex: 2 },
  { id: 'drive', label: 'Google Drive', value: 14800, seriesIndex: 3 },
  { id: 'other', label: 'Custom MCP', value: 8500, seriesIndex: 4 },
];

const SCATTER_POINTS = [
  { id: 'p1', label: 'Acme Global', x: 420, y: 94, size: 42, group: 'Enterprise' },
  { id: 'p2', label: 'Northstar Fin', x: 680, y: 91, size: 68, group: 'Enterprise' },
  { id: 'p3', label: 'Helios Bio', x: 310, y: 58, size: 31, group: 'At-Risk' },
  { id: 'p4', label: 'Vanguard Logistics', x: 540, y: 82, size: 54, group: 'Enterprise' },
  { id: 'p5', label: 'Kestrel Cloud', x: 185, y: 88, size: 22, group: 'Mid-Market' },
  { id: 'p6', label: 'Boreal Health', x: 240, y: 64, size: 28, group: 'At-Risk' },
  { id: 'p7', label: 'Stratos Energy', x: 760, y: 76, size: 75, group: 'Enterprise' },
  { id: 'p8', label: 'Cobalt Retail', x: 145, y: 96, size: 18, group: 'Mid-Market' },
];

const HEAT_ROWS = ['RevOps', 'Deal Desk', 'Support', 'SecOps'];
const HEAT_COLS = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];
const HEAT_CELLS: D3HeatmapCell[] = [
  { row: 'RevOps', col: '08:00', value: 34 },
  { row: 'RevOps', col: '10:00', value: 82 },
  { row: 'RevOps', col: '12:00', value: 64 },
  { row: 'RevOps', col: '14:00', value: 96 },
  { row: 'RevOps', col: '16:00', value: 88 },
  { row: 'RevOps', col: '18:00', value: 41 },
  { row: 'Deal Desk', col: '08:00', value: 18 },
  { row: 'Deal Desk', col: '10:00', value: 52 },
  { row: 'Deal Desk', col: '12:00', value: 78 },
  { row: 'Deal Desk', col: '14:00', value: 91 },
  { row: 'Deal Desk', col: '16:00', value: 85 },
  { row: 'Deal Desk', col: '18:00', value: 29 },
  { row: 'Support', col: '08:00', value: 72 },
  { row: 'Support', col: '10:00', value: 94 },
  { row: 'Support', col: '12:00', value: 86 },
  { row: 'Support', col: '14:00', value: 79 },
  { row: 'Support', col: '16:00', value: 68 },
  { row: 'Support', col: '18:00', value: 54 },
  { row: 'SecOps', col: '08:00', value: 44 },
  { row: 'SecOps', col: '10:00', value: 38 },
  { row: 'SecOps', col: '12:00', value: 49 },
  { row: 'SecOps', col: '14:00', value: 62 },
  { row: 'SecOps', col: '16:00', value: 74 },
  { row: 'SecOps', col: '18:00', value: 58 },
];

const TREEMAP_ITEMS = [
  { id: 't1', label: 'Opportunity SOQL', group: 'Salesforce', value: 38200 },
  { id: 't2', label: 'Account 360', group: 'Salesforce', value: 26400 },
  { id: 't3', label: 'Quote Approvals', group: 'Salesforce', value: 18900 },
  { id: 't4', label: 'Channel Digests', group: 'Slack', value: 24100 },
  { id: 't5', label: 'DM Triage', group: 'Slack', value: 15200 },
  { id: 't6', label: 'Trust Layer Scan', group: 'Governance', value: 19600 },
  { id: 't7', label: 'OBO Token Check', group: 'Governance', value: 12400 },
  { id: 't8', label: 'Vector Grounding', group: 'Knowledge', value: 21800 },
];

const SANKEY_NODES = [
  { id: 'slack', label: 'Slack Ingress', seriesIndex: 0 },
  { id: 'web', label: 'Web AskDock', seriesIndex: 1 },
  { id: 'trust', label: 'Trust Layer', seriesIndex: 2 },
  { id: 'auto', label: 'Auto-Resolved', seriesIndex: 4 },
  { id: 'gate', label: 'Approval Gate', seriesIndex: 3 },
  { id: 'esc', label: 'Human Escalation', seriesIndex: 5 },
];

const SANKEY_LINKS = [
  { source: 'slack', target: 'trust', value: 640 },
  { source: 'web', target: 'trust', value: 480 },
  { source: 'trust', target: 'auto', value: 780 },
  { source: 'trust', target: 'gate', value: 270 },
  { source: 'trust', target: 'esc', value: 70 },
];

const FORCE_NODES = [
  { id: 'coord', label: 'Coordinator', group: 'Orchestrator', radius: 18 },
  { id: 'revops', label: 'RevOps Agent', group: 'Specialist', radius: 14 },
  { id: 'deal', label: 'Deal Desk', group: 'Specialist', radius: 14 },
  { id: 'legal', label: 'Legal Guard', group: 'Specialist', radius: 13 },
  { id: 'h360', label: 'Headless 360', group: 'MCP Server', radius: 13 },
  { id: 'slack', label: 'Slack MCP', group: 'MCP Server', radius: 12 },
  { id: 'dlp', label: 'Trust DLP', group: 'Policy', radius: 13 },
];

const FORCE_LINKS = [
  { source: 'coord', target: 'revops' },
  { source: 'coord', target: 'deal' },
  { source: 'coord', target: 'legal' },
  { source: 'revops', target: 'h360' },
  { source: 'deal', target: 'h360' },
  { source: 'revops', target: 'slack' },
  { source: 'legal', target: 'dlp' },
  { source: 'deal', target: 'dlp' },
];

const RADAR_AXES = ['Groundedness', 'Tool Accuracy', 'Policy Safety', 'Latency SLA', 'Citation Recall', 'Cost Efficiency'];
const RADAR_SERIES = [
  { id: 'v2', label: 'Agentforce v2 (Candidate)', values: [96, 93, 99, 89, 94, 86], seriesIndex: 0 },
  { id: 'v1', label: 'Baseline v1.8', values: [84, 82, 95, 76, 80, 90], seriesIndex: 3 },
];

const FUNNEL_STAGES = [
  { id: 'f1', label: 'Inbound Prompts', value: 12400 },
  { id: 'f2', label: 'OBO Authorized', value: 11850 },
  { id: 'f3', label: 'Tool Plan Verified', value: 9620 },
  { id: 'f4', label: 'Write Approved', value: 4840 },
  { id: 'f5', label: 'Committed to CRM', value: 4510 },
];

const LATENCY_SAMPLES = [
  112, 134, 148, 165, 172, 180, 189, 195, 204, 210, 218, 224, 232, 240, 248, 255,
  260, 268, 274, 282, 290, 298, 310, 325, 340, 365, 390, 420, 460, 515, 215, 228,
  235, 242, 251, 262, 271, 205, 198, 186, 305, 318, 352, 408, 176, 244, 258, 287,
];

export function ChartsD3View() {
  const [lineCurve, setLineCurve] = useState<'monotone' | 'linear' | 'step'>('monotone');
  const [areaStacked, setAreaStacked] = useState(true);
  const [barLayout, setBarLayout] = useState<'grouped' | 'stacked' | 'horizontal'>('grouped');

  return (
    <div className="studio-section">
      <header className="studio-section-head">
        <div>
          <h1 className="studio-section-title">Charts &amp; D3 library</h1>
          <p className="studio-section-sub">
            14 responsive, interactive, 100% token-driven D3 visualizations powered by d3 &amp; d3-sankey. Zero raw colors — automatically adapts to all 6 skins, 7 palettes, and Light/Dark modes, plus re-exports raw d3 primitives for custom charts.
          </p>
        </div>
      </header>

      {/* 1. D3LineChart */}
      <Specimen
        id="d3-line"
        title="D3LineChart · Multi-series line with crosshair & target"
        source="d3.scalePoint + d3.scaleLinear + d3.line"
        description="Toggle any series in the legend, hover across columns for snapped readouts, and switch between monotone, linear, and step interpolation."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-2', '--sfnxt-chart-6', '--sfnxt-chart-grid']}
        code={`import { D3LineChart } from '@salesforce/next-design-system/charts';

<D3LineChart
  series={series}
  curve="${lineCurve}"
  targetValue={1800}
  targetLabel="Daily SLA target"
/>`}
      >
        <div className="studio-stack">
          <div className="studio-row-between">
            <span className="studio-muted">Curve interpolation:</span>
            <SegmentedControl
              size="sm"
              label="Line curve"
              value={lineCurve}
              onChange={(v) => setLineCurve(v as 'monotone' | 'linear' | 'step')}
              options={[
                { value: 'monotone', label: 'Monotone' },
                { value: 'linear', label: 'Linear' },
                { value: 'step', label: 'Step' },
              ]}
            />
          </div>
          <ChartFrame title="Daily agentic throughput" subtitle="7-day rolling runs with SLA target">
            <D3LineChart
              series={LINE_SERIES}
              curve={lineCurve}
              targetValue={1800}
              targetLabel="SLA target (1.8k)"
            />
          </ChartFrame>
        </div>
      </Specimen>

      {/* 2. D3AreaChart */}
      <Specimen
        id="d3-area"
        title="D3AreaChart · Stacked & overlapping area"
        source="d3.stack + d3.area + d3.curveMonotoneX"
        description="Visualizes cumulative MCP tool volume across connectors with interactive column hover inspection."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-3', '--sfnxt-chart-5']}
        code={`<D3AreaChart series={series} stacked={${areaStacked}} />`}
      >
        <div className="studio-stack">
          <div className="studio-row-between">
            <span className="studio-muted">Stacking mode:</span>
            <SegmentedControl
              size="sm"
              label="Area mode"
              value={areaStacked ? 'stacked' : 'overlap'}
              onChange={(v) => setAreaStacked(v === 'stacked')}
              options={[
                { value: 'stacked', label: 'Stacked' },
                { value: 'overlap', label: 'Overlapping' },
              ]}
            />
          </div>
          <ChartFrame title="Weekly MCP connector calls" subtitle="By tool family">
            <D3AreaChart series={AREA_SERIES} stacked={areaStacked} />
          </ChartFrame>
        </div>
      </Specimen>

      {/* 3. D3BarChart */}
      <Specimen
        id="d3-bar"
        title="D3BarChart · Grouped, stacked & horizontal bars"
        source="d3.scaleBand + d3.scaleLinear + d3.stack"
        description="Compare agent run outcomes across teams in grouped, stacked, or horizontal ranked layouts."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-4', '--sfnxt-chart-6']}
        code={`<D3BarChart data={data} keys={keys} layout="${barLayout}" />`}
      >
        <div className="studio-stack">
          <div className="studio-row-between">
            <span className="studio-muted">Bar layout:</span>
            <SegmentedControl
              size="sm"
              label="Bar layout"
              value={barLayout}
              onChange={(v) => setBarLayout(v as 'grouped' | 'stacked' | 'horizontal')}
              options={[
                { value: 'grouped', label: 'Grouped' },
                { value: 'stacked', label: 'Stacked' },
                { value: 'horizontal', label: 'Horizontal' },
              ]}
            />
          </div>
          <ChartFrame title="Agent outcome breakdown" subtitle="Autonomous vs approval-gated vs escalated">
            <D3BarChart data={BAR_DATA} keys={BAR_KEYS} layout={barLayout} />
          </ChartFrame>
        </div>
      </Specimen>

      {/* 4. D3DonutChart & D3GaugeChart */}
      <Specimen
        id="d3-donut-gauge"
        title="D3DonutChart & D3GaugeChart · Proportional slices & threshold dials"
        source="d3.pie + d3.arc"
        description="Interactive donut ring with live center KPI updates on hover, paired with semicircular threshold gauges for SLA & quota monitoring."
        tokens={['--sfnxt-chart-1', '--status-success', '--status-warning', '--sfnxt-risk']}
        code={`<D3DonutChart slices={slices} centerLabel="Total calls" />
<D3GaugeChart value={82} warnAt={75} dangerAt={90} label="Context load" />`}
      >
        <div className="studio-grid-2">
          <ChartFrame title="Connector share" subtitle="Last 30 days">
            <D3DonutChart slices={DONUT_SLICES} centerLabel="Total calls" />
          </ChartFrame>
          <ChartFrame title="Operational threshold gauges" subtitle="Live SLA dials">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-around', gap: 16 }}>
              <D3GaugeChart value={64} warnAt={75} dangerAt={90} label="Groundedness" size={175} />
              <D3GaugeChart value={82} warnAt={75} dangerAt={90} label="Context load" size={175} />
              <D3GaugeChart value={94} warnAt={75} dangerAt={90} label="Rate quota" size={175} />
            </div>
          </ChartFrame>
        </div>
      </Specimen>

      {/* 5. D3ScatterPlot */}
      <Specimen
        id="d3-scatter"
        title="D3ScatterPlot · Multi-group bubble & quadrant scatter"
        source="d3.scaleLinear + d3.scaleSqrt"
        description="Plot deal ARR against account health score with proportional bubble radius and automatic quadrant guides."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-2', '--sfnxt-chart-3']}
        code={`<D3ScatterPlot
  points={points}
  xLabel="ARR ($K)"
  yLabel="Account Health (%)"
  showQuadrants
/>`}
      >
        <ChartFrame title="Renewal portfolio risk vs ARR" subtitle="Bubble area proportional to contract value">
          <D3ScatterPlot
            points={SCATTER_POINTS}
            xLabel="Annual Recurring Revenue ($K)"
            yLabel="Health Score (%)"
            xFormatter={(v) => `$${v}k`}
            yFormatter={(v) => `${v}%`}
          />
        </ChartFrame>
      </Specimen>

      {/* 6. D3Heatmap */}
      <Specimen
        id="d3-heatmap"
        title="D3Heatmap · 2D matrix heatmap with explicit values"
        source="d3.scaleBand + tokenized color-mix intensity"
        description="Never encodes data by color alone: every matrix cell pairs tokenized intensity with explicit numeric values and hover inspection."
        tokens={['--sfnxt-chart-1', '--surface-raised', '--text-primary']}
        code={`<D3Heatmap rows={rows} cols={cols} cells={cells} showValues />`}
      >
        <ChartFrame title="Agent concurrency by hour (UTC)" subtitle="Active sessions per specialist team">
          <D3Heatmap rows={HEAT_ROWS} cols={HEAT_COLS} cells={HEAT_CELLS} />
        </ChartFrame>
      </Specimen>

      {/* 7. D3Treemap */}
      <Specimen
        id="d3-treemap"
        title="D3Treemap · Squarified hierarchical treemap"
        source="d3.hierarchy + d3.treemapSquarify"
        description="Proportional breakdown of tool invocations grouped by system family."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-2', '--sfnxt-chart-3', '--sfnxt-chart-4']}
        code={`<D3Treemap items={items} />`}
      >
        <ChartFrame title="Tool call volume by connector & action" subtitle="Hierarchical squarified layout">
          <D3Treemap items={TREEMAP_ITEMS} />
        </ChartFrame>
      </Specimen>

      {/* 8. D3Sankey */}
      <Specimen
        id="d3-sankey"
        title="D3Sankey · Multi-stage flow diagram"
        source="d3-sankey (sankey + sankeyLinkHorizontal)"
        description="Traces prompt ingress through the Einstein Trust Layer into autonomous resolution, approval gates, and human escalations."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-2', '--sfnxt-chart-5', '--sfnxt-chart-6']}
        code={`<D3Sankey nodes={nodes} links={links} />`}
      >
        <ChartFrame title="Agentic execution flow" subtitle="Hover any flow link to isolate throughput">
          <D3Sankey nodes={SANKEY_NODES} links={SANKEY_LINKS} />
        </ChartFrame>
      </Specimen>

      {/* 9. D3ForceGraph */}
      <Specimen
        id="d3-force"
        title="D3ForceGraph · Force-directed agent & MCP network"
        source="d3.forceSimulation + forceLink + forceManyBody + forceCollide"
        description="Interactive knowledge/swarm topology; hover or click any node to spotlight its connected neighbors."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-2', '--sfnxt-chart-3', '--border-strong']}
        code={`<D3ForceGraph nodes={nodes} links={links} />`}
      >
        <ChartFrame title="Agent swarm & MCP dependency graph" subtitle="Click or hover a node to inspect edges">
          <D3ForceGraph nodes={FORCE_NODES} links={FORCE_LINKS} />
        </ChartFrame>
      </Specimen>

      {/* 10. D3RadarChart & D3FunnelChart */}
      <Specimen
        id="d3-radar-funnel"
        title="D3RadarChart & D3FunnelChart · Multi-axis rubric & pipeline funnel"
        source="d3.lineRadial + d3.scaleLinear"
        description="Compare candidate vs baseline agent models across 6 eval dimensions alongside a stage-by-stage authorization funnel."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-4', '--sfnxt-chart-grid']}
        code={`<D3RadarChart axes={axes} series={series} />
<D3FunnelChart stages={stages} />`}
      >
        <div className="studio-grid-2">
          <ChartFrame title="Model evaluation radar" subtitle="Candidate v2 vs Baseline v1.8">
            <D3RadarChart axes={RADAR_AXES} series={RADAR_SERIES} />
          </ChartFrame>
          <ChartFrame title="Write authorization funnel" subtitle="Prompt-to-CRM conversion">
            <D3FunnelChart stages={FUNNEL_STAGES} />
          </ChartFrame>
        </div>
      </Specimen>

      {/* 11. D3Histogram & D3Sparkline */}
      <Specimen
        id="d3-histogram-sparkline"
        title="D3Histogram & D3Sparkline · Latency distribution & inline sparklines"
        source="d3.bin + d3.mean + d3.median"
        description="Automatic statistical binning with p50 median guide, plus compact line, area, and bar sparklines for KPI tables."
        tokens={['--sfnxt-chart-2', '--status-warning', '--sfnxt-chart-1']}
        code={`<D3Histogram values={latencySamples} unit="ms" />
<D3Sparkline values={[12, 18, 16, 24, 28, 34]} variant="area" />`}
      >
        <div className="studio-stack">
          <ChartFrame title="MCP tool latency distribution" subtitle="48 recent Salesforce SOQL queries with p50 marker">
            <D3Histogram values={LATENCY_SAMPLES} unit="ms" />
          </ChartFrame>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', padding: '8px 4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="studio-muted">Area sparkline:</span>
              <D3Sparkline values={[14, 19, 17, 25, 29, 34, 31, 42]} variant="area" seriesIndex={0} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="studio-muted">Line sparkline:</span>
              <D3Sparkline values={[32, 28, 30, 24, 21, 19, 15, 12]} variant="line" seriesIndex={5} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="studio-muted">Bar sparkline:</span>
              <D3Sparkline values={[10, 14, 22, 18, 29, 25, 36, 40]} variant="bar" seriesIndex={4} />
            </div>
          </div>
        </div>
      </Specimen>
    </div>
  );
}
