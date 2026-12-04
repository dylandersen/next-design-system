import { useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { Check, Copy, Loader2 } from 'lucide-react';
import { getAgentSafetyAttrs, type AgentSafetyProps } from '../contracts';

export type ButtonVariant =
  | 'primary'
  | 'cta'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'link';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, AgentSafetyProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
  loading?: boolean;
  pressed?: boolean;
  reason?: string;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  pressed,
  reason,
  agentConfirm,
  agentSecret,
  agentHidden,
  disabled,
  title,
  type = 'button',
  className,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const hasReason = Boolean(reason);
  const isSoftDisabled = hasReason || loading;
  const isBlocked = Boolean(disabled) || isSoftDisabled;
  const spinnerSize = size === 'xs' ? 12 : size === 'sm' ? 13 : 14;
  const safetyAttrs = getAgentSafetyAttrs({ agentConfirm, agentSecret, agentHidden });

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (isBlocked) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      {...rest}
      {...safetyAttrs}
      type={type}
      disabled={Boolean(disabled)}
      aria-disabled={isSoftDisabled || Boolean(disabled) ? 'true' : undefined}
      aria-busy={loading ? 'true' : undefined}
      aria-pressed={pressed !== undefined ? pressed : undefined}
      title={title ?? reason}
      data-variant={variant}
      data-size={size}
      data-loading={loading ? 'true' : undefined}
      data-reason={hasReason ? 'true' : undefined}
      data-pressed={pressed ? 'true' : undefined}
      className={['sf-btn', className].filter(Boolean).join(' ')}
      onClick={handleClick}
    >
      {loading ? (
        <span className="sf-btn-icon" aria-hidden="true">
          <Loader2 size={spinnerSize} className="sf-spin" />
        </span>
      ) : icon ? (
        <span className="sf-btn-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children !== undefined && children !== null && children !== false ? (
        <span className="sf-btn-label">{children}</span>
      ) : null}
      {!loading && iconRight ? (
        <span className="sf-btn-icon" aria-hidden="true">
          {iconRight}
        </span>
      ) : null}
    </button>
  );
}

export interface IconButtonProps extends Omit<ButtonProps, 'size' | 'children' | 'icon'> {
  /** Required accessible name for icon-only actions */
  label: string;
  icon: ReactNode;
  compact?: boolean;
}

export function IconButton({
  label,
  icon,
  variant = 'ghost',
  compact = false,
  title,
  ...rest
}: IconButtonProps) {
  return (
    <Button
      {...rest}
      variant={variant}
      size={compact ? 'xs' : 'icon'}
      icon={icon}
      aria-label={label}
      title={title ?? label}
    />
  );
}

export interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  value: string;
  label?: string;
  copiedLabel?: string;
  onCopied?: (value: string) => void;
}

export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  variant = 'ghost',
  size = 'xs',
  onCopied,
  ...rest
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value).catch(() => undefined);
    }
    setCopied(true);
    onCopied?.(value);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Button
      {...rest}
      variant={variant}
      size={size}
      icon={copied ? <Check size={12} /> : <Copy size={12} />}
      aria-live="polite"
      onClick={handleCopy}
    >
      {copied ? copiedLabel : label}
    </Button>
  );
}
