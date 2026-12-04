import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { AgentIdentity, StatusKind } from '../contracts';
import { Receipt, STATUS_META, StatusWord } from '../parts';
import {
  AgentPresenceCard,
  ApprovalGate,
  AskDock,
  FlushKpiStrip,
  ReadinessChecklist,
  ToolPlanTimeline,
  VerdictStatusPanel,
  WidgetShell,
  type GateSegment,
  type ModeOption,
  type PlanStep,
} from './index';

const SAMPLE_AGENT: AgentIdentity = {
  id: 'agent-revops',
  name: 'Pipeline Reviewer',
  role: 'Revenue operations',
  initials: 'PR',
  color: 'cobalt',
  status: 'live',
  channels: ['#sales-ops', 'Salesforce'],
  model: 'sf-reasoner-2',
};

const SECOND_AGENT: AgentIdentity = {
  id: 'agent-support',
  name: 'Case Triage',
  role: 'Service Cloud routing',
  initials: 'CT',
  color: 'forest',
  status: 'running',
  channels: ['#support-tier2', 'Salesforce'],
  model: 'sf-fast-1',
};

describe('StatusWord', () => {
  const allStatuses: StatusKind[] = [
    'live',
    'ready',
    'running',
    'queued',
    'paused',
    'waiting',
    'attention',
    'failed',
    'archived',
  ];

  it('marks ONLY failed and attention as risk across all status kinds', () => {
    for (const status of allStatuses) {
      const { container, unmount } = render(<StatusWord status={status} />);
      const chip = container.querySelector('.sfnxt-status-word');
      expect(chip).not.toBeNull();
      const expectedRisk = status === 'failed' || status === 'attention';
      expect(chip).toHaveAttribute('data-risk', expectedRisk ? 'true' : 'false');
      expect(STATUS_META[status].isRisk).toBe(expectedRisk);
      expect(chip).toHaveTextContent(STATUS_META[status].label);
      expect(chip?.querySelector('.sfnxt-status-glyph')).not.toBeNull();
      unmount();
    }
  });
});

describe('Receipt', () => {
  it('renders sentence, ownership color, progress bar, and fires Undo callback', () => {
    const onUndo = vi.fn();
    const { container } = render(
      <Receipt
        sentence="Queued with 15 min send hold"
        sub="Will publish to Salesforce CRM unless undone."
        agentColor="plum"
        progress={0.4}
        actionLabel="Undo"
        onAction={onUndo}
      />
    );

    const receipt = container.querySelector('.sfnxt-receipt');
    expect(receipt).toHaveAttribute('data-agent-color', 'plum');
    expect(screen.getByText('Queued with 15 min send hold')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });
});

describe('ApprovalGate', () => {
  it('places Decline BEFORE Approve and transitions cleanly to Undo receipt and back', () => {
    const onApprove = vi.fn();
    const onDecline = vi.fn();

    render(
      <ApprovalGate
        agent={SAMPLE_AGENT}
        title="Update Q4 renewal forecast stage"
        summary="Move Acme Global from Negotiation to Closed Won based on signed order form."
        target="Opportunity / 0068c00000x9Q2A"
        riskLevel="elevated"
        holdWindowMinutes={15}
        diff={[
          { type: 'context', text: 'Account: Acme Global' },
          { type: 'remove', text: 'StageName: Negotiation' },
          { type: 'add', text: 'StageName: Closed Won' },
        ]}
        onApprove={onApprove}
        onDecline={onDecline}
      />
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toHaveTextContent('Decline');
    expect(buttons[1]).toHaveTextContent('Approve');

    expect(screen.getByText('StageName: Negotiation')).toBeInTheDocument();
    expect(screen.getByText('StageName: Closed Won')).toBeInTheDocument();

    // Approve transitions into Receipt with working Undo button
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Queued with 15 min send hold')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Decline' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();

    // Decline transitions into Declined receipt with working Restore button
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(onDecline).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Declined')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
  });
});

describe('VerdictStatusPanel', () => {
  const segments: GateSegment[] = [
    { id: 'evals', label: 'Eval suite', status: 'pass', count: 18 },
    { id: 'latency', label: 'Latency budget', status: 'warn', count: 2 },
    { id: 'policy', label: 'Trust policy', status: 'pass', count: 6 },
  ];

  it('renders executive verdict, summary, and segmented gate bar counts', () => {
    render(
      <VerdictStatusPanel
        verdict="watch"
        headline="Release candidate 2.4 needs latency review"
        summary="All trust guardrails pass. Two p95 latency probes exceeded 1.8s in sandbox."
        segments={segments}
        updatedAt="2 min ago"
      />
    );

    expect(screen.getByText('Watch')).toBeInTheDocument();
    expect(
      screen.getByText('Release candidate 2.4 needs latency review')
    ).toBeInTheDocument();
    expect(screen.getByText('Eval suite')).toBeInTheDocument();
    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('Updated 2 min ago')).toBeInTheDocument();
  });
});

describe('WidgetShell and FlushKpiStrip', () => {
  it('renders embedded widget header, flush KPI strip, and body content', () => {
    render(
      <WidgetShell
        title="Renewal risk watchlist"
        subtitle="Accounts expiring within 30 days"
        source="Revenue Cloud"
        kpis={[
          { label: 'At risk ARR', value: '$1.4M', delta: '-8%', trend: 'up' },
          { label: 'Open quotes', value: '14', delta: '+2', trend: 'flat' },
          { label: 'Avg response', value: '19m', delta: '-4m', trend: 'up' },
          { label: 'Escalations', value: '3', delta: '+1', trend: 'down' },
        ]}
      >
        <p>Widget body details</p>
      </WidgetShell>
    );

    expect(screen.getByText('Renewal risk watchlist')).toBeInTheDocument();
    expect(screen.getByText('Revenue Cloud')).toBeInTheDocument();
    expect(screen.getByText('$1.4M')).toBeInTheDocument();
    expect(screen.getByText('Escalations')).toBeInTheDocument();
    expect(screen.getByText('Widget body details')).toBeInTheDocument();
  });

  it('renders FlushKpiStrip standalone inside custom containers', () => {
    render(
      <FlushKpiStrip
        items={[{ label: 'Resolution rate', value: '94%', delta: '+3%', trend: 'up' }]}
      />
    );
    expect(screen.getByText('Resolution rate')).toBeInTheDocument();
    expect(screen.getByText('94%')).toBeInTheDocument();
  });
});

describe('ToolPlanTimeline', () => {
  const steps: PlanStep[] = [
    {
      id: 'step-1',
      title: 'Fetch open renewal opportunities',
      tool: 'salesforce.soql.query',
      status: 'ready',
      duration: '310ms',
      output: 'Returned 14 rows from Opportunity',
    },
    {
      id: 'step-2',
      title: 'Draft executive summary',
      tool: 'salesforce.agent.summarize',
      status: 'running',
      duration: '1.2s',
    },
  ];

  it('renders timeline steps and toggles expandable output', () => {
    render(<ToolPlanTimeline steps={steps} />);

    expect(screen.getByText('Execution plan')).toBeInTheDocument();
    expect(screen.getByText('1 of 2 complete')).toBeInTheDocument();
    expect(screen.getByText('salesforce.soql.query')).toBeInTheDocument();
    expect(
      screen.queryByText('Returned 14 rows from Opportunity')
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'View output' }));
    expect(
      screen.getByText('Returned 14 rows from Opportunity')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hide output' }));
    expect(
      screen.queryByText('Returned 14 rows from Opportunity')
    ).not.toBeInTheDocument();
  });
});

describe('ReadinessChecklist', () => {
  const modes: ModeOption[] = [
    {
      id: 'assist',
      title: 'Human approval',
      subtitle: 'Agent drafts updates and waits for sign-off.',
      badge: 'Default',
      items: [
        {
          id: 'r1',
          label: 'Audit trail enabled',
          detail: 'Events stream to Salesforce Shield',
          status: 'ready',
        },
        {
          id: 'r2',
          label: 'Reviewer group assigned',
          status: 'pending',
        },
      ],
    },
    {
      id: 'auto',
      title: 'Autonomous within guardrails',
      subtitle: 'Executes low-risk actions automatically with undo hold.',
      items: [
        {
          id: 'a1',
          label: 'Spend ceiling configured',
          status: 'blocked',
        },
      ],
    },
  ];

  it('renders radio mode cards and switches inline checklist items on selection', () => {
    const onSelectMode = vi.fn();
    const { rerender } = render(
      <ReadinessChecklist
        modes={modes}
        selectedModeId="assist"
        onSelectMode={onSelectMode}
      />
    );

    expect(screen.getByText('Audit trail enabled')).toBeInTheDocument();
    expect(screen.queryByText('Spend ceiling configured')).not.toBeInTheDocument();

    const autoCard = screen.getByRole('radio', {
      name: /Autonomous within guardrails/i,
    });
    fireEvent.click(autoCard);
    expect(onSelectMode).toHaveBeenCalledWith('auto');

    rerender(
      <ReadinessChecklist
        modes={modes}
        selectedModeId="auto"
        onSelectMode={onSelectMode}
      />
    );
    expect(screen.getByText('Spend ceiling configured')).toBeInTheDocument();
    expect(screen.getByText('Blocked')).toBeInTheDocument();
  });
});

describe('AskDock and AgentPresenceCard', () => {
  it('switches agent and submits prompt in AskDock', () => {
    const onSubmit = vi.fn();
    render(
      <AskDock
        agents={[SAMPLE_AGENT, SECOND_AGENT]}
        quickPrompts={['Summarize open renewals']}
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Selected agent: Pipeline Reviewer/i })
    );
    fireEvent.click(screen.getByRole('option', { name: /Case Triage/i }));

    const input = screen.getByLabelText('Prompt');
    fireEvent.change(input, { target: { value: 'Route escalated cases' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send prompt' }));

    expect(onSubmit).toHaveBeenCalledWith('Route escalated cases', 'agent-support');
  });

  it('renders AgentPresenceCard with channels, model, and status', () => {
    const onOpen = vi.fn();
    render(
      <AgentPresenceCard
        agent={SAMPLE_AGENT}
        activeTask="Reviewing 6 enterprise renewals"
        lastRun="4m ago"
        onOpen={onOpen}
      />
    );

    expect(screen.getByText('Pipeline Reviewer')).toBeInTheDocument();
    expect(screen.getByText('#sales-ops')).toBeInTheDocument();
    expect(screen.getByText('sf-reasoner-2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button'));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
