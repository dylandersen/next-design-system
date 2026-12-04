import type { ReactNode } from 'react';
import type { NavItemSpec } from '../contracts';

export interface SettingsLayoutProps {
  navTitle?: string;
  items: NavItemSpec[];
  activeId: string;
  onSelect: (id: string) => void;
  header?: ReactNode;
  children: ReactNode;
  className?: string;
}

interface NavGroup {
  section: string | null;
  items: NavItemSpec[];
}

function groupNavItems(items: NavItemSpec[]): NavGroup[] {
  const groups: NavGroup[] = [];
  const indexByKey = new Map<string, number>();

  for (const item of items) {
    const key = item.section ?? '__default__';
    const existingIndex = indexByKey.get(key);
    if (existingIndex === undefined) {
      indexByKey.set(key, groups.length);
      groups.push({ section: item.section ?? null, items: [item] });
    } else {
      groups[existingIndex].items.push(item);
    }
  }

  return groups;
}

export function SettingsLayout({
  navTitle = 'Settings',
  items,
  activeId,
  onSelect,
  header,
  children,
  className,
}: SettingsLayoutProps) {
  const groups = groupNavItems(items);

  return (
    <div className={['sfnxt-settings', className].filter(Boolean).join(' ')}>
      <nav className="sfnxt-settings__nav" aria-label={navTitle}>
        {navTitle ? <p className="sfnxt-settings__nav-title">{navTitle}</p> : null}
        {groups.map((group) => (
          <div
            key={group.section ?? '__default__'}
            className="sfnxt-settings__group"
            role="group"
            aria-label={group.section ?? navTitle}
          >
            {group.section ? (
              <span className="sfnxt-settings__group-label">{group.section}</span>
            ) : null}
            {group.items.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="sfnxt-settings__item"
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelect(item.id)}
                >
                  <span className="sfnxt-settings__item-lead">
                    {item.icon ? (
                      <span className="sfnxt-settings__item-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                    ) : null}
                    <span className="sfnxt-settings__item-label">{item.label}</span>
                  </span>
                  {item.badge !== undefined ? (
                    <span className="sfnxt-settings__badge">{item.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <section className="sfnxt-settings__main">
        {header ? <div className="sfnxt-settings__header">{header}</div> : null}
        <div className="sfnxt-settings__body">{children}</div>
      </section>
    </div>
  );
}
