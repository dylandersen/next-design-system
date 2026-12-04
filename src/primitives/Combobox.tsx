import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AlertCircle, Check, ChevronDown, Loader2, RefreshCw, X } from 'lucide-react';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  label: string;
  options: ComboboxOption[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  multiple?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  name?: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyText?: string;
  disabled?: boolean;
  onBlur?: () => void;
  className?: string;
}

export function Combobox({
  label,
  options,
  value,
  onChange,
  multiple = false,
  placeholder = 'Select an option',
  searchPlaceholder = 'Filter options',
  name,
  loading = false,
  error,
  onRetry,
  emptyText = 'No matching options',
  disabled = false,
  onBlur,
  className,
}: ComboboxProps) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedValues = useMemo(
    () => (Array.isArray(value) ? value : value ? [value] : []),
    [value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description && opt.description.toLowerCase().includes(q)),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
        setQuery('');
        onBlur?.();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open, onBlur]);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const selectOption = (opt: ComboboxOption) => {
    if (opt.disabled) return;
    if (!multiple) {
      onChange(opt.value);
      setOpen(false);
      setQuery('');
      return;
    }
    const exists = selectedValues.includes(opt.value);
    const next = exists
      ? selectedValues.filter((v) => v !== opt.value)
      : [...selectedValues, opt.value];
    onChange(next);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === 'Escape' || event.key === 'Tab') {
      setOpen(false);
      setQuery('');
      onBlur?.();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((idx) => Math.min(filtered.length - 1, idx + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((idx) => Math.max(0, idx - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = filtered[activeIndex];
      if (target) selectOption(target);
    }
  };

  const selectedLabels = options.filter((o) => selectedValues.includes(o.value));

  return (
    <div
      ref={rootRef}
      className={['sf-combobox', className].filter(Boolean).join(' ')}
      onKeyDown={handleKeyDown}
    >
      {name ? (
        <input type="hidden" name={name} value={selectedValues.join(',')} />
      ) : null}

      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={error ? 'true' : undefined}
        disabled={disabled}
        className="sf-combobox__trigger"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="sf-combobox__value">
          {selectedLabels.length === 0 ? (
            <span className="sf-combobox__placeholder">{placeholder}</span>
          ) : multiple ? (
            <span className="sf-combobox__chips">
              {selectedLabels.map((item) => (
                <span key={item.value} className="sf-combobox__chip">
                  {item.label}
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label={`Remove ${item.label}`}
                    className="sf-combobox__chip-x"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectOption(item);
                    }}
                  >
                    <X size={11} />
                  </span>
                </span>
              ))}
            </span>
          ) : (
            <span>{selectedLabels[0].label}</span>
          )}
        </span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>

      {open ? (
        <div className="sf-combobox__popup">
          <div className="sf-combobox__search">
            <input
              ref={inputRef}
              type="search"
              className="sf-combobox__input"
              placeholder={searchPlaceholder}
              aria-label={`Search ${label}`}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
            />
          </div>

          {loading ? (
            <div className="sf-combobox__state" role="status">
              <Loader2 size={14} className="sf-spin" aria-hidden="true" />
              <span>Loading options...</span>
            </div>
          ) : error ? (
            <div className="sf-combobox__state sf-combobox__state--error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{error}</span>
              {onRetry ? (
                <button type="button" className="sf-btn sf-btn--ghost sf-btn--xs" onClick={onRetry}>
                  <RefreshCw size={12} />
                  Retry
                </button>
              ) : null}
            </div>
          ) : filtered.length === 0 ? (
            <div className="sf-combobox__state" role="status">
              {emptyText}
            </div>
          ) : (
            <ul id={listboxId} role="listbox" aria-multiselectable={multiple || undefined} className="sf-combobox__list">
              {filtered.map((opt, idx) => {
                const selected = selectedValues.includes(opt.value);
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={opt.disabled || undefined}
                    className="sf-combobox__option"
                    data-active={idx === activeIndex ? 'true' : undefined}
                    data-selected={selected ? 'true' : undefined}
                    data-disabled={opt.disabled ? 'true' : undefined}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectOption(opt)}
                  >
                    <div className="sf-combobox__opt-main">
                      <span className="sf-combobox__opt-label">{opt.label}</span>
                      {opt.description ? (
                        <span className="sf-combobox__opt-desc">{opt.description}</span>
                      ) : null}
                    </div>
                    {selected ? <Check size={14} aria-hidden="true" /> : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
