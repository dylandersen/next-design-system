import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import type { BadgeTone } from '../contracts';

export interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  dot?: boolean;
  size?: 'sm' | 'md';
  children: ReactNode;
  className?: string;
}

export function Badge({
  tone = 'neutral',
  icon,
  dot = false,
  size = 'md',
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={['sf-badge', className].filter(Boolean).join(' ')}
      data-tone={tone}
      data-size={size}
    >
      {dot ? <span className="sf-badge-dot" aria-hidden="true" /> : null}
      {icon ? (
        <span className="sf-badge-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="sf-badge-label">{children}</span>
    </span>
  );
}

export interface CountProps {
  value: number;
  max?: number;
  tone?: BadgeTone;
  className?: string;
}

export function Count({
  value,
  max = 99,
  tone = 'neutral',
  className,
}: CountProps) {
  const display = value > max ? `${max}+` : String(value);
  return (
    <span
      className={['sf-count', className].filter(Boolean).join(' ')}
      data-tone={tone}
    >
      {display}
    </span>
  );
}

export function OperatorLockedBadge({
  owner = 'Instance operator',
  reason,
  className,
}: {
  owner?: string;
  reason?: string;
  className?: string;
}) {
  const label = `Locked by ${owner}`;
  const tooltip = reason ?? label;

  return (
    <span
      className={['sf-badge', 'sf-locked-badge', className].filter(Boolean).join(' ')}
      data-tone="locked"
      data-size="sm"
      title={tooltip}
      aria-label={reason ? `${label}: ${reason}` : label}
    >
      <span className="sf-badge-icon" aria-hidden="true">
        <Lock size={11} />
      </span>
      <span className="sf-badge-label">{label}</span>
    </span>
  );
}

export function KeyCap({
  keys,
  className,
}: {
  keys: string[];
  className?: string;
}) {
  return (
    <span className={['sf-keycap-group', className].filter(Boolean).join(' ')}>
      {keys.map((key, index) => (
        <kbd key={`${key}-${index}`} className="sf-keycap">
          {key}
        </kbd>
      ))}
    </span>
  );
}
