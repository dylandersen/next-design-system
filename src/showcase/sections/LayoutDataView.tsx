import { useState } from 'react';
import {
  AppShell,
  AutoHeightFrame,
  Box,
  DetailPanel,
  Grid,
  Page,
  PaneLayout,
  PreviewFrame,
  Sidebar,
  SideNav,
  Split,
  Stack,
  TopBar,
} from '../../layout';
import { SchemeIsland } from '../../tokens';
import { Badge, Button, Meter } from '../../primitives';
import {
  Pagination,
  Provenance,
  SavedViews,
  SourceError,
  Stat,
  StatusWord,
  Table,
  TableBar,
  TableToolbar,
  Unavailable,
} from '../../parts';
import { BarChart, ChartFrame, Donut, LineChart, Sparkline, Waterfall } from '../../charts';
import { Specimen } from '../Specimen';

interface AgentRow {
  id: string;
  name: string;
  org: string;
  status: 'live' | 'running' | 'attention';
  runs: number;
  latency: string;
}

const SAMPLE_ROWS: AgentRow[] = [
  { id: 'AG-01', name: 'Deal Desk Advisor', org: 'Northstar Prod', status: 'live', runs: 142, latency: '640ms' },
  { id: 'AG-02', name: 'Case Triage Specialist', org: 'Northstar Prod', status: 'running', runs: 318, latency: '490ms' },
  { id: 'AG-03', name: 'Renewal Risk Scout', org: 'EMEA Sandbox', status: 'attention', runs: 27, latency: '1,420ms' },
];

export function LayoutDataView() {
  const [query, setQuery] = useState('');
  const [view, setView] = useState('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [shellNav, setShellNav] = useState('accounts');
  const [detailOpen, setDetailOpen] = useState(true);

  const visibleRows = SAMPLE_ROWS.filter((r) => {
    const q = query.trim().toLowerCase();
    const matchesQ = !q || r.name.toLowerCase().includes(q) || r.org.toLowerCase().includes(q);
    const matchesView = view === 'all' || r.status === view;
    return matchesQ && matchesView;
  });

  return (
    <div className="studio-section">
      <div className="studio-section-head">
        <div>
          <h1 className="studio-section-title">Layout, data honesty, tables, and charts</h1>
          <p className="studio-section-sub">
            Composable layout primitives, embedded profile frames, honest data states, full table
            workflows, and tokenized visualizations.
          </p>
        </div>
      </div>

      <Specimen
        title="Data honesty: Provenance, SourceError, Unavailable, and Stat"
        source="aiforce-ui + Next"
        description="Never render a failed read as 0. Always label sample, stale, or cached values with their source and timestamp."
        tokens={['--sfnxt-stat-value-fs', '--sfnxt-origin-live', '--sfnxt-origin-stale', '--sfnxt-risk']}
        propsSpec={[
          { name: 'state', type: 'DataState', defaultValue: "'ready'", description: 'Controls ready, loading, empty, unavailable, partial, stale, or error output.' },
          { name: 'provenance', type: 'DataProvenance', description: 'Marks origin (live/sample/stale/cached), source name, and asOf timestamp.' },
          { name: 'onRetry', type: '() => void', description: 'Retry callback rendered inside SourceError when state is error.' },
        ]}
        code={`<Stat
  label="Pipeline coverage"
  value="$4.8M"
  delta="+12%"
  deltaTone="positive"
  provenance={{ origin: 'live', source: 'Salesforce Prod', asOf: '2m ago' }}
/>`}
      >
        <Grid cols={3} gap="md">
          <Stat
            label="Qualified pipeline"
            value="$4.8M"
            delta="+12.4%"
            deltaTone="positive"
            provenance={{ origin: 'live', source: 'Salesforce Prod', asOf: '2m ago' }}
          />
          <Stat
            label="Support CSAT"
            state="unavailable"
            unavailableReason="Survey sync paused by admin"
            provenance={{ origin: 'stale', source: 'Service Cloud', asOf: '3h ago' }}
          />
          <Stat
            label="Slack escalation SLA"
            state="error"
            errorSource="Slack Enterprise Grid"
            onRetry={() => undefined}
          />
        </Grid>
        <div style={{ marginTop: 12 }}>
          <Stack direction="horizontal" gap="sm" wrap align="center">
            <Provenance provenance={{ origin: 'sample', source: 'Demo seed', asOf: 'static' }} />
            <Provenance provenance={{ origin: 'cached', source: 'Edge cache', asOf: '4m ago' }} />
            <Unavailable reason="Permission required" />
          </Stack>
        </div>
        <div style={{ marginTop: 12 }}>
          <SourceError source="Salesforce Sandbox" onRetry={() => undefined} />
        </div>
      </Specimen>

      <Specimen
        title="Table stack: SavedViews, TableToolbar, TableBar, Table, Pagination"
        source="aiforce-ui + Next"
        description="Sortable columns, expandable details, multi-select bulk bar, and saved view tabs."
        tokens={['--sfnxt-row-h', '--sfnxt-state-selected', '--sfnxt-state-hover']}
        code={`<TableToolbar query={query} onQueryChange={setQuery} />
<TableBar selectedCount={selectedIds.length} onClear={() => setSelectedIds([])} actions={<Button size="xs">Pause</Button>} />
<Table columns={columns} rows={rows} selectable selectedIds={selectedIds} onSelectionChange={setSelectedIds} />`}
      >
        <Stack gap="md">
          <SavedViews
            activeId={view}
            onSelect={setView}
            views={[
              { id: 'all', label: 'All agents', count: 3 },
              { id: 'live', label: 'Live', count: 1 },
              { id: 'running', label: 'Running', count: 1 },
              { id: 'attention', label: 'Needs attention', count: 1 },
            ]}
          />
          <TableToolbar
            query={query}
            onQueryChange={setQuery}
            placeholder="Filter agents or orgs"
            actions={<Button variant="primary" size="sm">New agent</Button>}
          />
          <TableBar
            selectedCount={selectedIds.length}
            onClear={() => setSelectedIds([])}
            actions={
              <>
                <Button variant="outline" size="xs">Export CSV</Button>
                <Button variant="danger" size="xs" agentConfirm="Pause selected agents">Pause</Button>
              </>
            }
          />
          <Table
            caption="Active workspace agents"
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            rows={visibleRows}
            renderExpanded={(row) => (
              <Stack direction="horizontal" gap="lg" wrap>
                <span><strong>Agent ID:</strong> {row.id}</span>
                <span><strong>Org:</strong> {row.org}</span>
                <span><strong>Median latency:</strong> {row.latency}</span>
              </Stack>
            )}
            columns={[
              { id: 'name', header: 'Agent', sortable: true, sortValue: (r) => r.name, accessor: (r) => <strong>{r.name}</strong> },
              { id: 'org', header: 'Connected org', accessor: (r) => r.org },
              { id: 'status', header: 'Status', accessor: (r) => <StatusWord status={r.status} /> },
              { id: 'runs', header: 'Runs (24h)', align: 'right', sortable: true, sortValue: (r) => r.runs, accessor: (r) => r.runs },
            ]}
          />
          <Pagination page={page} totalPages={4} totalItems={48} onPageChange={setPage} />
        </Stack>
      </Specimen>

      <Specimen
        title="Tokenized charts and telemetry"
        source="aiforce-ui + Next"
        description="BarChart, LineChart, Donut, Sparkline, Meter, and Waterfall charts using --sfnxt-chart-1..6."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-2', '--sfnxt-chart-3', '--sfnxt-chart-4']}
      >
        <Grid cols={2} gap="md">
          <ChartFrame
            title="Runs by persona"
            subtitle="Last 7 days"
            provenance={{ origin: 'live', source: 'Telemetry', asOf: '1m ago' }}
          >
            <BarChart
              data={[
                { label: 'Sales Ops', value: 420 },
                { label: 'Service Triage', value: 380 },
                { label: 'Deal Desk', value: 265 },
                { label: 'RevOps', value: 190 },
              ]}
            />
          </ChartFrame>

          <ChartFrame title="Resolution distribution" subtitle="5-slice cap">
            <Donut
              centerValue="1,255"
              centerLabel="total runs"
              slices={[
                { label: 'Autonomous', value: 780 },
                { label: 'Human approved', value: 310 },
                { label: 'Escalated', value: 120 },
                { label: 'Blocked by policy', value: 45 },
              ]}
            />
          </ChartFrame>

          <ChartFrame title="Approval latency trend (ms)" subtitle="p50 vs p95">
            <LineChart
              labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
              series={[
                { name: 'p50', values: [320, 290, 310, 260, 240] },
                { name: 'p95', values: [880, 820, 910, 760, 710] },
              ]}
            />
          </ChartFrame>

          <ChartFrame title="MCP tool call waterfall" subtitle="Total turn: 920ms">
            <Waterfall
              totalMs={920}
              spans={[
                { id: '1', label: 'sf.queryAccounts', startMs: 0, durationMs: 240, tone: 'success' },
                { id: '2', label: 'policy.checkDlp', startMs: 240, durationMs: 110, tone: 'default' },
                { id: '3', label: 'slack.postSummary', startMs: 360, durationMs: 420, tone: 'warning' },
                { id: '4', label: 'audit.writeReceipt', startMs: 790, durationMs: 130, tone: 'success' },
              ]}
            />
          </ChartFrame>
        </Grid>

        <div style={{ marginTop: 14 }}>
          <Grid cols={2} gap="md">
            <Box surface="card" pad="md">
              <Stack gap="sm">
                <Meter label="Context window budget" value={78} warnAt={70} dangerAt={90} valueLabel="156k / 200k" />
                <Meter label="Hourly connector rate limit" value={94} warnAt={75} dangerAt={90} valueLabel="940 / 1,000 req" />
              </Stack>
            </Box>
            <Box surface="card" pad="md">
              <Stack direction="horizontal" justify="between" align="center">
                <div>
                  <strong>Inline Sparkline</strong>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Daily active workspace builders</div>
                </div>
                <Sparkline values={[18, 22, 21, 29, 34, 38, 46]} />
              </Stack>
            </Box>
          </Grid>
        </div>
      </Specimen>

      <Specimen
        title="Layout grammar, SchemeIsland, and Embedded Live App frame"
        source="aiforce-ui"
        description="Grid main-aside, local light/dark SchemeIsland, AutoHeightFrame, and PreviewFrame."
        tokens={['--sfnxt-aside-w', '--sfnxt-measure-prose']}
      >
        <Stack gap="md">
          <Grid cols="main-aside" gap="md">
            <Box surface="card" pad="md">
              <strong>Main column</strong>
              <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
                Uses <code>Grid cols=&quot;main-aside&quot;</code> and collapses to one column below 820px.
              </p>
            </Box>
            <SchemeIsland mode="dark" padding="md">
              <Stack gap="xs">
                <Badge tone="info">SchemeIsland mode=&quot;dark&quot;</Badge>
                <span style={{ fontSize: 12.5 }}>Isolated dark surface inside any light or dark page.</span>
              </Stack>
            </SchemeIsland>
          </Grid>

          <PreviewFrame title="Embedded Live App frame (AutoHeightFrame)" defaultWidth="760">
            <AutoHeightFrame title="Account health widget">
              <Box pad="md">
                <Stack direction="horizontal" justify="between" align="center">
                  <span>Rendered with <code>data-sfnxt-profile=&quot;embedded&quot;</code></span>
                  <Badge tone="success">No host theme mutation</Badge>
                </Stack>
              </Box>
            </AutoHeightFrame>
          </PreviewFrame>
        </Stack>
      </Specimen>
      <Specimen
        title="AppShell, TopBar, Sidebar, SideNav, PaneLayout, Split, Page, and DetailPanel"
        source="src/layout/LayoutPrimitives.tsx"
        description="Full application shell chrome and split-pane layout primitives with zero raw color tokens."
        code={`<AppShell topBar={<TopBar title="Salesforce Workspace" />} sidebar={<Sidebar><SideNav items={nav} activeId="accounts" onSelect={setNav} /></Sidebar>}>
  <Page measure="wide">
    <PaneLayout main={<Split left={<Box>Master</Box>} right={<Box>Content</Box>} />} detail={<DetailPanel title="Inspector" />} />
  </Page>
</AppShell>`}
      >
        <Stack gap="md">
          <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--sfnxt-r-card)', overflow: 'hidden', minHeight: 280 }}>
            <AppShell
              topBar={
                <TopBar
                  title="Salesforce Workspace"
                  actions={<Button size="xs" variant="outline" onClick={() => setDetailOpen((v) => !v)}>{detailOpen ? 'Hide inspector' : 'Show inspector'}</Button>}
                />
              }
              sidebar={
                <Sidebar ariaLabel="Workspace demo navigation">
                  <SideNav
                    ariaLabel="Primary sections"
                    activeId={shellNav}
                    onSelect={setShellNav}
                    items={[
                      { id: 'accounts', label: 'Accounts', badge: '14' },
                      { id: 'approvals', label: 'Approvals', badge: '2' },
                      { id: 'governance', label: 'Governance' },
                    ]}
                  />
                </Sidebar>
              }
            >
              <Page measure="wide">
                <PaneLayout
                  nav={<Box pad="sm"><strong>Rail</strong></Box>}
                  main={
                    <Split
                      leftWidth="180px"
                      left={
                        <Box pad="sm">
                          <Stack gap="xs">
                            <strong>Section</strong>
                            <span>Active route: {shellNav}</span>
                          </Stack>
                        </Box>
                      }
                      right={
                        <Box pad="sm">
                          <Stack gap="xs">
                            <strong>Primary canvas</strong>
                            <span>Composed from AppShell, Page, PaneLayout, and Split.</span>
                          </Stack>
                        </Box>
                      }
                    />
                  }
                  detail={
                    detailOpen ? (
                      <DetailPanel
                        eyebrow="Inspector"
                        title="Northstar Renewal"
                        onClose={() => setDetailOpen(false)}
                      >
                        <Stack gap="xs">
                          <span>Live record inspector pane.</span>
                          <Badge tone="success">Synced 2m ago</Badge>
                        </Stack>
                      </DetailPanel>
                    ) : undefined
                  }
                />
              </Page>
            </AppShell>
          </div>
        </Stack>
      </Specimen>
    </div>
  );
}