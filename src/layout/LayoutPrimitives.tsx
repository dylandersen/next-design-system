import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import type { NavItemSpec } from '../contracts';

export type SpaceToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: 'vertical' | 'horizontal';
  gap?: SpaceToken;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between';
  wrap?: boolean;
  children: ReactNode;
}

export function Stack({
  direction = 'vertical',
  gap = 'md',
  align,
  justify,
  wrap = false,
  className,
  children,
  ...rest
}: StackProps) {
  return (
    <div
      className={['sf-stack', className].filter(Boolean).join(' ')}
      data-dir={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? 'true' : undefined}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4 | 'auto' | 'main-aside' | 'key';
  gap?: SpaceToken;
  children: ReactNode;
}

export function Grid({
  cols = 'auto',
  gap = 'md',
  className,
  children,
  ...rest
}: GridProps) {
  return (
    <div
      className={['sf-grid', className].filter(Boolean).join(' ')}
      data-cols={String(cols)}
      data-gap={gap}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface BoxProps extends HTMLAttributes<HTMLDivElement> {
  measure?: 'prose' | 'form' | 'narrow' | 'wide';
  surface?: 'none' | 'card' | 'soft' | 'well';
  pad?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function Box({
  measure,
  surface = 'none',
  pad,
  className,
  children,
  ...rest
}: BoxProps) {
  return (
    <div
      className={['sf-box', className].filter(Boolean).join(' ')}
      data-measure={measure}
      data-surface={surface === 'none' ? undefined : surface}
      data-pad={pad}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface PageProps extends HTMLAttributes<HTMLDivElement> {
  measure?: 'wide' | 'form' | 'prose';
  embedded?: boolean;
  children: ReactNode;
}

export function Page({
  measure = 'wide',
  embedded = false,
  className,
  children,
  ...rest
}: PageProps) {
  return (
    <div
      className={['sf-page', className].filter(Boolean).join(' ')}
      data-measure={measure}
      data-embedded={embedded ? 'true' : undefined}
      data-sfnxt-profile={embedded ? 'embedded' : undefined}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface SplitProps extends HTMLAttributes<HTMLDivElement> {
  leftWidth?: string;
  left: ReactNode;
  right: ReactNode;
}

export function Split({
  leftWidth = '320px',
  left,
  right,
  className,
  style,
  ...rest
}: SplitProps) {
  const mergedStyle = { '--sf-split-left': leftWidth, ...style } as CSSProperties;
  return (
    <div
      className={['sf-split', className].filter(Boolean).join(' ')}
      style={mergedStyle}
      {...rest}
    >
      <div>{left}</div>
      <div>{right}</div>
    </div>
  );
}

export interface PaneLayoutProps {
  nav: ReactNode;
  main: ReactNode;
  detail?: ReactNode;
  className?: string;
}

export function PaneLayout({ nav, main, detail, className }: PaneLayoutProps) {
  return (
    <div
      className={['sf-pane-layout', className].filter(Boolean).join(' ')}
      data-has-detail={detail ? 'true' : undefined}
    >
      <div className="sf-pane-layout__pane sf-pane-layout__pane--nav">{nav}</div>
      <div className="sf-pane-layout__pane">{main}</div>
      {detail ? (
        <div className="sf-pane-layout__pane sf-pane-layout__pane--detail">{detail}</div>
      ) : null}
    </div>
  );
}

export interface TopBarProps {
  title: ReactNode;
  navLabel?: string;
  leading?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function TopBar({
  title,
  navLabel = 'Top bar',
  leading,
  actions,
  className,
}: TopBarProps) {
  return (
    <header className={['sf-topbar', className].filter(Boolean).join(' ')} aria-label={navLabel}>
      <div className="sf-stack" data-dir="horizontal" data-align="center" data-gap="sm">
        {leading}
        <span className="sf-topbar__title">{title}</span>
      </div>
      {actions ? (
        <div className="sf-stack" data-dir="horizontal" data-align="center" data-gap="sm">
          {actions}
        </div>
      ) : null}
    </header>
  );
}

export interface SideNavProps {
  items: NavItemSpec[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel?: string;
}

export function SideNav({
  items,
  activeId,
  onSelect,
  ariaLabel = 'Section navigation',
}: SideNavProps) {
  const sections = Array.from(new Set(items.map((item) => item.section ?? '')));

  return (
    <nav className="sf-sidenav" aria-label={ariaLabel}>
      {sections.map((section) => {
        const group = items.filter((item) => (item.section ?? '') === section);
        return (
          <div key={section || 'default'} className="sf-sidenav">
            {section ? <div className="sf-sidenav__section">{section}</div> : null}
            {group.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="sf-sidenav__item"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelect(item.id)}
                >
                  <span className="sf-stack" data-dir="horizontal" data-align="center" data-gap="sm">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined ? (
                    <span className="sf-sidenav__badge">{item.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

export interface SidebarProps {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  ariaLabel?: string;
}

export function Sidebar({
  header,
  footer,
  children,
  ariaLabel = 'Workspace sidebar',
}: SidebarProps) {
  return (
    <aside className="sf-appshell__sidebar" aria-label={ariaLabel}>
      {header}
      <div style={{ flex: 1 }}>{children}</div>
      {footer}
    </aside>
  );
}

export interface AppShellProps {
  sidebar: ReactNode;
  topBar?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AppShell({ sidebar, topBar, children, className }: AppShellProps) {
  return (
    <div className={['sf-appshell', className].filter(Boolean).join(' ')}>
      {sidebar}
      <div className="sf-appshell__body">
        {topBar}
        <div className="sf-appshell__content">{children}</div>
      </div>
    </div>
  );
}

export interface DetailPanelProps {
  title: string;
  eyebrow?: string;
  onClose?: () => void;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function DetailPanel({
  title,
  eyebrow,
  onClose,
  actions,
  children,
  className,
}: DetailPanelProps) {
  return (
    <aside className={['sf-detail-panel', className].filter(Boolean).join(' ')} aria-label={title}>
      <div className="sf-detail-panel__head">
        <div>
          {eyebrow ? <div className="sf-detail-panel__eyebrow">{eyebrow}</div> : null}
          <h3 className="sf-detail-panel__title">{title}</h3>
        </div>
        <div className="sf-stack" data-dir="horizontal" data-align="center" data-gap="xs">
          {actions}
          {onClose ? (
            <button
              type="button"
              className="sf-btn sf-btn--ghost sf-btn--icon"
              aria-label={`Close ${title}`}
              onClick={onClose}
            >
              <X size={14} />
            </button>
          ) : null}
        </div>
      </div>
      <div>{children}</div>
    </aside>
  );
}

export interface AutoHeightFrameProps {
  title: string;
  onHeightChange?: (height: number) => void;
  children: ReactNode;
  className?: string;
}

/**
 * Embedded profile frame (ported from aiforce-ui AutoHeightFrame).
 * Measures content height and notifies a host shell (or MCP App host) without
 * forcing scrollbars or mutating global theme attributes.
 */
export function AutoHeightFrame({
  title,
  onHeightChange,
  children,
  className,
}: AutoHeightFrameProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !onHeightChange) return;
    const report = () => onHeightChange(Math.ceil(el.getBoundingClientRect().height));
    report();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeightChange]);

  return (
    <div
      ref={ref}
      className={['sf-auto-frame', className].filter(Boolean).join(' ')}
      data-sfnxt-profile="embedded"
      role="region"
      aria-label={title}
    >
      {children}
    </div>
  );
}

export interface PreviewFrameProps {
  title?: string;
  defaultWidth?: 'full' | '760' | '390';
  children: ReactNode;
}

export function PreviewFrame({
  title = 'Responsive preview',
  defaultWidth = 'full',
  children,
}: PreviewFrameProps) {
  const [width, setWidth] = useState<'full' | '760' | '390'>(defaultWidth);
  const maxWidthMap = { full: '100%', '760': '760px', '390': '390px' };

  return (
    <div className="sf-preview-frame">
      <div className="sf-preview-frame__bar">
        <span>{title}</span>
        <div className="sf-stack" data-dir="horizontal" data-gap="xs" role="group" aria-label="Preview width">
          {(['390', '760', 'full'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              className="sf-btn sf-btn--ghost sf-btn--xs"
              aria-pressed={width === preset}
              onClick={() => setWidth(preset)}
            >
              {preset === 'full' ? 'Full' : `${preset}px`}
            </button>
          ))}
        </div>
      </div>
      <div className="sf-preview-frame__stage" style={{ maxWidth: maxWidthMap[width] }}>
        {children}
      </div>
    </div>
  );
}
