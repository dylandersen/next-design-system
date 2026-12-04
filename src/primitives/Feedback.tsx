import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Loader2, X } from 'lucide-react';
import { Button } from './Button';

/* ---------- Announcer (screen-reader live region) ---------- */
interface AnnouncerContextValue {
  announce: (message: string, politeness?: 'polite' | 'assertive') => void;
}

const AnnouncerContext = createContext<AnnouncerContextValue>({
  announce: () => undefined,
});

export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [politeMsg, setPoliteMsg] = useState('');
  const [assertiveMsg, setAssertiveMsg] = useState('');

  const announce = useCallback((message: string, politeness: 'polite' | 'assertive' = 'polite') => {
    if (politeness === 'assertive') {
      setAssertiveMsg('');
      window.setTimeout(() => setAssertiveMsg(message), 10);
    } else {
      setPoliteMsg('');
      window.setTimeout(() => setPoliteMsg(message), 10);
    }
  }, []);

  const value = useMemo(() => ({ announce }), [announce]);

  return (
    <AnnouncerContext.Provider value={value}>
      {children}
      <div className="sf-sr-only" aria-live="polite" aria-atomic="true">
        {politeMsg}
      </div>
      <div className="sf-sr-only" aria-live="assertive" aria-atomic="true">
        {assertiveMsg}
      </div>
    </AnnouncerContext.Provider>
  );
}

export function useAnnounce() {
  return useContext(AnnouncerContext);
}

/* ---------- Toast (with Undo / Retry for optimistic mutations) ---------- */
export interface ToastItem {
  id: string;
  message: string;
  detail?: string;
  tone?: 'neutral' | 'success' | 'warning' | 'risk';
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      return id;
    },
    [],
  );

  const value = useMemo(
    () => ({ toasts, pushToast, dismissToast }),
    [toasts, pushToast, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="sf-toast-viewport" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={() => dismissToast(item.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside a ToastProvider.');
  }
  return ctx;
}

export function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss?: () => void }) {
  return (
    <div className="sf-toast" data-tone={item.tone ?? 'neutral'} role="status">
      <div className="sf-toast__copy">
        <div className="sf-toast__msg">{item.message}</div>
        {item.detail ? <div className="sf-toast__detail">{item.detail}</div> : null}
      </div>
      <div className="sf-toast__actions">
        {item.actionLabel && item.onAction ? (
          <Button
            variant="ghost"
            size="xs"
            className="sf-toast__action"
            onClick={() => {
              item.onAction?.();
              onDismiss?.();
            }}
          >
            {item.actionLabel}
          </Button>
        ) : null}
        {onDismiss ? (
          <button
            type="button"
            className="sf-toast__close"
            aria-label="Dismiss notification"
            onClick={onDismiss}
          >
            <X size={13} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- Progress, Meter, Spinner, Skeleton & Loading ladder ---------- */
export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  className,
}: ProgressProps) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className={['sf-progress', className].filter(Boolean).join(' ')}>
      {label || showValue ? (
        <div className="sf-progress__head">
          {label ? <span className="sf-progress__label">{label}</span> : <span />}
          {showValue ? <span className="sf-progress__val">{pct}%</span> : null}
        </div>
      ) : null}
      <div
        className="sf-progress__track"
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div className="sf-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export interface MeterProps {
  label: string;
  value: number;
  max?: number;
  warnAt?: number;
  dangerAt?: number;
  valueLabel?: string;
  className?: string;
}

/**
 * Threshold meter (for context window usage, rate limits, seat quotas).
 * Automatically shifts tone when crossing warnAt / dangerAt thresholds.
 */
export function Meter({
  label,
  value,
  max = 100,
  warnAt = 75,
  dangerAt = 90,
  valueLabel,
  className,
}: MeterProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const tone = pct >= dangerAt ? 'risk' : pct >= warnAt ? 'warning' : 'normal';

  return (
    <div className={['sf-meter', className].filter(Boolean).join(' ')} data-tone={tone}>
      <div className="sf-meter__head">
        <span className="sf-meter__label">{label}</span>
        <span className="sf-meter__val">{valueLabel ?? `${Math.round(pct)}%`}</span>
      </div>
      <div
        className="sf-meter__track"
        role="meter"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div className="sf-meter__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export function Spinner({ size = 'md', label = 'Loading', className }: SpinnerProps) {
  const px = size === 'sm' ? 14 : size === 'lg' ? 22 : 16;
  return (
    <span className={['sf-spinner', className].filter(Boolean).join(' ')} role="status" aria-label={label}>
      <Loader2 size={px} className="sf-spin" aria-hidden="true" />
      {label ? <span className="sf-spinner__label">{label}</span> : null}
    </span>
  );
}

export interface SkeletonProps {
  width?: string;
  height?: string;
  radius?: 'sm' | 'md' | 'pill';
  className?: string;
}

export function Skeleton({
  width = '100%',
  height = '14px',
  radius = 'sm',
  className,
}: SkeletonProps) {
  return (
    <span
      className={['sf-skeleton', className].filter(Boolean).join(' ')}
      data-radius={radius}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export interface LoadingProps {
  /** Elapsed wait time in ms to drive the 300ms / 2s / >2s loader timing ladder */
  elapsedMs?: number;
  progress?: number;
  layout?: 'known' | 'unknown';
  label?: string;
}

/**
 * Loader timing ladder (from aiforce-ui DESIGN_GUIDE):
 * <300ms: nothing | 300ms-2000ms: Skeleton (known layout) or Spinner | >2000ms or measurable: Progress
 */
export function Loading({
  elapsedMs = 600,
  progress,
  layout = 'known',
  label = 'Loading workspace data',
}: LoadingProps) {
  if (elapsedMs < 300 && progress === undefined) {
    return null;
  }
  if (progress !== undefined || elapsedMs >= 2000) {
    return <Progress value={progress ?? 45} label={label} showValue />;
  }
  if (layout === 'known') {
    return (
      <div className="sf-loading-skeleton" role="status" aria-label={label}>
        <Skeleton width="42%" height="16px" />
        <Skeleton width="100%" height="12px" />
        <Skeleton width="84%" height="12px" />
      </div>
    );
  }
  return <Spinner label={label} />;
}
