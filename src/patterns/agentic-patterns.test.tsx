import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  AgentMemoryPanel,
  ArtifactCard,
  ContextBudgetMeter,
  DelegationGraph,
  DelegationScopeCard,
  EvalScorecard,
  GroundedAnswer,
  GuardrailPolicyCard,
  HumanEscalationCard,
  ReasoningTrace,
} from './AgenticPatterns';

describe('Enterprise Agentic Patterns', () => {
  it('toggles ReasoningTrace steps and interacts with GroundedAnswer citations', () => {
    render(
      <div>
        <ReasoningTrace
          steps={[{ id: 's1', label: 'Check OBO', detail: 'Verified caller sharing rules' }]}
        />
        <GroundedAnswer
          segments={[{ text: 'Renewal cleared security', citationIds: ['c1'] }]}
          sources={[{ id: 'c1', index: 1, title: 'Addendum #SEC-1', system: 'Drive', recordRef: 'doc/1', excerpt: 'Countersigned' }]}
        />
      </div>,
    );

    expect(screen.getByText('Check OBO')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Extended reasoning trace/i }));
    expect(screen.queryByText('Check OBO')).not.toBeInTheDocument();

    const chip = screen.getByRole('button', { name: /Citation 1/i });
    expect(chip).toHaveAttribute('aria-pressed', 'true');
  });

  it('handles DelegationGraph selection, ContextBudgetMeter compact, GuardrailPolicyCard raw toggle, and DelegationScopeCard revoke', () => {
    const onCompact = vi.fn();
    const onRevoke = vi.fn();

    render(
      <div>
        <DelegationGraph
          nodes={[
            { id: 'r', name: 'Coordinator', role: 'Lead', color: 'cobalt', status: 'running', latencyLabel: '1s', payloadSummary: 'root payload' },
            { id: 'c', name: 'Deal Desk', role: 'Quotes', color: 'plum', status: 'waiting', latencyLabel: 'Held', parentId: 'r', payloadSummary: 'child payload' },
          ]}
        />
        <ContextBudgetMeter
          maxTokens={100000}
          segments={[{ id: 's', label: 'History', tokens: 82000 }]}
          onCompact={onCompact}
        />
        <GuardrailPolicyCard
          checks={[{ id: 'g1', label: 'PII mask', status: 'masked', detail: '1 email masked' }]}
          maskedSample="Contact [EMAIL_1]"
          originalSample="Contact alice@example.com"
        />
        <DelegationScopeCard
          agentName="RevOps"
          actingAsUser="Alex"
          orgName="Prod"
          ttlLabel="15m"
          auditId="obo_1"
          scopes={[{ resource: 'Opp:read', access: 'read' }]}
          onRevoke={onRevoke}
        />
      </div>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Deal Desk/i }));
    expect(screen.getByText('child payload')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Compact history/i }));
    expect(onCompact).toHaveBeenCalledTimes(1);

    expect(screen.getByText('Contact [EMAIL_1]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Inspect raw/i }));
    expect(screen.getByText('Contact alice@example.com')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Revoke OBO token/i }));
    expect(onRevoke).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Revoked')).toBeInTheDocument();
  });

  it('renders EvalScorecard, AgentMemoryPanel forget, ArtifactCard copy, and HumanEscalationCard takeover', () => {
    const onTakeOver = vi.fn();
    render(
      <div>
        <EvalScorecard
          overallScore={93.5}
          metrics={[{ id: 'm1', label: 'Groundedness', score: 96, baseline: 91, threshold: 90 }]}
        />
        <AgentMemoryPanel
          entries={[{ id: 'mem1', scope: 'org', fact: 'Include ARR in digests', source: 'Playbook', updatedAt: '1d ago' }]}
        />
        <ArtifactCard
          title="Renewals SOQL"
          kind="soql"
          summary="Verified query"
          preview="SELECT Id FROM Opportunity"
        />
        <HumanEscalationCard
          agentName="Deal Desk"
          reason="Custom liability cap"
          detail="Requires Legal sign-off"
          confidencePct={52}
          slaRemaining="10m"
          onTakeOver={onTakeOver}
        />
      </div>,
    );

    expect(screen.getByText('93.5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Forget memory: Include ARR in digests/i }));
    expect(screen.queryByText('Include ARR in digests')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Take over session/i }));
    expect(onTakeOver).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Human operator took ownership/i)).toBeInTheDocument();
  });
});
