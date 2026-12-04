import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { getThemeScopeAttributes, useDesignSystemOptional } from '../tokens/ThemeProvider';
import { KeyCap } from './Badge';

function useEscapeToClose(open: boolean, onOpenChange: (open: boolean) => void) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onOpenChange(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);
}

export function ThemedOverlayPortal({ children }: { children: ReactNode }) {
  const ctx = useDesignSystemOptional();
  const scopeAttrs = getThemeScopeAttributes(ctx);
  const wrapped = (
    <div {...scopeAttrs} data-sfnxt-portal="true" className="sf-portal-root">
      {children}
    </div>
  );
  if (typeof document !== 'undefined' && document.body) {
    return createPortal(wrapped, document.body);
  }
  return wrapped;
}

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  footer?: ReactNode;
  width?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  width = 'md',
  children,
}: DialogProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEscapeToClose(open, onOpenChange);

  useEffect(() => {
    if (open) {
      panelRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <ThemedOverlayPortal>
    <div
      className="sf-backdrop"
      data-overlay="dialog"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onOpenChange(false);
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        data-width={width}
        className="sf-dialog"
      >
        <div className="sf-overlay-header">
          <div className="sf-overlay-titles">
            <h2 id={titleId} className="sf-overlay-title">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="sf-overlay-desc">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="sf-overlay-close"
            aria-label="Close dialog"
            onClick={() => onOpenChange(false)}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="sf-overlay-body">{children}</div>

        {footer ? <div className="sf-overlay-footer">{footer}</div> : null}
      </div>
    </div>
    </ThemedOverlayPortal>
  );
}

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: 'right' | 'left';
  title: string;
  description?: string;
  footer?: ReactNode;
  children: ReactNode;
}

export function Sheet({
  open,
  onOpenChange,
  side = 'right',
  title,
  description,
  footer,
  children,
}: SheetProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEscapeToClose(open, onOpenChange);

  useEffect(() => {
    if (open) {
      panelRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <ThemedOverlayPortal>
    <div
      className="sf-backdrop"
      data-overlay="sheet"
      data-side={side}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onOpenChange(false);
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        data-side={side}
        className="sf-sheet"
      >
        <div className="sf-overlay-header">
          <div className="sf-overlay-titles">
            <h2 id={titleId} className="sf-overlay-title">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="sf-overlay-desc">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="sf-overlay-close"
            aria-label="Close panel"
            onClick={() => onOpenChange(false)}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="sf-overlay-body">{children}</div>

        {footer ? <div className="sf-overlay-footer">{footer}</div> : null}
      </div>
    </div>
    </ThemedOverlayPortal>
  );
}

export interface BannerProps {
  tone?: 'neutral' | 'info' | 'warning' | 'danger';
  title: string;
  body?: ReactNode;
  actions?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function Banner({
  tone = 'neutral',
  title,
  body,
  actions,
  compact = false,
  className,
}: BannerProps) {
  const Icon =
    tone === 'danger'
      ? AlertCircle
      : tone === 'warning'
        ? AlertTriangle
        : Info;

  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      data-tone={tone}
      data-compact={compact ? 'true' : undefined}
      className={['sf-banner', className].filter(Boolean).join(' ')}
    >
      <span className="sf-banner-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      <div className="sf-banner-content">
        <div className="sf-banner-title">{title}</div>
        {body ? <div className="sf-banner-body">{body}</div> : null}
      </div>
      {actions ? <div className="sf-banner-actions">{actions}</div> : null}
    </div>
  );
}

export interface TooltipProps {
  content: string;
  kbd?: string[];
  children: ReactNode;
}

export function Tooltip({
  content,
  kbd,
  children,
}: TooltipProps) {
  const tooltipId = useId();

  return (
    <span className="sf-tooltip-wrap" aria-describedby={tooltipId}>
      {children}
      <span id={tooltipId} role="tooltip" className="sf-tooltip">
        <span>{content}</span>
        {kbd && kbd.length > 0 ? <KeyCap keys={kbd} className="sf-tooltip-kbd" /> : null}
      </span>
    </span>
  );
}
