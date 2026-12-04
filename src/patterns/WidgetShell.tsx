import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { SourceChip } from '../parts';

export interface KpiCell {
  label: string;
  value: string;
  delta?: string;
  trend?: 'up' | 'down' | 'flat';
}

export interface FlushKpiStripProps {
  items: KpiCell[];
  className?: string;
}

export function FlushKpiStrip({ items, className }: FlushKpiStripProps) {
  return (
    <div
      className={['sfnxt-kpi-strip', className].filter(Boolean).join(' ')}
      role="list"
      aria-label="Key metrics"
    >
      {items.map((item) => (
        <div key={item.label} className="sfnxt-kpi-strip__cell" role="listitem">
          <span className="sfnxt-kpi-strip__label">{item.label}</span>
          <div className="sfnxt-kpi-strip__val-row">
            <span className="sfnxt-kpi-strip__value">{item.value}</span>
            {item.delta ? (
              <span
                className="sfnxt-kpi-strip__delta"
                data-trend={item.trend ?? 'flat'}
              >
                {item.trend === 'up' ? (
                  <ArrowUpRight size={12} strokeWidth={2.2} aria-hidden="true" />
                ) : item.trend === 'down' ? (
                  <ArrowDownRight size={12} strokeWidth={2.2} aria-hidden="true" />
                ) : (
                  <Minus size={12} strokeWidth={2.2} aria-hidden="true" />
                )}
                <span>{item.delta}</span>
              </span>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export interface WidgetShellProps {
  title: string;
  subtitle?: string;
  source?: string;
  kpis?: KpiCell[];
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function WidgetShell({
  title,
  subtitle,
  source,
  kpis,
  actions,
  children,
  className,
}: WidgetShellProps) {
  return (
    <section
      className={['sfnxt-widget', className].filter(Boolean).join(' ')}
      aria-label={title}
    >
      <header className="sfnxt-widget__head">
        <div className="sfnxt-widget__titles">
          <div className="sfnxt-widget__title-row">
            <h3 className="sfnxt-widget__title">{title}</h3>
            {source ? <SourceChip source="Salesforce" label={source} /> : null}
          </div>
          {subtitle ? (
            <p className="sfnxt-widget__subtitle">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="sfnxt-widget__actions">{actions}</div> : null}
      </header>

      {kpis && kpis.length > 0 ? <FlushKpiStrip items={kpis} /> : null}

      <div className="sfnxt-widget__body">{children}</div>
    </section>
  );
}
