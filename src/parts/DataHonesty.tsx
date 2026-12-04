import { AlertTriangle, Clock, Database, RefreshCw, Sparkles } from 'lucide-react';
import type { DataProvenance, DataState } from '../contracts';
import { Button } from '../primitives/Button';
import { Skeleton } from '../primitives/Feedback';

export interface ProvenanceProps {
  provenance: DataProvenance;
  className?: string;
}

const ORIGIN_LABELS = {
  live: 'Live',
  sample: 'Sample',
  stale: 'Stale',
  cached: 'Cached',
} as const;

export function Provenance({ provenance, className }: ProvenanceProps) {
  const Icon =
    provenance.origin === 'sample'
      ? Sparkles
      : provenance.origin === 'stale'
        ? Clock
        : Database;

  return (
    <span
      className={['sf-provenance', className].filter(Boolean).join(' ')}
      data-origin={provenance.origin}
      title={provenance.note}
    >
      <Icon size={11} aria-hidden="true" />
      <span className="sf-provenance__origin">{ORIGIN_LABELS[provenance.origin]}</span>
      <span className="sf-provenance__sep" aria-hidden="true">·</span>
      <span className="sf-provenance__source">{provenance.source}</span>
      {provenance.asOf ? (
        <>
          <span className="sf-provenance__sep" aria-hidden="true">·</span>
          <span className="sf-provenance__asof">{provenance.asOf}</span>
        </>
      ) : null}
    </span>
  );
}

export interface SourceErrorProps {
  source: string;
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
  className?: string;
}

export function SourceError({
  source,
  message,
  onRetry,
  compact = false,
  className,
}: SourceErrorProps) {
  return (
    <div
      role="alert"
      className={['sf-source-error', className].filter(Boolean).join(' ')}
      data-compact={compact ? 'true' : undefined}
    >
      <AlertTriangle size={14} aria-hidden="true" />
      <span className="sf-source-error__text">
        {message ?? `Could not reach ${source}.`}
      </span>
      {onRetry ? (
        <Button variant="ghost" size="xs" icon={<RefreshCw size={12} />} onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </div>
  );
}

export interface UnavailableProps {
  reason: string;
  label?: string;
  className?: string;
}

/**
 * Renders an unreadable metric honestly as a dash plus its reason (never 0).
 */
export function Unavailable({ reason, label = 'Not available', className }: UnavailableProps) {
  return (
    <span className={['sf-unavailable', className].filter(Boolean).join(' ')} title={reason}>
      <span className="sf-unavailable__dash" aria-label={label}>
        --
      </span>
      <span className="sf-unavailable__reason">{reason}</span>
    </span>
  );
}

export interface StatProps {
  label: string;
  value?: string | number;
  delta?: string;
  deltaTone?: 'neutral' | 'positive' | 'negative';
  state?: DataState;
  unavailableReason?: string;
  errorSource?: string;
  onRetry?: () => void;
  provenance?: DataProvenance;
  className?: string;
}

export function Stat({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  state = 'ready',
  unavailableReason = 'Metric unavailable',
  errorSource = 'data source',
  onRetry,
  provenance,
  className,
}: StatProps) {
  return (
    <div
      className={['sf-stat', className].filter(Boolean).join(' ')}
      data-state={state}
    >
      <div className="sf-stat__head">
        <span className="sf-stat__label">{label}</span>
        {provenance ? <Provenance provenance={provenance} /> : null}
      </div>

      {state === 'loading' ? (
        <div className="sf-stat__body" role="status" aria-label={`Loading ${label}`}>
          <Skeleton width="55%" height="26px" />
          <Skeleton width="35%" height="12px" />
        </div>
      ) : state === 'error' ? (
        <div className="sf-stat__body">
          <SourceError source={errorSource} onRetry={onRetry} compact />
        </div>
      ) : state === 'unavailable' ? (
        <div className="sf-stat__body">
          <Unavailable reason={unavailableReason} />
        </div>
      ) : state === 'empty' ? (
        <div className="sf-stat__body">
          <span className="sf-stat__empty">No records yet</span>
        </div>
      ) : (
        <div className="sf-stat__body">
          <div className="sf-stat__val-row">
            <span className="sf-stat__value">{value ?? '--'}</span>
            {delta ? (
              <span className="sf-stat__delta" data-tone={deltaTone}>
                {delta}
              </span>
            ) : null}
          </div>
          {state === 'stale' ? (
            <span className="sf-stat__note">Showing cached value while refresh runs.</span>
          ) : state === 'partial' ? (
            <span className="sf-stat__note">Partial data: 1 connected source timed out.</span>
          ) : null}
        </div>
      )}
    </div>
  );
}
