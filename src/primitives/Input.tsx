import {
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { Check, Copy } from 'lucide-react';

export interface FieldProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
  className,
}: FieldProps) {
  const hintId = id && hint && !error ? `${id}-hint` : undefined;
  const errorId = id && error ? `${id}-error` : undefined;

  return (
    <div
      className={['sf-field', className].filter(Boolean).join(' ')}
      data-invalid={error ? 'true' : undefined}
    >
      {label ? (
        <label htmlFor={id} className="sf-field-label">
          <span>{label}</span>
          {required ? (
            <span className="sf-field-required" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p id={errorId} className="sf-field-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="sf-field-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  mono?: boolean;
}

export function Input({
  id,
  label,
  hint,
  error,
  leading,
  trailing,
  mono = false,
  required,
  disabled,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedByIds = [
    ariaDescribedBy,
    error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  const control = (
    <div
      className={['sf-input-wrap', !label && !hint && !error ? className : undefined]
        .filter(Boolean)
        .join(' ')}
      data-invalid={error ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-mono={mono ? 'true' : undefined}
    >
      {leading ? (
        <span className="sf-input-adorn sf-input-leading" aria-hidden="true">
          {leading}
        </span>
      ) : null}
      <input
        {...rest}
        id={inputId}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : rest['aria-invalid']}
        aria-describedby={describedByIds || undefined}
        className="sf-input"
      />
      {trailing ? (
        <span className="sf-input-adorn sf-input-trailing">{trailing}</span>
      ) : null}
    </div>
  );

  if (label || hint || error) {
    return (
      <Field
        id={inputId}
        label={label}
        hint={hint}
        error={error}
        required={required}
        className={className}
      >
        {control}
      </Field>
    );
  }

  return control;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  mono?: boolean;
}

export function Textarea({
  id,
  label,
  hint,
  error,
  mono = false,
  required,
  disabled,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const describedByIds = [
    ariaDescribedBy,
    error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  const control = (
    <textarea
      {...rest}
      id={textareaId}
      required={required}
      disabled={disabled}
      aria-invalid={error ? true : rest['aria-invalid']}
      aria-describedby={describedByIds || undefined}
      data-invalid={error ? 'true' : undefined}
      data-mono={mono ? 'true' : undefined}
      className={['sf-textarea', !label && !hint && !error ? className : undefined]
        .filter(Boolean)
        .join(' ')}
    />
  );

  if (label || hint || error) {
    return (
      <Field
        id={textareaId}
        label={label}
        hint={hint}
        error={error}
        required={required}
        className={className}
      >
        {control}
      </Field>
    );
  }

  return control;
}

export interface CopyFieldProps {
  value: string;
  label?: string;
  mono?: boolean;
  className?: string;
}

export function CopyField({
  value,
  label,
  mono = true,
  className,
}: CopyFieldProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
      }
    } catch {
      // Clipboard API may be unavailable in restricted contexts; still confirm feedback gracefully.
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1800);
  }

  return (
    <div
      className={['sf-copy', className].filter(Boolean).join(' ')}
      data-mono={mono ? 'true' : undefined}
      data-copied={copied ? 'true' : undefined}
    >
      <span className="sf-copy-value" title={value}>
        {label ?? value}
      </span>
      <button
        type="button"
        className="sf-copy-btn"
        onClick={handleCopy}
        aria-label={copied ? 'Copied' : `Copy ${label ?? value}`}
      >
        {copied ? (
          <Check size={13} aria-hidden="true" />
        ) : (
          <Copy size={13} aria-hidden="true" />
        )}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}
