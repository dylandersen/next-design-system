import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { StatusKind } from '../contracts';

export interface KbdProps {
  keys: string[];
  className?: string;
}

export function Kbd({ keys, className }: KbdProps) {
  return (
    <span className={['sf-kbd-group', className].filter(Boolean).join(' ')}>
      {keys.map((k, idx) => (
        <kbd key={`${k}-${idx}`} className="sf-keycap">
          {k}
        </kbd>
      ))}
    </span>
  );
}

export interface StatusDotProps {
  status: StatusKind;
  label?: string;
  pulse?: boolean;
  className?: string;
}

export function StatusDot({ status, label, pulse = false, className }: StatusDotProps) {
  return (
    <span
      className={['sf-status-dot', className].filter(Boolean).join(' ')}
      data-status={status}
      data-pulse={pulse ? 'true' : undefined}
      role={label ? 'status' : undefined}
      aria-label={label}
    >
      <span className="sf-status-dot__orb" aria-hidden="true" />
      {label ? <span className="sf-status-dot__label">{label}</span> : null}
    </span>
  );
}

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  label?: string;
}

export function NumberInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  label = 'Number value',
  disabled,
  className,
  ...rest
}: NumberInputProps) {
  const clamp = (next: number) => {
    let v = next;
    if (min !== undefined) v = Math.max(min, v);
    if (max !== undefined) v = Math.min(max, v);
    return v;
  };

  return (
    <div className={['sf-num-input', className].filter(Boolean).join(' ')} data-disabled={disabled ? 'true' : undefined}>
      <button
        type="button"
        className="sf-num-input__step"
        aria-label={`Decrease ${label}`}
        disabled={disabled || (min !== undefined && value <= min)}
        onClick={() => onChange(clamp(value - step))}
      >
        <Minus size={12} />
      </button>
      <input
        {...rest}
        type="number"
        className="sf-num-input__field"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (!Number.isNaN(parsed)) onChange(clamp(parsed));
        }}
      />
      {unit ? <span className="sf-num-input__unit">{unit}</span> : null}
      <button
        type="button"
        className="sf-num-input__step"
        aria-label={`Increase ${label}`}
        disabled={disabled || (max !== undefined && value >= max)}
        onClick={() => onChange(clamp(value + step))}
      >
        <Plus size={12} />
      </button>
    </div>
  );
}

export interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  disabled = false,
  className,
}: SliderProps) {
  const id = useId();
  return (
    <div className={['sf-slider', className].filter(Boolean).join(' ')}>
      <div className="sf-slider__head">
        <label htmlFor={id} className="sf-slider__label">
          {label}
        </label>
        <output htmlFor={id} className="sf-slider__value">
          {value}
          {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="sf-slider__range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export interface ChoiceOption {
  value: string;
  title: string;
  description?: string;
  meta?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ChoiceGroupProps {
  label: string;
  options: ChoiceOption[];
  value: string | string[];
  onChange: (next: string | string[]) => void;
  multiple?: boolean;
  columns?: 1 | 2 | 3;
  className?: string;
}

export function ChoiceGroup({
  label,
  options,
  value,
  onChange,
  multiple = false,
  columns = 2,
  className,
}: ChoiceGroupProps) {
  const selectedList = Array.isArray(value) ? value : [value];

  const toggle = (optValue: string) => {
    if (!multiple) {
      onChange(optValue);
      return;
    }
    const exists = selectedList.includes(optValue);
    onChange(exists ? selectedList.filter((v) => v !== optValue) : [...selectedList, optValue]);
  };

  return (
    <div
      className={['sf-choice-group', className].filter(Boolean).join(' ')}
      role={multiple ? 'group' : 'radiogroup'}
      aria-label={label}
      data-cols={columns}
    >
      {options.map((opt) => {
        const selected = selectedList.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={selected}
            disabled={opt.disabled}
            className="sf-choice-card"
            data-selected={selected ? 'true' : undefined}
            onClick={() => toggle(opt.value)}
          >
            <div className="sf-choice-card__head">
              <span className="sf-choice-card__title">
                {opt.icon}
                {opt.title}
              </span>
              {opt.meta ? <span className="sf-choice-card__meta">{opt.meta}</span> : null}
            </div>
            {opt.description ? (
              <span className="sf-choice-card__desc">{opt.description}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export interface RadioCardGroupProps {
  label: string;
  options: ChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  columns?: 1 | 2 | 3;
  className?: string;
}

export function RadioCardGroup({
  label,
  options,
  value,
  onChange,
  columns = 2,
  className,
}: RadioCardGroupProps) {
  return (
    <ChoiceGroup
      label={label}
      options={options}
      value={value}
      onChange={(next) => onChange(Array.isArray(next) ? next[0] ?? '' : next)}
      multiple={false}
      columns={columns}
      className={className}
    />
  );
}
