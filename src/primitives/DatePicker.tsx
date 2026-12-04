import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(value?: string): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

export interface DatePickerProps {
  label: string;
  value?: string;
  onChange: (isoDate: string) => void;
  name?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  onBlur?: () => void;
  className?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function DatePicker({
  label,
  value = '',
  onChange,
  name,
  placeholder = 'Choose a date',
  error,
  disabled = false,
  onBlur,
  className,
}: DatePickerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selectedDate = parseIsoDate(value);
  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState<Date>(
    () => selectedDate ?? new Date(today.getFullYear(), today.getMonth(), 1),
  );

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
        onBlur?.();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open, onBlur]);

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d));
    return cells;
  }, [viewMonth]);

  const pickDate = (date: Date | null) => {
    onChange(date ? formatIsoDate(date) : '');
    setOpen(false);
  };

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div ref={rootRef} className={['sf-datepicker', className].filter(Boolean).join(' ')}>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <button
        type="button"
        className="sf-datepicker__trigger"
        aria-label={label}
        aria-expanded={open}
        aria-invalid={error ? 'true' : undefined}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <CalendarIcon size={14} aria-hidden="true" />
        <span>{value || placeholder}</span>
      </button>
      {error ? (
        <div className="sf-field-error" role="alert">
          {error}
        </div>
      ) : null}

      {open ? (
        <div
          className="sf-datepicker__popup"
          role="dialog"
          aria-label={`${label} calendar`}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              onBlur?.();
            }
          }}
        >
          <div className="sf-datepicker__quick">
            <button type="button" className="sf-datepicker__quick-btn" onClick={() => pickDate(today)}>
              Today
            </button>
            <button
              type="button"
              className="sf-datepicker__quick-btn"
              onClick={() => pickDate(addDays(today, 1))}
            >
              Tomorrow
            </button>
            <button
              type="button"
              className="sf-datepicker__quick-btn"
              onClick={() => pickDate(addDays(today, 7))}
            >
              Next week
            </button>
            {value ? (
              <button type="button" className="sf-datepicker__quick-btn" onClick={() => pickDate(null)}>
                Clear
              </button>
            ) : null}
          </div>

          <div className="sf-datepicker__nav">
            <button
              type="button"
              className="sf-btn sf-btn--ghost sf-btn--xs"
              aria-label="Previous month"
              onClick={() =>
                setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))
              }
            >
              <ChevronLeft size={14} />
            </button>
            <span className="sf-datepicker__month">{monthLabel}</span>
            <button
              type="button"
              className="sf-btn sf-btn--ghost sf-btn--xs"
              aria-label="Next month"
              onClick={() =>
                setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))
              }
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="sf-datepicker__grid" role="grid" aria-label={monthLabel}>
            {WEEKDAYS.map((day) => (
              <span key={day} className="sf-datepicker__wd" aria-hidden="true">
                {day}
              </span>
            ))}
            {calendarCells.map((cell, idx) => {
              if (!cell) return <span key={`empty-${idx}`} />;
              const iso = formatIsoDate(cell);
              const isSelected = iso === value;
              const isToday = iso === formatIsoDate(today);
              return (
                <button
                  key={iso}
                  type="button"
                  className="sf-datepicker__day"
                  aria-pressed={isSelected}
                  data-selected={isSelected ? 'true' : undefined}
                  data-today={isToday ? 'true' : undefined}
                  onClick={() => pickDate(cell)}
                >
                  {cell.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export interface DueDateProps {
  date: string;
  status?: 'normal' | 'soon' | 'overdue' | 'done';
  className?: string;
}

export function DueDate({ date, status = 'normal', className }: DueDateProps) {
  return (
    <span
      className={['sf-due-date', className].filter(Boolean).join(' ')}
      data-status={status}
    >
      <CalendarIcon size={12} aria-hidden="true" />
      <span>{date}</span>
    </span>
  );
}
