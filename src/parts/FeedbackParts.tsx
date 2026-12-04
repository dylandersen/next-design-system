import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import type { AgentColor } from '../contracts';

export interface ReceiptProps {
  sentence: string;
  sub?: string;
  agentColor?: AgentColor;
  progress?: number;
  actionLabel?: string;
  onAction?: () => void;
  kind?: 'active' | 'applied' | 'undone';
  className?: string;
}

export function Receipt({
  sentence,
  sub,
  agentColor = 'cobalt',
  progress,
  actionLabel,
  onAction,
  kind = 'active',
  className,
}: ReceiptProps) {
  const clampedProgress =
    progress !== undefined ? Math.min(1, Math.max(0, progress)) : undefined;

  return (
    <div
      className={['sfnxt-receipt', className].filter(Boolean).join(' ')}
      data-agent-color={agentColor}
      data-kind={kind}
      role="status"
      aria-live="polite"
    >
      <div className="sfnxt-receipt__row">
        <div className="sfnxt-receipt__copy">
          <span className="sfnxt-receipt__sentence">{sentence}</span>
          {sub ? <span className="sfnxt-receipt__sub">{sub}</span> : null}
        </div>
        {actionLabel && onAction ? (
          <button
            type="button"
            className="sfnxt-receipt__action"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        ) : null}
      </div>

      {clampedProgress !== undefined ? (
        <div
          className="sfnxt-receipt__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clampedProgress * 100)}
        >
          <div
            className="sfnxt-receipt__fill"
            style={{ width: `${Math.round(clampedProgress * 100)}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}

export interface ChipProps {
  label: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  active?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
}

export function Chip({
  label,
  leading,
  trailing,
  active = false,
  onClick,
  onRemove,
  className,
}: ChipProps) {
  const classes = ['sfnxt-chip', className].filter(Boolean).join(' ');

  if (onClick && !onRemove) {
    return (
      <button
        type="button"
        className={classes}
        data-active={active ? 'true' : 'false'}
        aria-pressed={active}
        onClick={onClick}
      >
        {leading ? <span aria-hidden="true">{leading}</span> : null}
        <span>{label}</span>
        {trailing ? <span>{trailing}</span> : null}
      </button>
    );
  }

  return (
    <span className={classes} data-active={active ? 'true' : 'false'}>
      {leading ? <span aria-hidden="true">{leading}</span> : null}
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          style={{
            border: 0,
            background: 'transparent',
            color: 'inherit',
            font: 'inherit',
            padding: 0,
            cursor: 'pointer',
          }}
        >
          {label}
        </button>
      ) : (
        <span>{label}</span>
      )}
      {trailing ? <span>{trailing}</span> : null}
      {onRemove ? (
        <button
          type="button"
          className="sfnxt-chip__remove"
          aria-label={`Remove ${label}`}
          onClick={onRemove}
        >
          <X size={12} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}

export interface ChipPairProps {
  first: ReactNode;
  second: ReactNode;
  className?: string;
}

export function ChipPair({ first, second, className }: ChipPairProps) {
  return (
    <span className={['sfnxt-chip-pair', className].filter(Boolean).join(' ')}>
      <span className="sfnxt-chip-pair__first">{first}</span>
      <span className="sfnxt-chip-pair__second">{second}</span>
    </span>
  );
}

export interface SourceChipProps {
  source: string;
  label: string;
  href?: string;
  className?: string;
}

export function SourceChip({ source, label, href, className }: SourceChipProps) {
  const classes = ['sfnxt-source-chip', className].filter(Boolean).join(' ');
  const inner = (
    <>
      <span className="sfnxt-source-chip__source">{source}</span>
      <span className="sfnxt-source-chip__sep" aria-hidden="true">
        /
      </span>
      <span className="sfnxt-source-chip__label">{label}</span>
    </>
  );

  if (href) {
    return (
      <a className={classes} href={href} target="_blank" rel="noreferrer">
        {inner}
      </a>
    );
  }

  return <span className={classes}>{inner}</span>;
}
