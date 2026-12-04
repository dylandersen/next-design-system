import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import type { AgentColor, StatusKind } from '../contracts';
import { StatusWord } from './StatusParts';

export interface ListRowProps {
  title: ReactNode;
  meta?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  selected?: boolean;
  accentColor?: AgentColor;
  className?: string;
}

export function ListRow({
  title,
  meta,
  leading,
  trailing,
  onClick,
  selected = false,
  accentColor,
  className,
}: ListRowProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={['sfnxt-list-row', className].filter(Boolean).join(' ')}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
      data-interactive={onClick ? 'true' : 'false'}
      data-selected={selected ? 'true' : 'false'}
      data-accent={accentColor ? 'true' : 'false'}
      data-agent-color={accentColor}
      aria-pressed={onClick && selected ? true : undefined}
    >
      {leading ? <div className="sfnxt-list-row__leading">{leading}</div> : null}
      <div className="sfnxt-list-row__body">
        <div className="sfnxt-list-row__title">{title}</div>
        {meta ? <div className="sfnxt-list-row__meta">{meta}</div> : null}
      </div>
      {trailing ? <div className="sfnxt-list-row__trailing">{trailing}</div> : null}
    </div>
  );
}

export interface GroupHeaderProps {
  label: string;
  count?: number;
  expanded?: boolean;
  onToggle?: () => void;
  actions?: ReactNode;
  className?: string;
}

export function GroupHeader({
  label,
  count,
  expanded = true,
  onToggle,
  actions,
  className,
}: GroupHeaderProps) {
  const content = (
    <>
      {onToggle ? (
        expanded ? (
          <ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
        ) : (
          <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
        )
      ) : null}
      <span className="sfnxt-group-header__label">{label}</span>
      {count !== undefined ? (
        <span className="sfnxt-group-header__count">{count}</span>
      ) : null}
    </>
  );

  return (
    <div className={['sfnxt-group-header', className].filter(Boolean).join(' ')}>
      {onToggle ? (
        <button
          type="button"
          className="sfnxt-group-header__trigger"
          aria-expanded={expanded}
          onClick={onToggle}
        >
          {content}
        </button>
      ) : (
        <div className="sfnxt-group-header__static">{content}</div>
      )}
      {actions ? <div className="sfnxt-group-header__actions">{actions}</div> : null}
    </div>
  );
}

export interface KeyValueItem {
  label: string;
  value: ReactNode;
  mono?: boolean;
}

export interface KeyValueListProps {
  items: KeyValueItem[];
  density?: 'default' | 'compact';
  columns?: 1 | 2;
  className?: string;
}

export function KeyValueList({
  items,
  density = 'default',
  columns = 1,
  className,
}: KeyValueListProps) {
  return (
    <dl
      className={['sfnxt-kv-list', className].filter(Boolean).join(' ')}
      data-density={density}
      data-columns={columns}
    >
      {items.map((item) => (
        <div key={item.label} className="sfnxt-kv-list__item">
          <dt className="sfnxt-kv-list__term">{item.label}</dt>
          <dd
            className="sfnxt-kv-list__val"
            data-mono={item.mono ? 'true' : 'false'}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface ToolRowProps {
  label: string;
  status: StatusKind;
  duration?: string;
  summary?: string;
  details?: KeyValueItem[];
  defaultOpen?: boolean;
  className?: string;
}

export function ToolRow({
  label,
  status,
  duration,
  summary,
  details,
  defaultOpen = false,
  className,
}: ToolRowProps) {
  const [open, setOpen] = useState(defaultOpen);
  const hasDetails = Boolean((details && details.length > 0) || summary);

  return (
    <div
      className={['sfnxt-tool-row', className].filter(Boolean).join(' ')}
      data-open={open ? 'true' : 'false'}
    >
      <button
        type="button"
        className="sfnxt-tool-row__header"
        aria-expanded={hasDetails ? open : undefined}
        onClick={() => {
          if (hasDetails) setOpen((prev) => !prev);
        }}
      >
        <span className="sfnxt-tool-row__left">
          <span className="sfnxt-tool-row__chevron" aria-hidden="true">
            {open ? (
              <ChevronDown size={14} strokeWidth={2} />
            ) : (
              <ChevronRight size={14} strokeWidth={2} />
            )}
          </span>
          <span className="sfnxt-tool-row__label">{label}</span>
          {summary ? (
            <span className="sfnxt-tool-row__summary">{summary}</span>
          ) : null}
        </span>
        <span className="sfnxt-tool-row__right">
          {duration ? (
            <span className="sfnxt-tool-row__duration">{duration}</span>
          ) : null}
          <StatusWord status={status} size="sm" />
        </span>
      </button>

      {open && hasDetails ? (
        <div className="sfnxt-tool-row__panel">
          {details && details.length > 0 ? (
            <KeyValueList items={details} density="compact" />
          ) : (
            <div className="sfnxt-list-row__meta">{summary}</div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export interface SearchFieldProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
  onClear?: () => void;
  className?: string;
}

export function SearchField({
  value,
  onChange,
  placeholder = 'Search',
  label = 'Search',
  onClear,
  className,
}: SearchFieldProps) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChange('');
    }
  };

  return (
    <div className={['sfnxt-search', className].filter(Boolean).join(' ')}>
      <span className="sfnxt-search__icon" aria-hidden="true">
        <Search size={15} strokeWidth={2} />
      </span>
      <input
        type="search"
        className="sfnxt-search__input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
      {value.length > 0 ? (
        <button
          type="button"
          className="sfnxt-search__clear"
          aria-label="Clear search"
          onClick={handleClear}
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export interface EmptyStateProps {
  heading: string;
  body?: string;
  icon?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  heading,
  body,
  icon,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={['sfnxt-empty', className].filter(Boolean).join(' ')}
      data-compact={compact ? 'true' : 'false'}
    >
      {icon ? (
        <div className="sfnxt-empty__icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <h3 className="sfnxt-empty__heading">{heading}</h3>
      {body ? <p className="sfnxt-empty__body">{body}</p> : null}
      {action ? <div className="sfnxt-empty__action">{action}</div> : null}
    </div>
  );
}

export interface SkeletonRowsProps {
  count?: number;
  shape?: 'row' | 'card' | 'turn';
  label?: string;
  className?: string;
}

export function SkeletonRows({
  count = 3,
  shape = 'row',
  label = 'Loading',
  className,
}: SkeletonRowsProps) {
  const rows = Array.from({ length: count }, (_, idx) => idx);

  return (
    <div
      className={['sfnxt-skeleton-list', className].filter(Boolean).join(' ')}
      role="status"
      aria-label={label}
      aria-busy="true"
    >
      {rows.map((idx) => (
        <div key={idx} className="sfnxt-skeleton" data-shape={shape}>
          {shape !== 'card' ? (
            <div className="sfnxt-skeleton__block sfnxt-skeleton__avatar" />
          ) : null}
          <div className="sfnxt-skeleton__lines">
            <div className="sfnxt-skeleton__block sfnxt-skeleton__line" />
            <div className="sfnxt-skeleton__block sfnxt-skeleton__line sfnxt-skeleton__line--short" />
            {shape === 'card' || shape === 'turn' ? (
              <div className="sfnxt-skeleton__block sfnxt-skeleton__line" />
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
