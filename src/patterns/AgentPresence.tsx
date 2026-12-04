import type { AgentColor, StatusKind } from '../contracts';

export interface AgentOrbProps {
  initials: string;
  color: AgentColor;
  size?: 'sm' | 'md' | 'lg';
  live?: boolean;
  label?: string;
}

export function AgentOrb({
  initials,
  color,
  size = 'md',
  live = false,
  label,
}: AgentOrbProps) {
  return (
    <span
      className="sf-agent-orb"
      data-color={color}
      data-size={size}
      data-live={live ? 'true' : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      <span className="sf-agent-orb__core">{initials}</span>
    </span>
  );
}

export interface OrbStackProps {
  agents: Array<{ id: string; initials: string; color: AgentColor; name: string }>;
  max?: number;
}

export function OrbStack({ agents, max = 4 }: OrbStackProps) {
  const shown = agents.slice(0, max);
  const extra = Math.max(0, agents.length - shown.length);
  return (
    <div className="sf-orb-stack" aria-label={`${agents.length} agents`}>
      {shown.map((a) => (
        <AgentOrb key={a.id} initials={a.initials} color={a.color} size="sm" label={a.name} />
      ))}
      {extra > 0 ? <span className="sf-orb-stack__more">+{extra}</span> : null}
    </div>
  );
}

export interface LivenessRingProps {
  status: StatusKind;
  lastHeartbeat: string;
  label?: string;
}

export function LivenessRing({ status, lastHeartbeat, label }: LivenessRingProps) {
  return (
    <span className="sf-liveness-ring" data-status={status} role="status">
      <span className="sf-liveness-ring__dot" aria-hidden="true" />
      <span>{label ?? status}</span>
      <span className="sf-liveness-ring__time">{lastHeartbeat}</span>
    </span>
  );
}

export interface HeartbeatBeat {
  id: string;
  status: 'ok' | 'warn' | 'failed' | 'idle';
  label: string;
}

export interface HeartbeatStripProps {
  beats: HeartbeatBeat[];
  summary?: string;
}

export function HeartbeatStrip({ beats, summary }: HeartbeatStripProps) {
  return (
    <div className="sf-heartbeat" role="region" aria-label="Agent heartbeat history">
      <div className="sf-heartbeat__bars">
        {beats.map((b) => (
          <span
            key={b.id}
            className="sf-heartbeat__bar"
            data-status={b.status}
            title={b.label}
          />
        ))}
      </div>
      {summary ? <span className="sf-heartbeat__summary">{summary}</span> : null}
    </div>
  );
}
