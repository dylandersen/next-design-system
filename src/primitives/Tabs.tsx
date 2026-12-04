import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Count } from './Badge';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  variant?: 'line' | 'pill';
  className?: string;
}

export function Tabs({
  tabs,
  value,
  onChange,
  variant = 'line',
  className,
}: TabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function findNextEnabledIndex(startIndex: number, step: 1 | -1): number | null {
    const total = tabs.length;
    if (total === 0) return null;
    for (let offset = 1; offset <= total; offset++) {
      const candidate = (startIndex + offset * step + total) % total;
      if (!tabs[candidate].disabled) {
        return candidate;
      }
    }
    return null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let targetIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      targetIndex = findNextEnabledIndex(index, 1);
    } else if (event.key === 'ArrowLeft') {
      targetIndex = findNextEnabledIndex(index, -1);
    } else if (event.key === 'Home') {
      targetIndex = tabs.findIndex((tab) => !tab.disabled);
      if (targetIndex < 0) targetIndex = null;
    } else if (event.key === 'End') {
      for (let i = tabs.length - 1; i >= 0; i--) {
        if (!tabs[i].disabled) {
          targetIndex = i;
          break;
        }
      }
    }

    if (targetIndex !== null) {
      event.preventDefault();
      const nextTab = tabs[targetIndex];
      onChange(nextTab.id);
      tabRefs.current[targetIndex]?.focus();
    }
  }

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      data-variant={variant}
      className={['sf-tabs', className].filter(Boolean).join(' ')}
    >
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={tab.disabled}
            data-selected={selected ? 'true' : 'false'}
            className="sf-tab"
            onClick={() => {
              if (!tab.disabled) {
                onChange(tab.id);
              }
            }}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.icon ? (
              <span className="sf-tab-icon" aria-hidden="true">
                {tab.icon}
              </span>
            ) : null}
            <span className="sf-tab-label">{tab.label}</span>
            {tab.count !== undefined ? (
              <Count
                value={tab.count}
                tone={selected ? 'info' : 'neutral'}
                className="sf-tab-count"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
