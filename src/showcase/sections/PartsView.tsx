import { useState } from 'react';
import { Building2, Plus, ShieldCheck } from 'lucide-react';
import type { AgentColor, StatusKind } from '../../contracts';
import { Badge, Breadcrumb, Button, SegmentedControl } from '../../primitives';
import {
  AgentPicture,
  Chip,
  ChipPair,
  EmptyState,
  GroupHeader,
  JsonView,
  KeyValueList,
  KindLabel,
  PriorityGlyph,
  ListRow,
  PageHead,
  Receipt,
  SearchField,
  SkeletonRows,
  SourceChip,
  StatusGlyph,
  StatusWord,
  ToolRow,
} from '../../parts';
import { FlushKpiStrip, SegmentedGateBar } from '../../patterns';
import { Specimen } from '../Specimen';

const ALL_STATUSES: Array<{ status: StatusKind; note: string }> = [
  { status: 'live', note: 'Healthy active connection' },
  { status: 'ready', note: 'Idle and available' },
  { status: 'running', note: 'Actively executing a task' },
  { status: 'queued', note: 'Waiting for worker slot' },
  { status: 'paused', note: 'Paused by operator or schedule' },
  { status: 'waiting', note: 'Awaiting human approval' },
  { status: 'attention', note: 'Risk red: requires action' },
  { status: 'failed', note: 'Risk red: execution failed' },
  { status: 'archived', note: 'Historical read-only record' },
];

const AGENT_SAMPLES: Array<{ initials: string; name: string; color: AgentColor; status: StatusKind }> = [
  { initials: 'RO', name: 'Revenue Ops', color: 'cobalt', status: 'live' },
  { initials: 'DD', name: 'Deal Desk', color: 'plum', status: 'running' },
  { initials: 'ST', name: 'Support Triage', color: 'forest', status: 'ready' },
  { initials: 'ES', name: 'Escalation Watch', color: 'tomato', status: 'attention' },
  { initials: 'CS', name: 'Chief of Staff', color: 'sun', status: 'waiting' },
  { initials: 'BI', name: 'Briefing Digest', color: 'sky', status: 'paused' },
];

export function PartsView() {
  const [groupOpen, setGroupOpen] = useState(true);
  const [selectedRowId, setSelectedRowId] = useState('rev-lead');
  const [query, setQuery] = useState('');
  const [activeChips, setActiveChips] = useState<string[]>(['Slack DM', 'Write approved']);
  const [receiptKind, setReceiptKind] = useState<'active' | 'applied' | 'undone'>('active');
  const [skeletonShape, setSkeletonShape] = useState<'row' | 'card' | 'turn'>('row');

  const toggleChip = (label: string) => {
    setActiveChips((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  return (
    <div className="studio-stack-lg">
      <div className="studio-section-head">
        <div>
          <h1 className="studio-section-title">Workspace parts</h1>
          <p className="studio-section-sub">
            Production Salesforce Workspace compositions built directly on Salesforce Next primitives. Designed
            for calm operational density without oversized dashboard numerals.
          </p>
        </div>
      </div>

      {/* 1. PageHead + Breadcrumb */}
      <Specimen
        id="parts-pagehead"
        title="Page header and breadcrumb"
        source="Salesforce Next Workspace"
        description="Canonical page header pairing hierarchy breadcrumb, eyebrow metadata, balanced title, explanatory sentence, and primary CTA."
        tokens={['--sfnxt-fg', '--sfnxt-sub', '--sfnxt-t-page', '--sfnxt-line']}
        code={`<PageHead
  breadcrumb={<Breadcrumb items={[{ label: 'Org admin' }, { label: 'Overview' }]} />}
  eyebrow="Salesforce Enterprise Org (org-sf-prod-01)"
  title="Org overview"
  sentence="Inspect active companies, governance telemetry, and emergency controls."
  actions={<Button variant="primary">New company</Button>}
/>`}
      >
        <div className="studio-surface-box">
          <PageHead
            breadcrumb={
              <Breadcrumb
                items={[
                  { label: 'Org admin', onClick: () => undefined },
                  { label: 'Overview' },
                ]}
              />
            }
            eyebrow="Salesforce Enterprise Org (org-sf-prod-01)"
            title="Org overview"
            sentence="Monitor active companies, verify governance delivery, and control org-wide agent safety."
            actions={
              <Button variant="primary" icon={<Plus size={14} />}>
                New company
              </Button>
            }
          />
        </div>
      </Specimen>

      {/* 2. StatusWord & StatusGlyph matrix */}
      <Specimen
        id="parts-status"
        title="Status word and glyph matrix"
        source="Salesforce Next + Quiet Status Rule"
        description="All nine operational states. Only failed and attention ever use risk red; routine healthy and waiting states remain calm and scannable."
        tokens={['--status-live', '--status-info', '--status-risk', '--sfnxt-sub']}
        code={`<StatusWord status="live" />
<StatusWord status="running" />
<StatusWord status="waiting" />
<StatusWord status="attention" />
<StatusWord status="failed" />`}
      >
        <div className="studio-grid-3">
          {ALL_STATUSES.map(({ status, note }) => {
            const isRisk = status === 'failed' || status === 'attention';
            return (
              <div
                key={status}
                className="studio-surface-box"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  padding: 14,
                }}
              >
                <div className="studio-row-between">
                  <StatusWord status={status} />
                  <StatusGlyph status={status} size={15} />
                </div>
                <div className="studio-muted">{note}</div>
                <div className="studio-row">
                  <Badge tone={isRisk ? 'risk' : 'neutral'} size="sm">
                    {isRisk ? 'Risk red reserved' : 'Non-alarming tone'}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </Specimen>

      {/* 3. AgentPicture */}
      <Specimen
        id="parts-agent-picture"
        title="Agent picture variants"
        source="Colourfield Swatch + Next Salesforce Orb"
        description="Two visual treatments sharing the exact same six-color agent ownership palette: structured square swatches for lists and glowing orbs for floating docks."
        tokens={['--tint-cobalt', '--tint-plum', '--tint-forest', '--tint-tomato', '--tint-sun', '--tint-sky']}
        code={`<AgentPicture initials="RO" name="Revenue Ops" color="cobalt" status="live" variant="swatch" />
<AgentPicture initials="RO" name="Revenue Ops" color="cobalt" status="live" variant="orb" />`}
      >
        <div className="studio-grid-2">
          <div className="studio-surface-box">
            <div className="studio-label-cap">Colourfield swatch variant</div>
            <div className="studio-row" style={{ marginTop: 10 }}>
              {AGENT_SAMPLES.map((a) => (
                <div
                  key={`swatch-${a.initials}`}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                >
                  <AgentPicture
                    initials={a.initials}
                    name={a.name}
                    color={a.color}
                    status={a.status}
                    size={40}
                    variant="swatch"
                  />
                  <span className="studio-muted" style={{ fontSize: 11 }}>
                    {a.color}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="studio-surface-box">
            <div className="studio-label-cap">Next Salesforce orb variant</div>
            <div className="studio-row" style={{ marginTop: 10 }}>
              {AGENT_SAMPLES.map((a) => (
                <div
                  key={`orb-${a.initials}`}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                >
                  <AgentPicture
                    initials={a.initials}
                    name={a.name}
                    color={a.color}
                    status={a.status}
                    size={40}
                    variant="orb"
                  />
                  <span className="studio-muted" style={{ fontSize: 11 }}>
                    {a.color}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Specimen>

      {/* 4. ListRow & GroupHeader */}
      <Specimen
        id="parts-list-row"
        title="List rows and collapsible group headers"
        source="Salesforce Next"
        description="Dense scannable workspace rows with optional left agent accents, keyboard selection, and collapsible group headers."
        tokens={['--sfnxt-card', '--sfnxt-line', '--sfnxt-soft', '--tint-cobalt']}
        code={`<GroupHeader label="Active companies" count={3} expanded={open} onToggle={() => setOpen(!open)} />
<ListRow
  title="Revenue Leadership"
  meta="12 members · 4 agents · Slack: Connected"
  leading={<AgentPicture initials="RL" name="Revenue Leadership" color="cobalt" size={34} />}
  trailing={<StatusWord status="live" size="sm" />}
/>`}
      >
        <div className="studio-surface-box" data-list-flush="true" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '13px 20px', borderBottom: '1px solid var(--sfnxt-line)' }}>
            <GroupHeader
              label="Active companies"
              count={3}
              expanded={groupOpen}
              onToggle={() => setGroupOpen((prev) => !prev)}
              actions={
                <Button variant="ghost" size="xs">
                  Manage all
                </Button>
              }
            />
          </div>
          {groupOpen ? (
            <div>
              <ListRow
                title="Revenue Leadership"
                meta="Owner: Alex Rivera · 12 members · 4 agents · SF H360: OBO enforced"
                accentColor="cobalt"
                selected={selectedRowId === 'rev-lead'}
                onClick={() => setSelectedRowId('rev-lead')}
                leading={
                  <AgentPicture initials="RL" name="Revenue Leadership" color="cobalt" size={34} />
                }
                trailing={<StatusWord status="live" label="Connected" size="sm" />}
              />
              <ListRow
                title="Enterprise Sales"
                meta="Owner: Rachel Chen · 19 members · 5 agents · Slack: Pending IT approval"
                accentColor="plum"
                selected={selectedRowId === 'ent-sales'}
                onClick={() => setSelectedRowId('ent-sales')}
                leading={
                  <AgentPicture initials="ES" name="Enterprise Sales" color="plum" size={34} />
                }
                trailing={<StatusWord status="waiting" label="Pending IT" size="sm" />}
              />
              <ListRow
                title="Customer Support"
                meta="Owner: Marcus Levi · 7 members · 3 agents · SF H360: Read-only"
                accentColor="forest"
                selected={selectedRowId === 'cust-sup'}
                onClick={() => setSelectedRowId('cust-sup')}
                leading={
                  <AgentPicture initials="CS" name="Customer Support" color="forest" size={34} />
                }
                trailing={<StatusWord status="paused" label="Paused" size="sm" />}
              />
            </div>
          ) : (
            <div style={{ padding: 16 }} className="studio-muted">
              Group collapsed. Click the header above to expand the company rows.
            </div>
          )}
        </div>
      </Specimen>

      {/* 5. KeyValueList */}
      <Specimen
        id="parts-kv"
        title="Key-value metadata lists"
        source="Salesforce Next"
        description="Replaces giant dashboard KPI stat tiles with calm, structured single-column and two-column key-value pairs."
        tokens={['--sfnxt-card', '--sfnxt-line', '--sfnxt-sub', '--sfnxt-mono']}
        code={`<KeyValueList
  columns={2}
  items={[
    { label: 'Org ID', value: 'org-sf-prod-01', mono: true },
    { label: 'Governance feed', value: <StatusWord status="live" label="Connected" size="sm" /> },
  ]}
/>`}
      >
        <div className="studio-grid-2">
          <div className="studio-surface-box">
            <div className="studio-label-cap">One-column compact metadata</div>
            <KeyValueList
              columns={1}
              density="compact"
              items={[
                { label: 'Destination', value: 'Rohan Governance OTLP' },
                { label: 'Protocol', value: 'OTLP HTTP/protobuf', mono: true },
                { label: 'Last delivery', value: '12s ago (0 dropped)', mono: true },
                {
                  label: 'Status',
                  value: <StatusWord status="live" label="Connected" size="sm" />,
                },
              ]}
            />
          </div>
          <div className="studio-surface-box">
            <div className="studio-label-cap">Two-column enterprise summary</div>
            <KeyValueList
              columns={2}
              items={[
                { label: 'Org ID', value: 'org-sf-prod-01', mono: true },
                { label: 'Environment', value: 'DET Helix' },
                { label: 'Active companies', value: '4 active (1 paused)' },
                { label: '24/7 agents', value: '12 running · 8 scheduled' },
              ]}
            />
          </div>
        </div>
      </Specimen>

      {/* 6. ToolRow */}
      <Specimen
        id="parts-toolrow"
        title="Expandable tool execution rows"
        source="Salesforce Next + Spindle Traces"
        description="Inspectable MCP and Salesforce Headless 360 tool calls with execution duration, status word, and structured trace metadata."
        tokens={['--sfnxt-card', '--sfnxt-line', '--sfnxt-mono', '--status-live']}
        code={`<ToolRow
  label="salesforce.query_opportunities"
  status="ready"
  duration="214 ms"
  summary="Read 14 Q4 enterprise opportunities under OBO"
  details={[{ label: 'Access mode', value: 'OBO Read-only' }]}
/>`}
      >
        <div className="studio-stack-sm">
          <ToolRow
            label="salesforce.query_opportunities"
            status="ready"
            duration="214 ms"
            summary="Read 14 Q4 enterprise opportunities"
            defaultOpen
            details={[
              { label: 'Connector', value: 'Salesforce Headless 360' },
              { label: 'Access mode', value: 'OBO Read-only (alex.rivera@salesforce.com)' },
              { label: 'SOQL filter', value: 'CloseDate = THIS_QUARTER AND Amount >= 250000', mono: true },
              { label: 'Trace ID', value: 'trc_01J9SF4892AX', mono: true },
            ]}
          />
          <ToolRow
            label="salesforce.update_opportunity_stage"
            status="waiting"
            duration="Held"
            summary="Queued for manager approval in Decision Queue"
            details={[
              { label: 'Target record', value: '0068c00000x9Q2PAAU (Acme Global Renewal)', mono: true },
              { label: 'Proposed change', value: 'StageName: Proposal -> Negotiation' },
              { label: 'Policy rule', value: 'Default all Salesforce write tools to human approval' },
            ]}
          />
          <ToolRow
            label="slack.post_ephemeral_link"
            status="failed"
            duration="89 ms"
            summary="Blocked: external Slack Connect channel"
            details={[
              { label: 'Channel ID', value: 'C09EXTSHARE', mono: true },
              { label: 'Policy floor', value: 'Block external Slack Connect channels' },
            ]}
          />
        </div>
      </Specimen>

      {/* 7. SearchField, Chip, ChipPair, SourceChip */}
      <Specimen
        id="parts-search-chips"
        title="Search field, filter chips, key-value chip pairs, and source citations"
        source="Salesforce Next + CAP Grounding"
        description="Filter controls and provenance pills connecting agent claims back to authoritative Salesforce records."
        tokens={['--sfnxt-card', '--sfnxt-line', '--sfnxt-soft', '--action-primary']}
        code={`<SearchField value={query} onChange={setQuery} placeholder="Search by email, run ID, or tool" />
<ChipPair first="Access" second="OBO enforced" />
<SourceChip source="Salesforce" label="Opp 0068c...Q2P" />`}
      >
        <div className="studio-stack">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search by user email, run ID, Salesforce record ID, or tool name"
          />
          <div className="studio-row">
            {['Slack DM', 'Slack channel', 'Write approved', 'Blocked by policy'].map((chip) => (
              <Chip
                key={chip}
                label={chip}
                active={activeChips.includes(chip)}
                onClick={() => toggleChip(chip)}
              />
            ))}
          </div>
          <div className="studio-row">
            <ChipPair first="Origin" second="Slack DM" />
            <ChipPair first="Access" second="OBO enforced" />
            <ChipPair first="Governance" second="Exported" />
            <SourceChip source="Salesforce" label="Acme Global Renewal (0068c...)" />
            <SourceChip source="Slack" label="#exec-pipeline" />
          </div>
        </div>
      </Specimen>

      {/* 8. Receipt */}
      <Specimen
        id="parts-receipt"
        title="Send-hold receipt with interactive undo"
        source="Colourfield Undo Hold"
        description="Displays a calm 15-minute grace window after an approved write or outbound message so humans can undo before final dispatch."
        tokens={['--tint-cobalt', '--sfnxt-card', '--sfnxt-line', '--status-live']}
        code={`<Receipt
  sentence="Opportunity stage update queued for dispatch in 14m 52s."
  sub="Acme Global Renewal · Approved by Alex Rivera"
  agentColor="cobalt"
  progress={0.78}
  actionLabel="Undo"
  onAction={handleUndo}
/>`}
      >
        <div className="studio-stack-sm">
          {receiptKind === 'active' ? (
            <Receipt
              sentence="Opportunity stage update queued for dispatch in 14m 52s."
              sub="Acme Global Renewal (0068c00000x9Q2PAAU) · Approved by Alex Rivera"
              agentColor="cobalt"
              progress={0.78}
              kind="active"
              actionLabel="Undo"
              onAction={() => setReceiptKind('undone')}
            />
          ) : receiptKind === 'undone' ? (
            <Receipt
              sentence="Write action cancelled before dispatch."
              sub="No Salesforce record was modified. Audit event #evt-9082 recorded."
              agentColor="plum"
              kind="undone"
              actionLabel="Re-queue"
              onAction={() => setReceiptKind('active')}
            />
          ) : (
            <Receipt
              sentence="Opportunity stage updated to Negotiation."
              sub="Committed under Alex Rivera OBO token."
              agentColor="forest"
              kind="applied"
              actionLabel="Reset"
              onAction={() => setReceiptKind('active')}
            />
          )}
          <div className="studio-row">
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setReceiptKind('active')}
            >
              Show hold window
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setReceiptKind('applied')}
            >
              Show applied
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setReceiptKind('undone')}
            >
              Show undone
            </Button>
          </div>
        </div>
      </Specimen>

      {/* 9. EmptyState & SkeletonRows */}
      <Specimen
        id="parts-empty-skeleton"
        title="Empty states and loading skeletons"
        source="Salesforce Next"
        description="Calm zero-data guidance and proportional shimmer placeholders for row, card, and conversation turn layouts."
        tokens={['--sfnxt-card', '--sfnxt-soft', '--sfnxt-line', '--sfnxt-sub']}
        code={`<EmptyState
  icon={<Building2 size={22} />}
  heading="No companies created yet"
  body="Create a company to group agents, connectors, and a dedicated Slack app for a team."
  action={<Button variant="primary">Create first company</Button>}
/>
<SkeletonRows count={3} shape="row" />`}
      >
        <div className="studio-grid-2">
          <div className="studio-surface-box">
            <EmptyState
              icon={<Building2 size={22} />}
              heading="No companies created yet"
              body="Create a company to group agents, approved connectors, and a dedicated Slack app for a team."
              action={
                <Button variant="primary" size="sm" icon={<ShieldCheck size={14} />}>
                  Create first company
                </Button>
              }
            />
          </div>
          <div className="studio-surface-box studio-stack">
            <div className="studio-row-between">
              <span className="studio-label-cap" style={{ marginBottom: 0 }}>
                Skeleton shape
              </span>
              <SegmentedControl
                size="sm"
                label="Skeleton shape"
                value={skeletonShape}
                onChange={(val) => setSkeletonShape(val as 'row' | 'card' | 'turn')}
                options={[
                  { value: 'row', label: 'Row' },
                  { value: 'card', label: 'Card' },
                  { value: 'turn', label: 'Turn' },
                ]}
              />
            </div>
            <SkeletonRows count={3} shape={skeletonShape} label="Loading workspace data" />
          </div>
        </div>
      </Specimen>
      <Specimen
        title="PriorityGlyph, KindLabel, JsonView, SegmentedGateBar, and FlushKpiStrip"
        source="src/parts/ContentParts.tsx · src/patterns/VerdictStatusPanel.tsx · src/patterns/WidgetShell.tsx"
        description="Compact entity metadata indicators, expandable JSON payloads, release gate bars, and flush KPI strips."
        code={`<PriorityGlyph priority="urgent" showLabel />
<KindLabel kind="Approval" id="APR-402" />
<SegmentedGateBar segments={segments} />
<FlushKpiStrip items={kpis} />
<JsonView title="contract.counts" data={{ components: 145, tokens: 302 }} />`}
      >
        <div className="studio-stack">
          <div className="studio-row">
            <PriorityGlyph priority="urgent" showLabel />
            <PriorityGlyph priority="high" showLabel />
            <PriorityGlyph priority="medium" showLabel />
            <PriorityGlyph priority="low" showLabel />
            <KindLabel kind="Approval" id="APR-402" />
            <KindLabel kind="Workflow" id="WF-118" />
          </div>
          <SegmentedGateBar
            segments={[
              { id: 'type', label: 'Typecheck', status: 'pass', count: 1 },
              { id: 'color', label: 'Color guard', status: 'pass', count: 0 },
              { id: 'wcag', label: 'WCAG AA', status: 'pass', count: 60 },
              { id: 'tests', label: 'Tests', status: 'pass', count: 37 },
            ]}
          />
          <FlushKpiStrip
            items={[
              { label: 'Components', value: '145', delta: '+88', trend: 'up' },
              { label: 'Contract tokens', value: '302', delta: '6 skins', trend: 'flat' },
              { label: 'WCAG AA checks', value: '60/60', delta: '100%', trend: 'up' },
            ]}
          />
          <JsonView
            title="contract.summary"
            defaultExpanded
            data={{
              package: '@salesforce/next-design-system',
              upstream: 'github:salesforce/next-salesforce-design-system',
              components: 145,
              wcagPass: '60/60',
            }}
          />
        </div>
      </Specimen>
    </div>
  );
}