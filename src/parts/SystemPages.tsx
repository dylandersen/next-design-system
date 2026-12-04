import type { ReactNode } from 'react';
import { AlertTriangle, Check, ShieldCheck } from 'lucide-react';
import type { DataState } from '../contracts';
import { Button } from '../primitives/Button';
import { Loading } from '../primitives/Feedback';
import { EmptyState } from './DataParts';
import { SourceError } from './DataHonesty';

export interface ErrorPageProps {
  title: string;
  reason: string;
  code?: string;
  headingLevel?: 1 | 2 | 3;
  primaryAction?: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
  className?: string;
}

export function ErrorPage({
  title,
  reason,
  code,
  headingLevel = 2,
  primaryAction,
  secondaryAction,
  className,
}: ErrorPageProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <section className={['sf-error-page', className].filter(Boolean).join(' ')}>
      <div className="sf-error-page__icon" aria-hidden="true">
        <AlertTriangle size={22} />
      </div>
      <Heading className="sf-error-page__title">{title}</Heading>
      <p className="sf-error-page__reason">{reason}</p>
      <div className="sf-error-page__actions">
        {primaryAction ? (
          <Button variant="primary" size="sm" onClick={primaryAction.onClick}>
            {primaryAction.label}
          </Button>
        ) : null}
        {secondaryAction ? (
          <Button variant="outline" size="sm" onClick={secondaryAction.onClick}>
            {secondaryAction.label}
          </Button>
        ) : null}
      </div>
      {code ? <code className="sf-error-page__code">{code}</code> : null}
    </section>
  );
}

export interface AuthCardProps {
  title: string;
  description?: string;
  status?: string;
  statusTone?: 'info' | 'success' | 'error';
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AuthCard({
  title,
  description,
  status,
  statusTone = 'info',
  footer,
  children,
  className,
}: AuthCardProps) {
  return (
    <section className={['sf-auth-card', className].filter(Boolean).join(' ')} aria-label={title}>
      <div className="sf-auth-card__brand">
        <ShieldCheck size={18} aria-hidden="true" />
        <span>Salesforce Workspace</span>
      </div>
      <h2 className="sf-auth-card__title">{title}</h2>
      {description ? <p className="sf-auth-card__desc">{description}</p> : null}
      {status ? (
        <div className="sf-auth-card__status" data-tone={statusTone} role="status">
          {status}
        </div>
      ) : null}
      <div className="sf-auth-card__body">{children}</div>
      {footer ? <div className="sf-auth-card__footer">{footer}</div> : null}
    </section>
  );
}

export interface SetupStepItem {
  id: string;
  title: string;
  description: string;
  done?: boolean;
  current?: boolean;
  action?: ReactNode;
}

export interface SetupStepsProps {
  steps: SetupStepItem[];
  className?: string;
}

export function SetupSteps({ steps, className }: SetupStepsProps) {
  return (
    <ol className={['sf-setup-steps', className].filter(Boolean).join(' ')}>
      {steps.map((step, idx) => (
        <li
          key={step.id}
          className="sf-setup-step"
          data-done={step.done ? 'true' : undefined}
          data-current={step.current ? 'true' : undefined}
        >
          <span className="sf-setup-step__num" aria-hidden="true">
            {step.done ? <Check size={12} /> : idx + 1}
          </span>
          <div className="sf-setup-step__body">
            <div className="sf-setup-step__title">{step.title}</div>
            <div className="sf-setup-step__desc">{step.description}</div>
          </div>
          {step.action ? <div className="sf-setup-step__action">{step.action}</div> : null}
        </li>
      ))}
    </ol>
  );
}

export interface FirstRunProps {
  title: string;
  description: string;
  step: number;
  totalSteps: number;
  primaryLabel: string;
  onPrimary: () => void;
  onSkip?: () => void;
  children?: ReactNode;
}

export function FirstRun({
  title,
  description,
  step,
  totalSteps,
  primaryLabel,
  onPrimary,
  onSkip,
  children,
}: FirstRunProps) {
  return (
    <section className="sf-first-run">
      <div className="sf-first-run__step">
        Step {step} of {totalSteps}
      </div>
      <h2 className="sf-first-run__title">{title}</h2>
      <p className="sf-first-run__desc">{description}</p>
      {children ? <div className="sf-first-run__content">{children}</div> : null}
      <div className="sf-first-run__actions">
        {onSkip ? (
          <Button variant="ghost" size="sm" onClick={onSkip}>
            Skip for now
          </Button>
        ) : null}
        <Button variant="primary" size="sm" onClick={onPrimary}>
          {primaryLabel}
        </Button>
      </div>
    </section>
  );
}

export interface QueryStateProps {
  state: DataState;
  source?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  children: ReactNode;
}

export function QueryState({
  state,
  source = 'Salesforce Workspace',
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'Records will appear here once synced.',
  onRetry,
  children,
}: QueryStateProps) {
  if (state === 'loading') return <Loading elapsedMs={700} layout="known" />;
  if (state === 'error') return <SourceError source={source} onRetry={onRetry} />;
  if (state === 'empty') {
    return <EmptyState heading={emptyTitle} body={emptyDescription} />;
  }
  if (state === 'unavailable') {
    return (
      <EmptyState
        heading="Data unavailable"
        body={`Connected source ${source} did not return readable fields.`}
      />
    );
  }
  return <>{children}</>;
}
