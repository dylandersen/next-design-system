import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertCircle, Search, X } from 'lucide-react';
import { Button } from './Button';
import { Dialog, ThemedOverlayPortal } from './Overlay';
import { Kbd } from './Extras';

export function formatModKey(): string {
  if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)) {
    return 'Cmd';
  }
  return 'Ctrl';
}

/* ---------- Popover ---------- */
export interface PopoverProps {
  trigger: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: 'start' | 'end';
  ariaLabel?: string;
  children: ReactNode;
}

export function Popover({
  trigger,
  open: controlledOpen,
  onOpenChange,
  align = 'start',
  ariaLabel = 'Popover',
  children,
}: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="sf-popover-wrap">
      <span className="sf-popover-trigger" onClick={() => setOpen(!open)}>
        {trigger}
      </span>
      {open ? (
        <div
          className="sf-popover"
          data-align={align}
          role="dialog"
          aria-label={ariaLabel}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

/* ---------- PopoverConfirm (quick confirm without full modal) ---------- */
export interface PopoverConfirmProps {
  triggerLabel: string;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

export function PopoverConfirm({
  triggerLabel,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  danger = true,
  onConfirm,
}: PopoverConfirmProps) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      ariaLabel={title}
      trigger={
        <Button variant={danger ? 'outline' : 'secondary'} size="sm">
          {triggerLabel}
        </Button>
      }
    >
      <div className="sf-popover-confirm">
        <div className="sf-popover-confirm__title">{title}</div>
        {description ? <p className="sf-popover-confirm__desc">{description}</p> : null}
        <div className="sf-popover-confirm__actions">
          <Button variant="ghost" size="xs" onClick={() => setOpen(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            size="xs"
            agentConfirm={title}
            onClick={() => {
              onConfirm();
              setOpen(false);
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Popover>
  );
}

/* ---------- ConfirmDialog (3-tier destructive ladder + Escape lock while pending) ---------- */
export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** High-stakes tier: require exact phrase match before enabling confirm */
  requirePhrase?: string;
  danger?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  requirePhrase,
  danger = true,
  onConfirm,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setTyped('');
      setPending(false);
      setError(null);
    }
  }, [open]);

  const phraseOk = !requirePhrase || typed.trim() === requirePhrase;

  const handleConfirm = async () => {
    if (!phraseOk || pending) return;
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed. Check details and try again.');
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) onClose();
      }}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="ghost" size="sm" disabled={pending} onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            size="sm"
            loading={pending}
            disabled={!phraseOk}
            agentConfirm={title}
            onClick={() => void handleConfirm()}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {requirePhrase ? (
        <div className="sf-confirm-phrase">
          <label className="sf-field-label" htmlFor="sf-confirm-phrase-input">
            Type <code>{requirePhrase}</code> to confirm
          </label>
          <input
            id="sf-confirm-phrase-input"
            type="text"
            className="sf-input"
            value={typed}
            disabled={pending}
            placeholder={requirePhrase}
            onChange={(e) => setTyped(e.target.value)}
          />
        </div>
      ) : null}
      {error ? (
        <div className="sf-confirm-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}
    </Dialog>
  );
}

/* ---------- HoverCard & RichTooltip ---------- */
export interface HoverCardProps {
  trigger: ReactNode;
  title: string;
  subtitle?: string;
  meta?: string;
  children?: ReactNode;
}

export function HoverCard({ trigger, title, subtitle, meta, children }: HoverCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="sf-hovercard-wrap"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {trigger}
      {open ? (
        <div className="sf-hovercard" role="tooltip">
          <div className="sf-hovercard__title">{title}</div>
          {subtitle ? <div className="sf-hovercard__sub">{subtitle}</div> : null}
          {children ? <div className="sf-hovercard__body">{children}</div> : null}
          {meta ? <div className="sf-hovercard__meta">{meta}</div> : null}
        </div>
      ) : null}
    </span>
  );
}

export interface RichTooltipProps {
  trigger: ReactNode;
  title: string;
  description: string;
  shortcut?: string[];
}

export function RichTooltip({ trigger, title, description, shortcut }: RichTooltipProps) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="sf-hovercard-wrap"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {trigger}
      {open ? (
        <div className="sf-richtip" role="tooltip">
          <div className="sf-richtip__head">
            <strong>{title}</strong>
            {shortcut ? <Kbd keys={shortcut} /> : null}
          </div>
          <div className="sf-richtip__desc">{description}</div>
        </div>
      ) : null}
    </span>
  );
}

/* ---------- Drawer (with eyebrow + flush mode) ---------- */
export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  flush?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  eyebrow,
  flush = false,
  footer,
  children,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <ThemedOverlayPortal>
    <div className="sf-overlay-scrim sf-overlay-scrim--drawer" onClick={onClose}>
      <div
        className="sf-sheet sf-drawer"
        data-side="right"
        data-flush={flush ? 'true' : undefined}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sf-dialog-head">
          <div>
            {eyebrow ? <div className="sf-drawer__eyebrow">{eyebrow}</div> : null}
            <h2 className="sf-dialog-title">{title}</h2>
          </div>
          <button type="button" className="sf-btn sf-btn--ghost sf-btn--icon" aria-label="Close drawer" onClick={onClose}>
            <X size={15} />
          </button>
        </div>
        <div className={flush ? 'sf-drawer__body--flush' : 'sf-dialog-body'}>{children}</div>
        {footer ? <div className="sf-dialog-foot">{footer}</div> : null}
      </div>
    </div>
    </ThemedOverlayPortal>
  );
}

/* ---------- CommandPalette (Cmd+K with match highlight, loading, error+Retry) ---------- */
export interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string[];
  keywords?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: CommandItem[];
  placeholder?: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
}

function highlightMatch(text: string, query: string): ReactNode {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="sf-search-mark">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export function CommandPalette({
  open,
  onClose,
  items,
  placeholder = 'Type a command or search',
  loading = false,
  error,
  onRetry,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.keywords && item.keywords.toLowerCase().includes(q)),
    );
  }, [items, query]);

  const groups = useMemo(
    () => Array.from(new Set(filtered.map((item) => item.group))),
    [filtered],
  );

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  if (!open) return null;

  return (
    <ThemedOverlayPortal>
    <div className="sf-overlay-scrim sf-overlay-scrim--dialog" onClick={onClose}>
      <div
        className="sf-cmdk"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            onClose();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((i) => Math.max(0, i - 1));
          } else if (e.key === 'Enter' && filtered[activeIndex]) {
            e.preventDefault();
            filtered[activeIndex].onSelect();
            onClose();
          }
        }}
      >
        <div className="sf-cmdk__search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            autoFocus
            className="sf-cmdk__input"
            placeholder={placeholder}
            aria-label={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
          />
          <Kbd keys={['Esc']} />
        </div>

        <div className="sf-cmdk__results" role="listbox" aria-label="Command results">
          {loading ? (
            <div className="sf-cmdk__state" role="status">
              Searching commands...
            </div>
          ) : error ? (
            <div className="sf-cmdk__state" role="alert">
              <span>{error}</span>
              {onRetry ? (
                <Button variant="ghost" size="xs" onClick={onRetry}>
                  Retry
                </Button>
              ) : null}
            </div>
          ) : filtered.length === 0 ? (
            <div className="sf-cmdk__state" role="status">
              No results for &quot;{query}&quot;
            </div>
          ) : (
            groups.map((group) => (
              <div key={group} className="sf-cmdk__group">
                <div className="sf-cmdk__group-label">{group}</div>
                {filtered
                  .filter((item) => item.group === group)
                  .map((item) => {
                    const flatIdx = filtered.indexOf(item);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={flatIdx === activeIndex}
                        className="sf-cmdk__item"
                        data-active={flatIdx === activeIndex ? 'true' : undefined}
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => {
                          item.onSelect();
                          onClose();
                        }}
                      >
                        <span>{highlightMatch(item.label, query.trim())}</span>
                        {item.shortcut ? <Kbd keys={item.shortcut} /> : null}
                      </button>
                    );
                  })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
    </ThemedOverlayPortal>
  );
}

/* ---------- ShortcutsSheet (? grouped keyboard reference) ---------- */
export interface ShortcutGroup {
  title: string;
  items: Array<{ label: string; keys: string[] }>;
}

export interface ShortcutsSheetProps {
  open: boolean;
  onClose: () => void;
  groups: ShortcutGroup[];
}

export function ShortcutsSheet({ open, onClose, groups }: ShortcutsSheetProps) {
  const mod = formatModKey();
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title="Keyboard shortcuts"
      description={`Press ? anywhere to open this reference. Modifier key on this device: ${mod}.`}
    >
      <div className="sf-shortcuts">
        {groups.map((group) => (
          <div key={group.title} className="sf-shortcuts__group">
            <h4 className="sf-shortcuts__title">{group.title}</h4>
            <div className="sf-shortcuts__list">
              {group.items.map((item) => (
                <div key={item.label} className="sf-shortcuts__row">
                  <span>{item.label}</span>
                  <Kbd keys={item.keys.map((k) => (k === 'Mod' ? mod : k))} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Dialog>
  );
}
