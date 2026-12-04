import { useEffect, useRef, type FormHTMLAttributes, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export interface FormErrorItem {
  fieldId: string;
  message: string;
}

export interface ErrorSummaryProps {
  title?: string;
  errors: FormErrorItem[];
  autoFocus?: boolean;
  className?: string;
}

/**
 * Form-level ErrorSummary (from aiforce-ui DESIGN_GUIDE):
 * Single alert at top of form linking directly to each invalid field while
 * keeping Save enabled so users can submit and see all remaining issues.
 */
export function ErrorSummary({
  title = 'Fix the following before saving',
  errors,
  autoFocus = true,
  className,
}: ErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus && errors.length > 0) {
      ref.current?.focus();
    }
  }, [autoFocus, errors.length]);

  if (errors.length === 0) return null;

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className={['sf-error-summary', className].filter(Boolean).join(' ')}
    >
      <div className="sf-error-summary__head">
        <AlertCircle size={15} aria-hidden="true" />
        <strong>{title}</strong>
      </div>
      <ul className="sf-error-summary__list">
        {errors.map((err) => (
          <li key={`${err.fieldId}-${err.message}`}>
            <a
              href={`#${err.fieldId}`}
              className="sf-error-summary__link"
              onClick={(e) => {
                const target = document.getElementById(err.fieldId);
                if (target) {
                  e.preventDefault();
                  target.focus();
                }
              }}
            >
              {err.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  errors?: FormErrorItem[];
  errorSummaryTitle?: string;
  children: ReactNode;
}

export function Form({
  errors = [],
  errorSummaryTitle,
  className,
  children,
  ...rest
}: FormProps) {
  return (
    <form className={['sf-form', className].filter(Boolean).join(' ')} noValidate {...rest}>
      <ErrorSummary title={errorSummaryTitle} errors={errors} />
      {children}
    </form>
  );
}

export interface FormSectionProps {
  title: string;
  description?: string;
  layout?: 'stacked' | 'settings';
  children: ReactNode;
  className?: string;
}

export function FormSection({
  title,
  description,
  layout = 'stacked',
  children,
  className,
}: FormSectionProps) {
  return (
    <fieldset
      className={['sf-form-section', className].filter(Boolean).join(' ')}
      data-layout={layout}
    >
      <div className="sf-form-section__head">
        <legend className="sf-form-section__title">{title}</legend>
        {description ? <p className="sf-form-section__desc">{description}</p> : null}
      </div>
      <div className="sf-form-section__body">{children}</div>
    </fieldset>
  );
}

export interface FormBarProps {
  status?: string;
  leading?: ReactNode;
  actions: ReactNode;
  className?: string;
}

export function FormBar({ status, leading, actions, className }: FormBarProps) {
  return (
    <div className={['sf-form-bar', className].filter(Boolean).join(' ')}>
      <div className="sf-form-bar__left">
        {leading}
        {status ? (
          <span className="sf-form-bar__status" role="status" aria-live="polite">
            {status}
          </span>
        ) : null}
      </div>
      <div className="sf-form-bar__actions">{actions}</div>
    </div>
  );
}

export interface SaveBarProps {
  dirty: boolean;
  saving?: boolean;
  message?: string;
  onDiscard: () => void;
  onSave: () => void;
  saveLabel?: string;
  discardLabel?: string;
  className?: string;
}

export function SaveBar({
  dirty,
  saving = false,
  message = 'You have unsaved changes.',
  onDiscard,
  onSave,
  saveLabel = 'Save changes',
  discardLabel = 'Discard',
  className,
}: SaveBarProps) {
  if (!dirty) return null;

  return (
    <div
      className={['sf-save-bar', className].filter(Boolean).join(' ')}
      role="region"
      aria-label="Unsaved changes"
    >
      <span className="sf-save-bar__msg">{message}</span>
      <div className="sf-save-bar__actions">
        <Button variant="ghost" size="sm" disabled={saving} onClick={onDiscard}>
          {discardLabel}
        </Button>
        <Button variant="primary" size="sm" loading={saving} onClick={onSave}>
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}
