import { useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { AgentIdentity } from '../../contracts';
import { Button, SegmentedControl } from '../../primitives';
import { ListRow, StatusWord } from '../../parts';
import {
  AgentMemoryPanel,
  AgentOrb,
  AgentPresenceCard,
  ApprovalGate,
  ArtifactCard,
  AskCard,
  AskDock,
  ChangeReview,
  ContextBudgetMeter,
  CoordinatingGroup,
  DelegationGraph,
  DelegationScopeCard,
  DraftCard,
  EvalScorecard,
  FollowUps,
  GroundedAnswer,
  GuardrailPolicyCard,
  Handoff,
  HeartbeatStrip,
  HumanEscalationCard,
  LivenessRing,
  Milestone,
  OrbStack,
  ReadinessChecklist,
  ReasoningTrace,
  RunTimeline,
  StepsSummary,
  SuggestionCard,
  ThinkingLine,
  ToolPlanTimeline,
  ToolStep,
  TurnHead,
  VerdictStatusPanel,
  WidgetShell,
  type GateSegment,
  type ModeOption,
  type PlanStep,
} from '../../patterns';
import { Specimen } from '../Specimen';

const ROSTER_AGENTS: AgentIdentity[] = [
  {
    id: 'rev-ops',
    name: 'Revenue Ops',
    role: 'Pipeline hygiene and forecast risk',
    initials: 'RO',
    color: 'cobalt',
    status: 'live',
    channels: ['#exec-pipeline', 'Slack DM'],
    model: 'Claude 3.7 Sonnet',
  },
  {
    id: 'deal-desk',
    name: 'Deal Desk',
    role: 'Discount guardrails and quote approvals',
    initials: 'DD',
    color: 'plum',
    status: 'running',
    channels: ['#deal-approvals', 'Salesforce'],
    model: 'Claude 3.7 Sonnet',
  },
  {
    id: 'support-triage',
    name: 'Support Triage',
    role: 'Escalation routing and SLA watch',
    initials: 'ST',
    color: 'forest',
    status: 'ready',
    channels: ['#tier2-triage', 'Service Cloud'],
    model: 'Gemini 2.5 Pro',
  },
];

const PLAN_STEPS: PlanStep[] = [
  {
    id: 'step-1',
    title: 'Verify caller identity and Salesforce OBO token',
    tool: 'auth.verify_obo_session',
    status: 'ready',
    duration: '42 ms',
    output: 'Principal: alex.rivera@salesforce.com\nScope: salesforce_h360_read\nSharing rules: Enforced',
  },
  {
    id: 'step-2',
    title: 'Query Q4 enterprise renewals over $250K',
    tool: 'salesforce.soql_query',
    status: 'ready',
    duration: '218 ms',
    output: 'Matched 14 opportunities totaling $6.4M ARR.\n3 deals flagged with stalled next steps > 14 days.',
  },
  {
    id: 'step-3',
    title: 'Draft stage update for Acme Global Renewal',
    tool: 'salesforce.prepare_record_patch',
    status: 'waiting',
    duration: 'Held for approval',
    output: 'Record: 0068c00000x9Q2PAAU\nStageName: "Proposal" -> "Negotiation"\nCloseDate: "2026-12-18" -> "2026-12-11"',
  },
  {
    id: 'step-4',
    title: 'Post executive digest to #exec-pipeline',
    tool: 'slack.post_channel_reply',
    status: 'queued',
    duration: 'Pending step 3',
    output: 'Waiting on approval gate decision before posting summary thread.',
  },
];

const DEPLOYMENT_MODES: ModeOption[] = [
  {
    id: 'det-helix',
    title: 'DET Helix managed VPC',
    subtitle: 'Isolated single-tenant Salesforce VPC with pre-wired Secrets Manager and OTLP sink.',
    badge: 'Recommended',
    items: [
      {
        id: 'c1',
        label: 'Okta SAML 2.0 and SCIM 2.0 verified',
        detail: 'Auto-deprovisioning revokes web sessions, Slack links, and OBO tokens.',
        status: 'ready',
      },
      {
        id: 'c2',
        label: 'Mandatory governance OTLP feed connected',
        detail: '1,428 events delivered in the last 24 hours with 0 dropped.',
        status: 'ready',
      },
      {
        id: 'c3',
        label: 'Company Slack app Socket Mode verified',
        detail: 'Outbound WebSocket active; no public inbound ingress exposed.',
        status: 'ready',
      },
      {
        id: 'c4',
        label: 'Salesforce Headless 360 OBO certificate rotation',
        detail: 'Scheduled rotation check pending final IT sign-off.',
        status: 'pending',
      },
    ],
  },
  {
    id: 'self-hosted',
    title: 'Self-hosted AWS enterprise account',
    subtitle: 'Run the Salesforce Workspace container stack inside your own AWS VPC and Postgres.',
    badge: 'BYO Cloud',
    items: [
      {
        id: 's1',
        label: 'Postgres 16 encrypted cluster reachable',
        detail: 'TLS 1.3 enforced with KMS customer-managed key.',
        status: 'ready',
      },
      {
        id: 's2',
        label: 'Outbound proxy allowlist for api.salesforce.com and slack.com',
        detail: 'Awaiting NSEC egress ticket approval.',
        status: 'pending',
      },
      {
        id: 's3',
        label: 'Public HTTPS webhook ingress disabled',
        detail: 'Blocked until Socket Mode enforcement flag is enabled.',
        status: 'blocked',
      },
    ],
  },
];

export function PatternsView() {
  const [selectedAgentId, setSelectedAgentId] = useState('rev-ops');
  const [dockLog, setDockLog] = useState<Array<{ agentName: string; prompt: string; time: string }>>([
    {
      agentName: 'Revenue Ops',
      prompt: 'Summarize Q4 enterprise renewals over $250K with no activity in 14 days.',
      time: 'Just now',
    },
  ]);

  const [activeCardId, setActiveCardId] = useState('rev-ops');
  const [verdictMode, setVerdictMode] = useState<'ready' | 'watch' | 'blocked'>('ready');
  const [deployModeId, setDeployModeId] = useState('det-helix');

  const handleDockSubmit = (prompt: string, agentId: string) => {
    const agent = ROSTER_AGENTS.find((a) => a.id === agentId);
    setDockLog((prev) => [
      {
        agentName: agent?.name ?? agentId,
        prompt,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 3),
    ]);
  };

  const verdictConfig: Record<
    'ready' | 'watch' | 'blocked',
    { headline: string; summary: string; segments: GateSegment[] }
  > = {
    ready: {
      headline: 'Enterprise launch gates passed',
      summary:
        'Identity, governance telemetry, Salesforce OBO enforcement, and Slack Socket Mode checks are healthy across all active companies.',
      segments: [
        { id: 'g1', label: 'Identity and SSO', status: 'pass', count: 4 },
        { id: 'g2', label: 'Governance OTLP', status: 'pass', count: 3 },
        { id: 'g3', label: 'Connector allowlist', status: 'pass', count: 4 },
        { id: 'g4', label: 'Optional drills', status: 'pending', count: 1 },
      ],
    },
    watch: {
      headline: 'Launch readiness under review',
      summary:
        'One regional company is waiting on Enterprise Grid Slack app approval from IT before enabling channel routing.',
      segments: [
        { id: 'g1', label: 'Identity and SSO', status: 'pass', count: 4 },
        { id: 'g2', label: 'Governance OTLP', status: 'pass', count: 3 },
        { id: 'g3', label: 'Slack IT approval', status: 'warn', count: 2 },
        { id: 'g4', label: 'Pending verification', status: 'pending', count: 1 },
      ],
    },
    blocked: {
      headline: 'Deployment blocked by mandatory policy check',
      summary:
        'Governance telemetry sink returned 3 consecutive HTTP 503 responses. Resolve before enabling autonomous writes.',
      segments: [
        { id: 'g1', label: 'Identity and SSO', status: 'pass', count: 4 },
        { id: 'g2', label: 'Governance OTLP', status: 'fail', count: 2 },
        { id: 'g3', label: 'Connector allowlist', status: 'warn', count: 1 },
        { id: 'g4', label: 'Scheduled checks', status: 'pending', count: 1 },
      ],
    },
  };

  const activeVerdict = verdictConfig[verdictMode];

  return (
    <div className="studio-stack-lg">
      <div className="studio-section-head">
        <div>
          <h1 className="studio-section-title">Agentic patterns</h1>
          <p className="studio-section-sub">
            Cross-team patterns synthesizing Next Salesforce Obsidian, Colourfield safety holds,
            Spindle approval gates, Command Center launch verdicts, and Prism readiness checklists.
          </p>
        </div>
      </div>

      {/* 1. AskDock */}
      <Specimen
        id="pat-ask-dock"
        title="AskDock floating composer"
        source="Next Salesforce Obsidian + Liquid Glass"
        description="Command-bar composer with live agent switching, Cmd+K focus shortcut, quick prompts, and live dispatch log."
        tokens={['--sfnxt-card', '--sfnxt-line', '--action-primary', '--tint-cobalt']}
        code={`<AskDock
  agents={agents}
  selectedAgentId={agentId}
  onSelectAgent={setAgentId}
  quickPrompts={['Review Q4 forecast risk', 'Check pending write approvals']}
  onSubmit={(prompt, id) => dispatchPrompt(prompt, id)}
/>`}
      >
        <div className="studio-stack">
          <AskDock
            agents={ROSTER_AGENTS}
            selectedAgentId={selectedAgentId}
            onSelectAgent={setSelectedAgentId}
            placeholder="Ask a Salesforce agent to query records or draft an update"
            quickPrompts={[
              'Review Q4 forecast risk',
              'Check pending write approvals',
              'Summarize #exec-pipeline blockers',
            ]}
            onSubmit={handleDockSubmit}
          />
          <div className="studio-log-box studio-stack-sm">
            <div className="studio-label-cap" style={{ marginBottom: 0 }}>
              Recent dispatches
            </div>
            {dockLog.map((entry, idx) => (
              <div key={`${entry.time}-${idx}`} className="studio-row-between">
                <span>
                  <strong>{entry.agentName}:</strong> {entry.prompt}
                </span>
                <span className="studio-mono studio-muted">{entry.time}</span>
              </div>
            ))}
          </div>
        </div>
      </Specimen>

      {/* 2. AgentPresenceCard */}
      <Specimen
        id="pat-agent-cards"
        title="Agent presence roster"
        source="Colourfield + Next Salesforce"
        description="Three-card specialist roster combining 6px color-coded ownership bands, active task summaries, routed Slack channels, and model metadata."
        tokens={['--tint-cobalt', '--tint-plum', '--tint-forest', '--sfnxt-card']}
        code={`<AgentPresenceCard
  agent={revenueOpsAgent}
  activeTask="Monitoring 14 enterprise renewals closing before Dec 31"
  lastRun="2m ago"
  selected={selectedId === revenueOpsAgent.id}
  onOpen={() => setSelectedId(revenueOpsAgent.id)}
/>`}
      >
        <div className="studio-grid-3">
          <AgentPresenceCard
            agent={ROSTER_AGENTS[0]}
            activeTask="Monitoring 14 enterprise renewals closing before Dec 31 under Alex Rivera OBO."
            lastRun="2m ago"
            selected={activeCardId === 'rev-ops'}
            onOpen={() => setActiveCardId('rev-ops')}
          />
          <AgentPresenceCard
            agent={ROSTER_AGENTS[1]}
            activeTask="Validating 22% multi-year discount request for Acme Global Renewal."
            lastRun="Running now"
            selected={activeCardId === 'deal-desk'}
            onOpen={() => setActiveCardId('deal-desk')}
          />
          <AgentPresenceCard
            agent={ROSTER_AGENTS[2]}
            activeTask="Watching P1 enterprise support queues with 15-minute SLA threshold."
            lastRun="11m ago"
            selected={activeCardId === 'support-triage'}
            onOpen={() => setActiveCardId('support-triage')}
          />
        </div>
      </Specimen>

      {/* 3. ApprovalGate */}
      <Specimen
        id="pat-approval-gate"
        title="Approval gate with diff and 15-minute undo receipt"
        source="Spindle + Colourfield Safety"
        description="Human-in-the-loop write gate with structured diff preview, Decline always positioned left of Approve, and an interactive 15-minute send hold receipt on approval."
        tokens={['--tint-plum', '--sfnxt-card', '--status-live', '--status-risk']}
        code={`<ApprovalGate
  agent={dealDeskAgent}
  title="Update opportunity stage and close date"
  summary="Moves Acme Global Renewal to Negotiation after signed security addendum."
  target="Salesforce · Opportunity 0068c00000x9Q2PAAU"
  riskLevel="elevated"
  diff={[
    { type: 'remove', text: 'StageName: "Proposal"' },
    { type: 'add', text: 'StageName: "Negotiation"' },
  ]}
/>`}
      >
        <ApprovalGate
          agent={ROSTER_AGENTS[1]}
          title="Update opportunity stage and close date"
          summary="Moves Acme Global Renewal to Negotiation and aligns expected close date following security addendum review."
          target="Salesforce · Opportunity 0068c00000x9Q2PAAU"
          riskLevel="elevated"
          holdWindowMinutes={15}
          diff={[
            { type: 'context', text: 'Account: "Acme Global Corp" ($420,000 ARR)' },
            { type: 'remove', text: 'StageName: "Proposal"' },
            { type: 'add', text: 'StageName: "Negotiation"' },
            { type: 'remove', text: 'CloseDate: "2026-12-18"' },
            { type: 'add', text: 'CloseDate: "2026-12-11"' },
          ]}
        />
      </Specimen>

      {/* 4. VerdictStatusPanel + SegmentedGateBar */}
      <Specimen
        id="pat-verdict"
        title="Verdict status panel and segmented gate bar"
        source="Command Center v5"
        description="Executive launch readiness header with proportional pass/warn/fail/pending check bar. Switch verdict states to inspect visual hierarchy."
        tokens={['--status-live', '--status-warning', '--status-risk', '--sfnxt-card']}
        code={`<VerdictStatusPanel
  verdict="ready"
  headline="Enterprise launch gates passed"
  summary="All mandatory governance, SSO, and OBO checks are healthy."
  segments={segments}
  updatedAt="2m ago"
/>`}
      >
        <div className="studio-stack">
          <div className="studio-row-between">
            <span className="studio-muted">Preview readiness state:</span>
            <SegmentedControl
              size="sm"
              label="Verdict state"
              value={verdictMode}
              onChange={(val) => setVerdictMode(val as 'ready' | 'watch' | 'blocked')}
              options={[
                { value: 'ready', label: 'Ready' },
                { value: 'watch', label: 'Watch' },
                { value: 'blocked', label: 'Blocked' },
              ]}
            />
          </div>
          <VerdictStatusPanel
            verdict={verdictMode}
            headline={activeVerdict.headline}
            summary={activeVerdict.summary}
            segments={activeVerdict.segments}
            updatedAt="2m ago"
            actions={
              <Button variant="secondary" size="sm" icon={<RefreshCw size={13} />}>
                Re-run checks
              </Button>
            }
          />
        </div>
      </Specimen>

      {/* 5. WidgetShell + FlushKpiStrip */}
      <Specimen
        id="pat-widget-shell"
        title="Embedded widget shell and flush KPI strip"
        source="AIforce UI Kit + SLDS+"
        description="Compact embedded Salesforce intelligence widget combining source provenance, flush inline metrics without oversized hero tiles, and scannable deal rows."
        tokens={['--sfnxt-card', '--sfnxt-line', '--status-live', '--sfnxt-sub']}
        code={`<WidgetShell
  title="Q4 enterprise renewal watch"
  subtitle="Scoped to your Salesforce Headless 360 sharing rules"
  source="Headless 360 OBO"
  kpis={[
    { label: 'Tracked renewals', value: '14', delta: '+2 wk', trend: 'up' },
    { label: 'At-risk ARR', value: '$1.15M', delta: '-12%', trend: 'down' },
  ]}
>
  ...
</WidgetShell>`}
      >
        <WidgetShell
          title="Q4 enterprise renewal watch"
          subtitle="Live snapshot scoped to Alex Rivera Salesforce sharing rules."
          source="Headless 360 OBO"
          kpis={[
            { label: 'Tracked renewals', value: '14', delta: '+2 this week', trend: 'up' },
            { label: 'Committed ARR', value: '$5.25M', delta: '+8.4%', trend: 'up' },
            { label: 'Stalled > 14d', value: '3 deals', delta: '-1 deal', trend: 'down' },
            { label: 'Pending writes', value: '2', delta: 'In queue', trend: 'flat' },
          ]}
          actions={
            <Button variant="ghost" size="sm" iconRight={<ExternalLink size={13} />}>
              Open in Salesforce
            </Button>
          }
        >
          <div className="studio-stack-sm">
            <ListRow
              title="Acme Global Renewal"
              meta="$420,000 ARR · Stage: Proposal -> Negotiation (awaiting approval)"
              accentColor="cobalt"
              trailing={<StatusWord status="waiting" label="Approval queued" size="sm" />}
            />
            <ListRow
              title="Northstar Financial Expansion"
              meta="$680,000 ARR · Security review signed · Ready for order form"
              accentColor="forest"
              trailing={<StatusWord status="live" label="On track" size="sm" />}
            />
            <ListRow
              title="Helios BioSciences Renewal"
              meta="$310,000 ARR · Champion inactive for 16 days"
              accentColor="tomato"
              trailing={<StatusWord status="attention" label="Needs outreach" size="sm" />}
            />
          </div>
        </WidgetShell>
      </Specimen>

      {/* 6. ToolPlanTimeline */}
      <Specimen
        id="pat-tool-timeline"
        title="Tool execution plan timeline"
        source="Spindle + CAP Run Rail"
        description="Four-step execution rail showing OBO verification, Salesforce SOQL query, approval-gated write patch, and queued Slack summary with expandable outputs."
        tokens={['--sfnxt-card', '--sfnxt-line', '--sfnxt-mono', '--status-live']}
        code={`<ToolPlanTimeline
  title="Revenue Ops renewal check · run_94f2a"
  steps={planSteps}
/>`}
      >
        <ToolPlanTimeline
          title="Revenue Ops renewal check · run_94f2a"
          steps={PLAN_STEPS}
        />
      </Specimen>

      {/* 7. ReadinessChecklist */}
      <Specimen
        id="pat-readiness"
        title="Hosting mode selector and inline readiness checklist"
        source="Prism + DET Onboarding"
        description="Radio-card deployment selector paired with a live environment readiness checklist showing ready, pending, and blocked checks."
        tokens={['--sfnxt-card', '--action-primary', '--status-live', '--status-risk']}
        code={`<ReadinessChecklist
  modes={deploymentModes}
  selectedModeId={deployModeId}
  onSelectMode={setDeployModeId}
/>`}
      >
        <ReadinessChecklist
          modes={DEPLOYMENT_MODES}
          selectedModeId={deployModeId}
          onSelectMode={setDeployModeId}
        />
      </Specimen>

      {/* 8. ReasoningTrace */}
      <Specimen
        id="pat-reasoning"
        title="Extended reasoning trace (Chain-of-Thought)"
        source="Agentic Patterns · Reasoning"
        description="Collapsible extended-thinking trace displaying model identity, live thinking pulse, duration, thinking token count, and expandable reasoning steps."
        tokens={['--sfnxt-card', '--accent-violet', '--tint-info', '--sfnxt-mono']}
        code={`<ReasoningTrace
  model="Agentforce Reasoning v2"
  durationLabel="2.4s"
  thinkingTokens={1840}
  streaming
  steps={steps}
/>`}
      >
        <ReasoningTrace
          model="Agentforce Reasoning v2"
          durationLabel="2.4s"
          thinkingTokens={1840}
          streaming
          steps={[
            {
              id: 'r1',
              label: 'Resolve caller OBO sharing rules',
              detail: 'Scoped SOQL query to Alex Rivera territory (Enterprise West) via Headless 360 OBO token.',
              durationMs: 140,
              status: 'done',
            },
            {
              id: 'r2',
              label: 'Cross-reference signed security addendum',
              detail: 'Matched Legal Docs #SEC-4419 signed Nov 26 with Acme Global Opportunity 0068c00000x9Q2PAAU.',
              durationMs: 680,
              status: 'done',
            },
            {
              id: 'r3',
              label: 'Verify stage transition guardrail',
              detail: 'ARR ($420K) exceeds autonomous write cap ($250K); routing update through human ApprovalGate.',
              durationMs: 410,
              status: 'active',
            },
          ]}
        />
      </Specimen>

      {/* 9. GroundedAnswer + CitationChip */}
      <Specimen
        id="pat-grounded"
        title="Grounded answer with interactive citation provenance"
        source="Agentic Patterns · Grounding"
        description="Inline numbered citations click-expand verifiable Salesforce, Slack, and Legal source excerpts with freshness and match confidence."
        tokens={['--sfnxt-card', '--tint-info', '--accent-info', '--status-success']}
        code={`<GroundedAnswer
  agentName="Deal Desk Copilot"
  segments={segments}
  sources={sources}
/>`}
      >
        <GroundedAnswer
          agentName="Deal Desk Copilot"
          groundedRatio="100% grounded"
          segments={[
            {
              text: 'Acme Global Renewal ($420K ARR) cleared SOC2 security review on Nov 26 and is eligible to advance from Proposal to Negotiation.',
              citationIds: ['c1', 'c2'],
            },
            {
              text: 'Because the requested 14% multi-year discount sits 2 points above standard tier, CFO sign-off is required before issuing the order form.',
              citationIds: ['c3'],
            },
          ]}
          sources={[
            {
              id: 'c1',
              index: 1,
              title: 'Acme Global Renewal Opportunity',
              system: 'Salesforce H360',
              recordRef: 'Opp/0068c00000x9Q2PAAU',
              excerpt: 'Amount: $420,000 ARR · Stage: Proposal · CloseDate: 2026-12-18 · Renewal Term: 36 months.',
              freshness: 'Synced 2m ago',
              confidence: 0.98,
            },
            {
              id: 'c2',
              index: 2,
              title: 'Security Addendum #SEC-4419',
              system: 'Google Drive',
              recordRef: 'Legal/2026/Acme-Addendum.pdf',
              excerpt: 'Zero-data-retention and EU regional residency clauses countersigned by Acme CISO on 2026-11-26.',
              freshness: 'Verified Nov 26',
              confidence: 0.95,
            },
            {
              id: 'c3',
              index: 3,
              title: 'FY27 Enterprise Discount Matrix',
              system: 'Confluence',
              recordRef: 'REVOPS-POLICY-19',
              excerpt: 'Discounts >12% on contracts over $250K ARR require Deal Desk + Finance VP approval.',
              freshness: 'Policy v3.4',
              confidence: 0.94,
            },
          ]}
        />
      </Specimen>

      {/* 10. DelegationGraph */}
      <Specimen
        id="pat-delegation-graph"
        title="Multi-agent delegation topology graph"
        source="Agentic Patterns · Orchestration"
        description="Visualizes coordinator-to-specialist fan-out with agent ownership colors, live status indicators, edge latency, and clickable payload inspection."
        tokens={['--sfnxt-edge-cobalt', '--sfnxt-edge-plum', '--sfnxt-edge-forest', '--sfnxt-card']}
        code={`<DelegationGraph runId="run_88c1e" nodes={nodes} />`}
      >
        <DelegationGraph
          runId="run_88c1e"
          nodes={[
            {
              id: 'n-coord',
              name: 'Executive Coordinator',
              role: 'Decomposes renewal brief and merges verified findings',
              color: 'cobalt',
              status: 'running',
              latencyLabel: '1.8s',
              payloadSummary: 'fanout=3 · deadline=15s · obo=alex.rivera',
            },
            {
              id: 'n-rev',
              name: 'Revenue Ops',
              role: 'Queries Salesforce ARR & forecast risk',
              color: 'sky',
              status: 'completed',
              latencyLabel: '420ms',
              parentId: 'n-coord',
              edgeLabel: 'soql.renewals_q4',
              payloadSummary: '14 deals · $5.25M committed · 3 stalled >14d',
            },
            {
              id: 'n-deal',
              name: 'Deal Desk',
              role: 'Checks discount guardrails & drafts quote patch',
              color: 'plum',
              status: 'waiting',
              latencyLabel: 'Held',
              parentId: 'n-coord',
              edgeLabel: 'quote.validate_discount',
              payloadSummary: '14% discount flagged · awaiting Finance VP gate',
            },
            {
              id: 'n-sup',
              name: 'Support Triage',
              role: 'Audits open P1/P2 tickets on renewing accounts',
              color: 'forest',
              status: 'completed',
              latencyLabel: '310ms',
              parentId: 'n-coord',
              edgeLabel: 'service.open_escalations',
              payloadSummary: '0 P1 tickets · 1 P2 ticket (Helios Bio)',
            },
          ]}
        />
      </Specimen>

      {/* 11. ContextBudgetMeter */}
      <Specimen
        id="pat-context-budget"
        title="Context window & token budget meter"
        source="Agentic Patterns · Runtime"
        description="Multi-segment token allocation bar across system instructions, MCP tool schemas, Salesforce grounding, conversation history, and output reserve with compaction hook."
        tokens={['--sfnxt-chart-1', '--sfnxt-chart-2', '--sfnxt-chart-3', '--sfnxt-chart-4']}
        code={`<ContextBudgetMeter maxTokens={200000} segments={segments} onCompact={handleCompact} />`}
      >
        <ContextBudgetMeter
          maxTokens={200000}
          segments={[
            { id: 'sys', label: 'System & policies', tokens: 14200, series: 1 },
            { id: 'mcp', label: 'MCP tool schemas', tokens: 28600, series: 2 },
            { id: 'rag', label: 'Salesforce grounding', tokens: 64800, series: 3 },
            { id: 'hist', label: 'Conversation history', tokens: 49200, series: 4 },
            { id: 'out', label: 'Output reserve', tokens: 12000, series: 5 },
          ]}
          onCompact={() => undefined}
        />
      </Specimen>

      {/* 12. GuardrailPolicyCard & DelegationScopeCard */}
      <Specimen
        id="pat-trust-obo"
        title="Einstein Trust Layer DLP & OBO delegation scope"
        source="Agentic Patterns · Governance & Security"
        description="Inspect PII masking, prompt-injection scanning, and live On-Behalf-Of permission boundaries with an instant OBO token kill switch."
        tokens={['--status-success', '--status-warning', '--sfnxt-risk', '--sfnxt-card']}
        code={`<GuardrailPolicyCard checks={checks} maskedSample={masked} originalSample={raw} />
<DelegationScopeCard agentName="Revenue Ops" actingAsUser="Alex Rivera" scopes={scopes} />`}
      >
        <div className="studio-stack">
          <GuardrailPolicyCard
            checks={[
              { id: 'g1', label: 'PII redaction (email, phone, SSN)', status: 'masked', detail: '2 customer emails replaced with deterministic placeholders before LLM call.' },
              { id: 'g2', label: 'Prompt-injection & jailbreak filter', status: 'passed', detail: 'Zero indirect injection vectors detected across 14 CRM records.' },
              { id: 'g3', label: 'Zero-data-retention model route', status: 'passed', detail: 'Routed to AWS Bedrock VPC endpoint with ZDR attestation.' },
            ]}
            maskedSample="Update Opportunity 0068c00000x9Q2PAAU primary contact [EMAIL_1] and cc [EMAIL_2]."
            originalSample="Update Opportunity 0068c00000x9Q2PAAU primary contact cfo@acmeglobal.example and cc legal@acmeglobal.example."
          />
          <DelegationScopeCard
            agentName="Revenue Ops"
            actingAsUser="Alex Rivera (VP Sales)"
            orgName="Salesforce Prod · na174"
            ttlLabel="18m remaining"
            auditId="obo_9a41f02e"
            scopes={[
              { resource: 'Opportunity:read', access: 'read' },
              { resource: 'Opportunity.StageName:write', access: 'write-gated' },
              { resource: 'Slack.#exec-pipeline:post', access: 'write-gated' },
              { resource: 'Billing.CreditMemo:write', access: 'denied' },
            ]}
          />
        </div>
      </Specimen>

      {/* 13. EvalScorecard & AgentMemoryPanel */}
      <Specimen
        id="pat-eval-memory"
        title="Agent evaluation scorecard & inspectable memory"
        source="Agentic Patterns · Quality & Memory"
        description="Track groundedness, tool accuracy, policy compliance, and latency SLA against baseline thresholds, and let operators pin or forget learned agent memories."
        tokens={['--sfnxt-chart-1', '--status-success', '--status-warning', '--sfnxt-card']}
        code={`<EvalScorecard overallScore={94.2} metrics={metrics} />
<AgentMemoryPanel entries={entries} />`}
      >
        <div className="studio-grid-2">
          <EvalScorecard
            overallScore={94.2}
            metrics={[
              { id: 'e1', label: 'Citation groundedness', score: 96.4, baseline: 91.2, threshold: 92 },
              { id: 'e2', label: 'Tool argument accuracy', score: 93.8, baseline: 89.5, threshold: 90 },
              { id: 'e3', label: 'OBO policy compliance', score: 99.6, baseline: 99.1, threshold: 99 },
              { id: 'e4', label: 'P95 latency within 2.5s', score: 87.0, baseline: 88.4, threshold: 90 },
            ]}
          />
          <AgentMemoryPanel
            entries={[
              { id: 'm1', scope: 'org', fact: 'Always format executive renewal digests with ARR, Stage, and Next Step Owner.', source: 'RevOps Playbook', updatedAt: '3d ago', pinned: true },
              { id: 'm2', scope: 'user', fact: 'Alex prefers Slack summaries before 08:30 PT on Mondays.', source: 'Direct preference', updatedAt: '1w ago', pinned: false },
              { id: 'm3', scope: 'session', fact: 'Exclude EMEA sandbox records from current Q4 forecast comparison.', source: 'Current thread', updatedAt: '4m ago', pinned: false },
            ]}
          />
        </div>
      </Specimen>

      {/* 14. ArtifactCard & HumanEscalationCard */}
      <Specimen
        id="pat-artifact-escalation"
        title="Agent artifact deliverable & human escalation card"
        source="Agentic Patterns · Deliverables & Handoff"
        description="Inspect verified SOQL/patch/brief deliverables with one-click copy/apply, and handle low-confidence or policy-ambiguous escalations with safe-first controls."
        tokens={['--sfnxt-card', '--status-warning', '--action-primary-bg']}
        code={`<ArtifactCard title="Q4 Stalled Renewals SOQL" kind="soql" preview={soql} />
<HumanEscalationCard agentName="Deal Desk" reason="..." confidencePct={54} slaRemaining="12m" />`}
      >
        <div className="studio-stack">
          <ArtifactCard
            title="Q4 Stalled Enterprise Renewals Query"
            kind="soql"
            version="v2"
            verified
            summary="Validated against Headless 360 schema · returns 14 opportunities scoped by caller sharing rules."
            preview={`SELECT Id, Name, Account.Name, Amount, StageName, CloseDate
FROM Opportunity
WHERE IsClosed = false AND Amount >= 250000 AND LastActivityDate < LAST_N_DAYS:14
ORDER BY Amount DESC`}
            onOpen={() => undefined}
            onApply={() => undefined}
          />
          <HumanEscalationCard
            agentName="Deal Desk"
            reason="Custom indemnification cap conflicts with standard MSA"
            detail="Acme Global requested a 3x annual fee liability cap in redline #4. Automated approval threshold stops at 2x; human Legal counsel steering is required."
            confidencePct={54}
            slaRemaining="12m left"
            attemptedSteps={[
              'Compared redline #4 against FY27 Legal Fallback Clause Library (no exact match)',
              'Verified ARR ($420K) qualifies for VP Legal fast-track review',
            ]}
          />
        </div>
      </Specimen>

      {/* 15. Chat Turn Choreography & Multi-Agent Handoffs */}
      <Specimen
        id="pat-chat-states"
        title="Chat turn choreography, tool steps & handoffs"
        source="Agentic Patterns · ChatStates"
        description="Complete conversational state building blocks: TurnHead, ThinkingLine, ToolStep, StepsSummary, CoordinatingGroup, Handoff, and FollowUps."
        tokens={['--sfnxt-card', '--sfnxt-edge-cobalt', '--sfnxt-edge-plum']}
        code={`<TurnHead agentName="Revenue Ops" initials="RO" color="cobalt" status="running" />
<ThinkingLine label="Correlating renewal signals..." />
<Handoff fromAgent="Revenue Ops" toAgent="Deal Desk" reason="14% discount guardrail" />`}
      >
        <div className="studio-stack">
          <TurnHead agentName="Revenue Ops" initials="RO" color="cobalt" timestamp="08:42" status="running" />
          <ThinkingLine label="Correlating Salesforce opportunity history with Slack deal room..." />
          <StepsSummary
            defaultOpen
            steps={[
              { id: 'ts1', tool: 'salesforce.soql_query', status: 'done', durationMs: 218, summary: '14 renewals matched' },
              { id: 'ts2', tool: 'slack.search_channel', status: 'done', durationMs: 112, summary: '4 executive threads' },
              { id: 'ts3', tool: 'deal_desk.check_cap', status: 'running', durationMs: 82, summary: 'Validating 14% discount' },
            ]}
          />
          <ToolStep item={{ id: 'ts-single', tool: 'salesforce.prepare_patch', status: 'done', durationMs: 64, summary: 'Staged Opportunity update for approval' }} />
          <CoordinatingGroup
            label="Coordinating Q4 renewal sign-off"
            agents={[
              { id: 'cg1', name: 'Revenue Ops', role: 'Forecast', initials: 'RO', color: 'cobalt' },
              { id: 'cg2', name: 'Deal Desk', role: 'Quotes', initials: 'DD', color: 'plum' },
              { id: 'cg3', name: 'Support Triage', role: 'SLA', initials: 'ST', color: 'forest' },
            ]}
          />
          <Handoff fromAgent="Revenue Ops" toAgent="Deal Desk" reason="Discount >12% requires Finance VP policy check" />
          <FollowUps
            prompts={[
              'Draft CFO discount justification',
              'Compare Acme terms to Northstar',
              'Schedule mutual action plan review',
            ]}
            onSelect={() => undefined}
          />
        </div>
      </Specimen>

      {/* 16. ChangeReview, DraftCard, AskCard & SuggestionCard */}
      <Specimen
        id="pat-review-cards"
        title="Field change review, draft, clarification & suggestion cards"
        source="Agentic Patterns · ChangeReview"
        description="Structured human-in-the-loop review primitives for CRM field diffs, outbound Slack/email drafts, clarifying questions, and proactive suggestions."
        tokens={['--sfnxt-card', '--sfnxt-diff-add-bg', '--sfnxt-diff-del-bg']}
        code={`<ChangeReview title="Opportunity field updates" changes={changes} />
<DraftCard channel="#exec-pipeline" subject="Q4 Renewal Digest" body="..." />`}
      >
        <div className="studio-stack">
          <ChangeReview
            title="Proposed CRM field patch · Acme Global Renewal"
            recordLabel="Salesforce · Opportunity 0068c00000x9Q2PAAU"
            changes={[
              { field: 'StageName', before: 'Proposal', after: 'Negotiation' },
              { field: 'CloseDate', before: '2026-12-18', after: '2026-12-11' },
              { field: 'NextStep', before: 'Security review', after: 'Finance VP discount sign-off' },
            ]}
            onDecline={() => undefined}
            onApprove={() => undefined}
          />
          <div className="studio-grid-2">
            <DraftCard
              channel="Slack"
              recipient="#exec-pipeline"
              subject="Monday Renewal Watch"
              initialBody="14 enterprise renewals ($5.25M ARR) tracked. Acme Global cleared security and is queued for Negotiation."
              onDiscard={() => undefined}
              onSend={() => undefined}
            />
            <AskCard
              question="Which forecast category should Helios Bio move to while the champion is OOO?"
              context="Last customer reply was 16 days ago; renewal date is Dec 22."
              options={['Keep in Best Case', 'Move to Pipeline', 'Escalate to CSM']}
              onAnswer={() => undefined}
            />
          </div>
          <SuggestionCard
            title="Auto-attach signed Security Addendum to Opportunity"
            summary="Detected #SEC-4419 in Google Drive matching Acme Global Corp."
            impact="Saves 4m manual upload"
            actionLabel="Attach PDF"
            onAccept={() => undefined}
          />
        </div>
      </Specimen>

      {/* 17. Agent Presence Telemetry & Run Orchestration */}
      <Specimen
        id="pat-presence-run"
        title="Agent orbs, liveness telemetry, heartbeat & run milestones"
        source="Agentic Patterns · AgentPresence & WorkPatterns"
        description="Compact presence orbs, stacked squad indicators, liveness heartbeat strips, delivery milestones, and multi-phase run timelines."
        tokens={['--sfnxt-cobalt', '--sfnxt-plum', '--status-live', '--sfnxt-card']}
        code={`<OrbStack agents={agents} />
<HeartbeatStrip beats={beats} summary="99.98% uptime" />
<RunTimeline phases={phases} />`}
      >
        <div className="studio-stack">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 }}>
            <AgentOrb label="Revenue Ops" initials="RO" color="cobalt" live />
            <OrbStack
              agents={[
                { id: 'o1', name: 'Revenue Ops', initials: 'RO', color: 'cobalt' },
                { id: 'o2', name: 'Deal Desk', initials: 'DD', color: 'plum' },
                { id: 'o3', name: 'Support Triage', initials: 'ST', color: 'forest' },
                { id: 'o4', name: 'SecOps', initials: 'SO', color: 'sun' },
              ]}
            />
            <LivenessRing status="live" lastHeartbeat="12s ago" label="DET Helix worker" />
          </div>
          <HeartbeatStrip
            summary="Last 12 heartbeats · 99.98% healthy"
            beats={[
              { id: 'b1', status: 'ok', label: '08:00 · 42ms' },
              { id: 'b2', status: 'ok', label: '08:05 · 38ms' },
              { id: 'b3', status: 'ok', label: '08:10 · 45ms' },
              { id: 'b4', status: 'ok', label: '08:15 · 41ms' },
              { id: 'b5', status: 'warn', label: '08:20 · 210ms' },
              { id: 'b6', status: 'ok', label: '08:25 · 44ms' },
              { id: 'b7', status: 'ok', label: '08:30 · 39ms' },
              { id: 'b8', status: 'ok', label: '08:35 · 40ms' },
            ]}
          />
          <Milestone title="Q4 Enterprise Renewal Automation" targetDate="Dec 18" completed={11} total={14} />
          <RunTimeline
            phases={[
              { id: 'ph1', label: 'OBO Auth', status: 'done', duration: '42ms' },
              { id: 'ph2', label: 'SOQL & RAG', status: 'done', duration: '310ms' },
              { id: 'ph3', label: 'Trust DLP', status: 'done', duration: '68ms' },
              { id: 'ph4', label: 'Approval Gate', status: 'running', duration: 'Waiting' },
            ]}
          />
        </div>
      </Specimen>
    </div>
  );
}
