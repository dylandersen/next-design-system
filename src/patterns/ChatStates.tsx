import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Loader2, XCircle } from 'lucide-react';
import type { AgentColor, StatusKind } from '../contracts';
import { AgentOrb } from './AgentPresence';

export interface TurnHeadProps {
  agentName: string;
  initials: string;
  color: AgentColor;
  timestamp: string;
  status?: StatusKind;
}

export function TurnHead({ agentName, initials, color, timestamp, status }: TurnHeadProps) {
  return (
    <div className="sf-turn-head">
      <AgentOrb initials={initials} color={color} size="sm" live={status === 'running'} />
      <strong className="sf-turn-head__name">{agentName}</strong>
      <span className="sf-turn-head__time">{timestamp}</span>
      {status ? <TurnStatusPill status={status} /> : null}
    </div>
  );
}

export interface TurnStatusPillProps {
  status: StatusKind;
  label?: string;
}

export function TurnStatusPill({ status, label }: TurnStatusPillProps) {
  return (
    <span className="sf-turn-pill" data-status={status}>
      {status === 'running' ? <Loader2 size={11} className="sf-spin" aria-hidden="true" /> : null}
      <span>{label ?? status}</span>
    </span>
  );
}

export function ThinkingLine({ label = 'Reviewing account context...' }: { label?: string }) {
  return (
    <div className="sf-thinking-line" role="status">
      <Loader2 size={13} className="sf-spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export interface ToolStepItem {
  id: string;
  tool: string;
  summary: string;
  status: 'running' | 'done' | 'failed';
  durationMs?: number;
}

export function ToolStep({ item }: { item: ToolStepItem }) {
  return (
    <div className="sf-tool-step" data-status={item.status}>
      {item.status === 'running' ? (
        <Loader2 size={13} className="sf-spin" aria-hidden="true" />
      ) : item.status === 'failed' ? (
        <XCircle size={13} aria-hidden="true" />
      ) : (
        <CheckCircle2 size={13} aria-hidden="true" />
      )}
      <code className="sf-tool-step__name">{item.tool}</code>
      <span className="sf-tool-step__summary">{item.summary}</span>
      {item.durationMs !== undefined ? (
        <span className="sf-tool-step__ms">{item.durationMs}ms</span>
      ) : null}
    </div>
  );
}

export function StepsSummary({
  steps,
  defaultOpen = false,
}: {
  steps: ToolStepItem[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="sf-steps-summary">
      <button
        type="button"
        className="sf-steps-summary__toggle"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <ChevronDown size={13} data-open={open ? 'true' : undefined} />
        <span>
          Used {steps.length} tool{steps.length === 1 ? '' : 's'}
        </span>
      </button>
      {open ? (
        <div className="sf-steps-summary__list">
          {steps.map((step) => (
            <ToolStep key={step.id} item={step} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export interface HandoffProps {
  fromAgent: string;
  toAgent: string;
  reason: string;
}

export function Handoff({ fromAgent, toAgent, reason }: HandoffProps) {
  return (
    <div className="sf-handoff">
      <strong>{fromAgent}</strong>
      <ArrowRight size={13} aria-hidden="true" />
      <strong>{toAgent}</strong>
      <span className="sf-handoff__reason">{reason}</span>
    </div>
  );
}

export interface CoordinatingGroupProps {
  label: string;
  agents: Array<{ id: string; name: string; role: string; initials: string; color: AgentColor }>;
}

export function CoordinatingGroup({ label, agents }: CoordinatingGroupProps) {
  return (
    <div className="sf-coord-group">
      <div className="sf-coord-group__label">{label}</div>
      <div className="sf-coord-group__list">
        {agents.map((a) => (
          <div key={a.id} className="sf-coord-group__pill">
            <AgentOrb initials={a.initials} color={a.color} size="sm" live />
            <span>{a.name}</span>
            <span className="sf-coord-group__role">{a.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FollowUps({
  prompts,
  onSelect,
}: {
  prompts: string[];
  onSelect: (prompt: string) => void;
}) {
  return (
    <div className="sf-followups" role="group" aria-label="Suggested follow-ups">
      {prompts.map((p) => (
        <button key={p} type="button" className="sf-followups__chip" onClick={() => onSelect(p)}>
          {p}
        </button>
      ))}
    </div>
  );
}
