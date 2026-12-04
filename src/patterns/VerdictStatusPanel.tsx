import type { ReactNode } from 'react';
import type { StatusKind } from '../contracts';
import { StatusWord } from '../parts';

export interface GateSegment {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail' | 'pending';
  count?: number;
}

export interface SegmentedGateBarProps {
  segments: GateSegment[];
  className?: string;
}

export function SegmentedGateBar({ segments, className }: SegmentedGateBarProps) {
  return (
    <div className={['sfnxt-gate-bar', className].filter(Boolean).join(' ')}>
      <div className="sfnxt-gate-bar__track" role="list" aria-label="Launch gate checks">
        {segments.map((segment) => (
          <div
            key={segment.id}
            role="listitem"
            className="sfnxt-gate-bar__seg"
            data-status={segment.status}
            style={{ flexGrow: Math.max(1, segment.count ?? 1) }}
            title={
              segment.count !== undefined
                ? `${segment.label}: ${segment.count}`
                : segment.label
            }
          />
        ))}
      </div>

      <ul className="sfnxt-gate-bar__legend">
        {segments.map((segment) => (
          <li key={segment.id} className="sfnxt-gate-bar__legend-item">
            <span
              className="sfnxt-gate-bar__swatch"
              data-status={segment.status}
              aria-hidden="true"
            />
            <span>{segment.label}</span>
            {segment.count !== undefined ? (
              <span className="sfnxt-gate-bar__count">{segment.count}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface VerdictStatusPanelProps {
  verdict: 'ready' | 'watch' | 'blocked';
  headline: string;
  summary: string;
  segments: GateSegment[];
  updatedAt?: string;
  actions?: ReactNode;
  className?: string;
}

const VERDICT_STATUS: Record<
  VerdictStatusPanelProps['verdict'],
  { status: StatusKind; label: string }
> = {
  ready: { status: 'ready', label: 'Ready' },
  watch: { status: 'attention', label: 'Watch' },
  blocked: { status: 'failed', label: 'Blocked' },
};

export function VerdictStatusPanel({
  verdict,
  headline,
  summary,
  segments,
  updatedAt,
  actions,
  className,
}: VerdictStatusPanelProps) {
  const mapped = VERDICT_STATUS[verdict];

  return (
    <section
      className={['sfnxt-verdict', className].filter(Boolean).join(' ')}
      data-verdict={verdict}
      aria-label={headline}
    >
      <div className="sfnxt-verdict__head">
        <div className="sfnxt-verdict__copy">
          <div className="sfnxt-verdict__top">
            <StatusWord status={mapped.status} label={mapped.label} />
            {updatedAt ? (
              <span className="sfnxt-verdict__updated">Updated {updatedAt}</span>
            ) : null}
          </div>
          <h2 className="sfnxt-verdict__headline">{headline}</h2>
          <p className="sfnxt-verdict__summary">{summary}</p>
        </div>
        {actions ? <div className="sfnxt-verdict__actions">{actions}</div> : null}
      </div>

      <SegmentedGateBar segments={segments} />
    </section>
  );
}
