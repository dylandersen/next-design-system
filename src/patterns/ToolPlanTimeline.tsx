import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { StatusKind } from '../contracts';
import { StatusGlyph, StatusWord } from '../parts';

export interface PlanStep {
  id: string;
  title: string;
  tool: string;
  status: StatusKind;
  duration?: string;
  output?: string;
}

export interface ToolPlanTimelineProps {
  title?: string;
  steps: PlanStep[];
  className?: string;
}

export function ToolPlanTimeline({
  title = 'Execution plan',
  steps,
  className,
}: ToolPlanTimelineProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const completedCount = steps.filter(
    (step) => step.status === 'ready' || step.status === 'live'
  ).length;

  const toggleStep = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      className={['sfnxt-plan', className].filter(Boolean).join(' ')}
      aria-label={title}
    >
      <div className="sfnxt-plan__head">
        <h3 className="sfnxt-plan__title">{title}</h3>
        <span className="sfnxt-plan__progress">
          {completedCount} of {steps.length} complete
        </span>
      </div>

      <ol className="sfnxt-plan__list">
        {steps.map((step) => {
          const isOpen = Boolean(expandedIds[step.id]);
          return (
            <li key={step.id} className="sfnxt-plan__step">
              <div className="sfnxt-plan__rail" aria-hidden="true">
                <span className="sfnxt-plan__node">
                  <StatusGlyph status={step.status} size={12} />
                </span>
                <span className="sfnxt-plan__line" />
              </div>

              <div className="sfnxt-plan__content">
                <div className="sfnxt-plan__row">
                  <div className="sfnxt-plan__step-main">
                    <span className="sfnxt-plan__step-title">{step.title}</span>
                    <code className="sfnxt-plan__tool">{step.tool}</code>
                  </div>
                  <div className="sfnxt-plan__meta">
                    {step.duration ? (
                      <span className="sfnxt-plan__duration">
                        {step.duration}
                      </span>
                    ) : null}
                    <StatusWord status={step.status} size="sm" />
                  </div>
                </div>

                {step.output ? (
                  <>
                    <button
                      type="button"
                      className="sfnxt-plan__toggle"
                      aria-expanded={isOpen}
                      onClick={() => toggleStep(step.id)}
                    >
                      {isOpen ? (
                        <ChevronDown size={13} strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <ChevronRight size={13} strokeWidth={2} aria-hidden="true" />
                      )}
                      <span>{isOpen ? 'Hide output' : 'View output'}</span>
                    </button>
                    {isOpen ? (
                      <pre className="sfnxt-plan__output">{step.output}</pre>
                    ) : null}
                  </>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
