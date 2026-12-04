import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { OperatorLockedBadge } from './Badge';
import { Field } from './Input';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  locked?: boolean;
  lockedReason?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
  locked,
  lockedReason,
  size = 'md',
  className,
}: SwitchProps) {
  const id = useId();
  const labelId = label ? `${id}-label` : undefined;
  const descId = description ? `${id}-desc` : undefined;
  const isBlocked = Boolean(disabled) || Boolean(locked);

  function handleToggle() {
    if (isBlocked) return;
    onChange(!checked);
  }

  return (
    <div
      className={['sf-switch-row', className].filter(Boolean).join(' ')}
      data-size={size}
      data-disabled={disabled ? 'true' : undefined}
      data-locked={locked ? 'true' : undefined}
    >
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descId}
        aria-disabled={isBlocked ? 'true' : undefined}
        disabled={Boolean(disabled)}
        title={locked ? lockedReason ?? 'Locked by Instance operator' : undefined}
        className="sf-switch"
        data-checked={checked ? 'true' : 'false'}
        data-size={size}
        data-locked={locked ? 'true' : undefined}
        onClick={handleToggle}
      >
        <span className="sf-switch-thumb" aria-hidden="true" />
      </button>

      {label || description || locked ? (
        <div className="sf-control-copy">
          <div className="sf-control-header">
            {label ? (
              <label
                id={labelId}
                htmlFor={id}
                className="sf-control-label"
                onClick={(event) => {
                  if (locked) {
                    event.preventDefault();
                  }
                }}
              >
                {label}
              </label>
            ) : null}
            {locked ? <OperatorLockedBadge reason={lockedReason} /> : null}
          </div>
          {description ? (
            <p id={descId} className="sf-control-desc">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  indeterminate?: boolean;
  className?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled,
  indeterminate,
  className,
}: CheckboxProps) {
  const id = useId();
  const descId = description ? `${id}-desc` : undefined;
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = Boolean(indeterminate);
    }
  }, [indeterminate]);

  return (
    <label
      htmlFor={id}
      className={['sf-checkbox-row', className].filter(Boolean).join(' ')}
      data-disabled={disabled ? 'true' : undefined}
    >
      <span
        className="sf-checkbox-box"
        data-checked={checked ? 'true' : 'false'}
        data-indeterminate={indeterminate ? 'true' : undefined}
      >
        <input
          ref={inputRef}
          id={id}
          type="checkbox"
          className="sf-checkbox-input"
          checked={checked}
          disabled={disabled}
          aria-checked={indeterminate ? 'mixed' : checked}
          aria-describedby={descId}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="sf-checkbox-visual" aria-hidden="true">
          {indeterminate ? (
            <span className="sf-checkbox-dash" />
          ) : checked ? (
            <Check size={12} strokeWidth={2.5} />
          ) : null}
        </span>
      </span>

      {label || description ? (
        <span className="sf-control-copy">
          {label ? <span className="sf-control-label">{label}</span> : null}
          {description ? (
            <span id={descId} className="sf-control-desc">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
}

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  variant?: 'list' | 'cards';
  columns?: 1 | 2 | 3;
  label?: string;
  name?: string;
  className?: string;
}

export function RadioGroup({
  options,
  value,
  onChange,
  variant = 'list',
  columns = 1,
  label,
  name,
  className,
}: RadioGroupProps) {
  const generatedName = useId();
  const groupName = name ?? `sf-radio-${generatedName}`;

  return (
    <fieldset
      className={['sf-radio-group', className].filter(Boolean).join(' ')}
      data-variant={variant}
    >
      {label ? <legend className="sf-field-label">{label}</legend> : null}
      <div
        className="sf-radio-items"
        role="radiogroup"
        aria-label={label}
        data-variant={variant}
        data-columns={columns}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <label
              key={option.value}
              className="sf-radio-item"
              data-variant={variant}
              data-selected={selected ? 'true' : 'false'}
              data-disabled={option.disabled ? 'true' : undefined}
            >
              <input
                type="radio"
                className="sf-radio-input"
                name={groupName}
                value={option.value}
                checked={selected}
                disabled={option.disabled}
                onChange={() => {
                  if (!option.disabled) {
                    onChange(option.value);
                  }
                }}
              />
              <span className="sf-radio-dot" aria-hidden="true" />
              <span className="sf-control-copy">
                <span className="sf-control-header">
                  <span className="sf-control-label">{option.label}</span>
                  {option.badge ? (
                    <span className="sf-radio-badge">{option.badge}</span>
                  ) : null}
                </span>
                {option.description ? (
                  <span className="sf-control-desc">{option.description}</span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}

export function SegmentedControl({
  options,
  value,
  onChange,
  size = 'md',
  label,
  className,
}: SegmentedControlProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (options.length === 0) return;
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % options.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + options.length) % options.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = options[nextIndex];
      onChange(target.value);
      buttonRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-size={size}
      className={['sf-segmented', className].filter(Boolean).join(' ')}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            data-selected={selected ? 'true' : 'false'}
            className="sf-segmented-btn"
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {option.icon ? (
              <span className="sf-segmented-icon" aria-hidden="true">
                {option.icon}
              </span>
            ) : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
  hint?: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function Select({
  options,
  value,
  onChange,
  label,
  hint,
  error,
  placeholder,
  disabled,
  className,
}: SelectProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const ungrouped: SelectOption[] = [];
  const grouped = new Map<string, SelectOption[]>();

  for (const option of options) {
    if (option.group) {
      const bucket = grouped.get(option.group) ?? [];
      bucket.push(option);
      grouped.set(option.group, bucket);
    } else {
      ungrouped.push(option);
    }
  }

  const control = (
    <div
      className={['sf-select-wrap', !label && !hint && !error ? className : undefined]
        .filter(Boolean)
        .join(' ')}
      data-invalid={error ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
    >
      <select
        id={id}
        value={value}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="sf-select"
        onChange={(event) => onChange(event.target.value)}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {ungrouped.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            title={option.hint}
          >
            {option.label}
          </option>
        ))}
        {Array.from(grouped.entries()).map(([groupLabel, groupOptions]) => (
          <optgroup key={groupLabel} label={groupLabel}>
            {groupOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                title={option.hint}
              >
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <span className="sf-select-chevron" aria-hidden="true">
        <ChevronDown size={14} />
      </span>
    </div>
  );

  if (label || hint || error) {
    return (
      <Field
        id={id}
        label={label}
        hint={hint}
        error={error}
        className={className}
      >
        {control}
      </Field>
    );
  }

  return control;
}
