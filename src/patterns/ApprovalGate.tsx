import { useState } from 'react';
import type { AgentIdentity } from '../contracts';
import { AgentPicture, Receipt, StatusWord } from '../parts';

export interface DiffLine {
  type: 'add' | 'remove' | 'context';
  text: string;
}

export interface ApprovalGateProps {
  agent: AgentIdentity;
  title: string;
  summary: string;
  target: string;
  riskLevel?: 'standard' | 'elevated';
  diff?: DiffLine[];
  holdWindowMinutes?: number;
  onApprove?: () => void;
  onDecline?: () => void;
  className?: string;
}

type GateState = 'pending' | 'approved' | 'declined';

export function ApprovalGate({
  agent,
  title,
  summary,
  target,
  riskLevel = 'standard',
  diff,
  holdWindowMinutes = 15,
  onApprove,
  onDecline,
  className,
}: ApprovalGateProps) {
  const [state, setState] = useState<GateState>('pending');

  const handleDecline = () => {
    setState('declined');
    onDecline?.();
  };

  const handleApprove = () => {
    setState('approved');
    onApprove?.();
  };

  const handleRestore = () => {
    setState('pending');
  };

  if (state === 'approved') {
    return (
      <Receipt
        className={className}
        sentence={`Queued with ${holdWindowMinutes} min send hold`}
        sub={`${agent.name} will apply "${title}" to ${target} unless undone.`}
        agentColor={agent.color}
        progress={0.25}
        actionLabel="Undo"
        onAction={handleRestore}
        kind="active"
      />
    );
  }

  if (state === 'declined') {
    return (
      <Receipt
        className={className}
        sentence="Declined"
        sub={`Blocked "${title}" on ${target}. No changes were applied.`}
        agentColor={agent.color}
        actionLabel="Restore"
        onAction={handleRestore}
        kind="undone"
      />
    );
  }

  return (
    <section
      className={['sfnxt-approval-gate', className].filter(Boolean).join(' ')}
      data-agent-color={agent.color}
      data-risk-level={riskLevel}
      aria-label={`Approval required: ${title}`}
    >
      <div className="sfnxt-approval-gate__head">
        <div className="sfnxt-approval-gate__actor">
          <AgentPicture
            initials={agent.initials}
            name={agent.name}
            color={agent.color}
            status={agent.status}
            size={34}
            variant="swatch"
          />
          <div className="sfnxt-approval-gate__actor-copy">
            <span className="sfnxt-approval-gate__actor-name">{agent.name}</span>
            <span className="sfnxt-approval-gate__target">{target}</span>
          </div>
        </div>

        <StatusWord
          status={riskLevel === 'elevated' ? 'attention' : 'waiting'}
          label={riskLevel === 'elevated' ? 'Elevated review' : 'Awaiting approval'}
          size="sm"
        />
      </div>

      <div>
        <h3 className="sfnxt-approval-gate__title">{title}</h3>
        <p className="sfnxt-approval-gate__summary">{summary}</p>
      </div>

      {diff && diff.length > 0 ? (
        <div className="sfnxt-diff" role="region" aria-label="Proposed changes">
          {diff.map((line, index) => {
            const sigil =
              line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
            return (
              <div
                key={`${index}-${line.type}`}
                className="sfnxt-diff__line"
                data-type={line.type}
              >
                <span className="sfnxt-diff__sigil" aria-hidden="true">
                  {sigil}
                </span>
                <span>{line.text}</span>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="sfnxt-approval-gate__foot">
        <span className="sfnxt-approval-gate__hold">
          {holdWindowMinutes} min send hold after approval
        </span>
        {/* Safe action (Decline) ALWAYS appears first (left) before Approve (right) */}
        <div className="sfnxt-approval-gate__actions">
          <button
            type="button"
            className="sfnxt-btn sfnxt-btn--secondary"
            onClick={handleDecline}
          >
            Decline
          </button>
          <button
            type="button"
            className="sfnxt-btn sfnxt-btn--primary"
            onClick={handleApprove}
          >
            Approve
          </button>
        </div>
      </div>
    </section>
  );
}
