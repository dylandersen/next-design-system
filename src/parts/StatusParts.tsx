import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  CircleDashed,
  Clock,
  Loader2,
  PauseCircle,
  XCircle,
} from 'lucide-react';
import type { AgentColor, StatusKind } from '../contracts';

export interface StatusMetaEntry {
  label: string;
  isRisk: boolean;
  tone: 'neutral' | 'live' | 'active' | 'risk';
}

export const STATUS_META: Record<StatusKind, StatusMetaEntry> = {
  live: { label: 'Live', isRisk: false, tone: 'live' },
  ready: { label: 'Ready', isRisk: false, tone: 'neutral' },
  running: { label: 'Running', isRisk: false, tone: 'active' },
  queued: { label: 'Queued', isRisk: false, tone: 'neutral' },
  paused: { label: 'Paused', isRisk: false, tone: 'neutral' },
  waiting: { label: 'Waiting', isRisk: false, tone: 'neutral' },
  attention: { label: 'Needs attention', isRisk: true, tone: 'risk' },
  failed: { label: 'Failed', isRisk: true, tone: 'risk' },
  archived: { label: 'Archived', isRisk: false, tone: 'neutral' },
};

export interface StatusGlyphProps {
  status: StatusKind;
  size?: number;
  className?: string;
}

export function StatusGlyph({ status, size = 14, className }: StatusGlyphProps) {
  const classes = ['sfnxt-status-glyph', className].filter(Boolean).join(' ');

  if (status === 'live') {
    const dotSize = Math.max(6, Math.round(size * 0.55));
    return (
      <span className={classes} data-status={status} aria-hidden="true">
        <span
          className="sfnxt-status-dot"
          style={{ width: dotSize, height: dotSize }}
        />
      </span>
    );
  }

  let icon;
  switch (status) {
    case 'ready':
      icon = <CheckCircle2 size={size} strokeWidth={2} />;
      break;
    case 'running':
      icon = <Loader2 size={size} strokeWidth={2} className="sfnxt-status-glyph--spin" />;
      break;
    case 'queued':
      icon = <Clock size={size} strokeWidth={2} />;
      break;
    case 'paused':
      icon = <PauseCircle size={size} strokeWidth={2} />;
      break;
    case 'waiting':
      icon = <CircleDashed size={size} strokeWidth={2} />;
      break;
    case 'attention':
      icon = <AlertTriangle size={size} strokeWidth={2} />;
      break;
    case 'failed':
      icon = <XCircle size={size} strokeWidth={2} />;
      break;
    case 'archived':
      icon = <Archive size={size} strokeWidth={2} />;
      break;
  }

  return (
    <span className={classes} data-status={status} aria-hidden="true">
      {icon}
    </span>
  );
}

export interface StatusWordProps {
  status: StatusKind;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusWord({
  status,
  label,
  size = 'md',
  className,
}: StatusWordProps) {
  const meta = STATUS_META[status];
  const isRisk = status === 'failed' || status === 'attention';

  return (
    <span
      className={['sfnxt-status-word', className].filter(Boolean).join(' ')}
      data-status={status}
      data-tone={meta.tone}
      data-risk={isRisk ? 'true' : 'false'}
      data-size={size}
    >
      <StatusGlyph status={status} size={size === 'sm' ? 12 : 14} />
      <span>{label ?? meta.label}</span>
    </span>
  );
}

export interface AgentPictureProps {
  initials: string;
  name: string;
  color?: AgentColor;
  size?: 24 | 28 | 34 | 40 | 48;
  status?: StatusKind;
  variant?: 'swatch' | 'orb';
  className?: string;
}

export function AgentPicture({
  initials,
  name,
  color = 'cobalt',
  size = 34,
  status,
  variant = 'swatch',
  className,
}: AgentPictureProps) {
  const fontSize = Math.max(10, Math.round(size * 0.36));
  const cleanInitials = initials.trim().slice(0, 2).toUpperCase();

  return (
    <span
      className={['sfnxt-agent-pic', className].filter(Boolean).join(' ')}
      data-agent-color={color}
      data-variant={variant}
      role="img"
      aria-label={name}
      title={name}
      style={{ width: size, height: size, fontSize }}
    >
      <span>{cleanInitials}</span>
      {status ? (
        <span
          className="sfnxt-agent-pic__status"
          data-status={status}
          aria-hidden="true"
        />
      ) : null}
    </span>
  );
}
