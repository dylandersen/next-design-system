import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Chip, StatusWord } from '../parts';

export interface ReadinessItem {
  id: string;
  label: string;
  detail?: string;
  status: 'ready' | 'pending' | 'blocked';
}

export interface ModeOption {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  items: ReadinessItem[];
}

export interface ReadinessChecklistProps {
  modes: ModeOption[];
  selectedModeId: string;
  onSelectMode: (id: string) => void;
  className?: string;
}

export function ReadinessChecklist({
  modes,
  selectedModeId,
  onSelectMode,
  className,
}: ReadinessChecklistProps) {
  const activeMode =
    modes.find((mode) => mode.id === selectedModeId) ?? modes[0];

  return (
    <div className={['sfnxt-readiness', className].filter(Boolean).join(' ')}>
      <div
        className="sfnxt-readiness__modes"
        role="radiogroup"
        aria-label="Deployment mode"
      >
        {modes.map((mode) => {
          const isSelected = mode.id === activeMode?.id;
          const readyCount = mode.items.filter(
            (item) => item.status === 'ready'
          ).length;

          return (
            <button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className="sfnxt-readiness__card"
              onClick={() => onSelectMode(mode.id)}
            >
              <div className="sfnxt-readiness__card-top">
                <span className="sfnxt-readiness__card-lead">
                  <span className="sfnxt-readiness__radio" aria-hidden="true">
                    {isSelected ? (
                      <span className="sfnxt-readiness__radio-dot" />
                    ) : null}
                  </span>
                  <span className="sfnxt-readiness__card-title">
                    {mode.title}
                  </span>
                </span>
                {mode.badge ? <Chip label={mode.badge} /> : null}
              </div>

              <span className="sfnxt-readiness__card-sub">{mode.subtitle}</span>
              <span className="sfnxt-readiness__card-count">
                {readyCount} of {mode.items.length} checks ready
              </span>
            </button>
          );
        })}
      </div>

      {activeMode ? (
        <ul
          className="sfnxt-readiness__checklist"
          aria-label={`${activeMode.title} readiness checklist`}
        >
          {activeMode.items.map((item) => {
            const mappedStatus =
              item.status === 'ready'
                ? 'ready'
                : item.status === 'blocked'
                  ? 'failed'
                  : 'queued';
            const mappedLabel =
              item.status === 'ready'
                ? 'Ready'
                : item.status === 'blocked'
                  ? 'Blocked'
                  : 'Pending';

            return (
              <li key={item.id} className="sfnxt-readiness__item">
                <div className="sfnxt-readiness__item-main">
                  <span
                    className="sfnxt-readiness__item-icon"
                    data-status={item.status}
                    aria-hidden="true"
                  >
                    {item.status === 'ready' ? (
                      <CheckCircle2 size={15} strokeWidth={2} />
                    ) : item.status === 'blocked' ? (
                      <AlertTriangle size={15} strokeWidth={2} />
                    ) : (
                      <Clock size={15} strokeWidth={2} />
                    )}
                  </span>
                  <div className="sfnxt-readiness__item-copy">
                    <span className="sfnxt-readiness__item-label">
                      {item.label}
                    </span>
                    {item.detail ? (
                      <span className="sfnxt-readiness__item-detail">
                        {item.detail}
                      </span>
                    ) : null}
                  </div>
                </div>

                <StatusWord
                  status={mappedStatus}
                  label={mappedLabel}
                  size="sm"
                />
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
