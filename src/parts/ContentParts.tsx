import { useState, type ReactNode } from 'react';
import { AlertCircle, ChevronRight, Info, Lightbulb, Terminal } from 'lucide-react';
import { CopyButton } from '../primitives/Button';

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language = 'text',
  filename,
  showLineNumbers = false,
  className,
}: CodeBlockProps) {
  const lines = code.split('\n');
  return (
    <div className={['sf-codeblock', className].filter(Boolean).join(' ')}>
      <div className="sf-codeblock__head">
        <span className="sf-codeblock__meta">{filename ?? language}</span>
        <CopyButton value={code} label="Copy" />
      </div>
      <pre className="sf-codeblock__pre">
        <code>
          {showLineNumbers
            ? lines.map((line, idx) => (
                <span key={idx} className="sf-codeblock__line">
                  <span className="sf-codeblock__ln" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <span>{line}</span>
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
}

export interface CommandLineProps {
  command: string;
  prompt?: string;
  className?: string;
}

export function CommandLine({ command, prompt = '$', className }: CommandLineProps) {
  return (
    <div className={['sf-cmdline', className].filter(Boolean).join(' ')}>
      <Terminal size={13} aria-hidden="true" className="sf-cmdline__icon" />
      <code className="sf-cmdline__code">
        <span className="sf-cmdline__prompt" aria-hidden="true">
          {prompt}
        </span>{' '}
        {command}
      </code>
      <CopyButton value={command} label="Copy" />
    </div>
  );
}

export interface CalloutProps {
  tone?: 'info' | 'tip' | 'warning' | 'danger';
  title: string;
  children: ReactNode;
  className?: string;
}

export function Callout({ tone = 'info', title, children, className }: CalloutProps) {
  const Icon = tone === 'tip' ? Lightbulb : tone === 'warning' || tone === 'danger' ? AlertCircle : Info;
  return (
    <aside className={['sf-callout', className].filter(Boolean).join(' ')} data-tone={tone}>
      <div className="sf-callout__head">
        <Icon size={14} aria-hidden="true" />
        <strong>{title}</strong>
      </div>
      <div className="sf-callout__body">{children}</div>
    </aside>
  );
}

export interface JsonViewProps {
  data: unknown;
  title?: string;
  defaultExpanded?: boolean;
  className?: string;
}

function JsonNode({ name, value, depth }: { name?: string; value: unknown; depth: number }) {
  const [open, setOpen] = useState(depth < 2);
  if (value === null || typeof value !== 'object') {
    return (
      <div className="sf-json__leaf" style={{ paddingLeft: depth * 14 }}>
        {name !== undefined ? <span className="sf-json__key">{name}: </span> : null}
        <span className="sf-json__val" data-type={value === null ? 'null' : typeof value}>
          {JSON.stringify(value)}
        </span>
      </div>
    );
  }

  const isArr = Array.isArray(value);
  const entries = isArr
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);

  return (
    <div className="sf-json__branch">
      <button
        type="button"
        className="sf-json__toggle"
        style={{ paddingLeft: depth * 14 }}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <ChevronRight size={12} data-open={open ? 'true' : undefined} />
        {name !== undefined ? <span className="sf-json__key">{name}: </span> : null}
        <span className="sf-json__summary">
          {isArr ? `[${entries.length}]` : `{${entries.length}}`}
        </span>
      </button>
      {open ? (
        <div>
          {entries.map(([k, v]) => (
            <JsonNode key={k} name={k} value={v} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function JsonView({ data, title = 'JSON payload', className }: JsonViewProps) {
  const raw = JSON.stringify(data, null, 2);
  return (
    <div className={['sf-json', className].filter(Boolean).join(' ')}>
      <div className="sf-codeblock__head">
        <span className="sf-codeblock__meta">{title}</span>
        <CopyButton value={raw} label="Copy JSON" />
      </div>
      <div className="sf-json__tree">
        <JsonNode value={data} depth={0} />
      </div>
    </div>
  );
}

export interface ActivityFeedItem {
  id: string;
  actor: string;
  action: string;
  target?: string;
  timestamp: string;
  detail?: string;
}

export interface ActivityFeedProps {
  items: ActivityFeedItem[];
  className?: string;
}

export function ActivityFeed({ items, className }: ActivityFeedProps) {
  return (
    <ol className={['sf-activity-feed', className].filter(Boolean).join(' ')}>
      {items.map((item) => (
        <li key={item.id} className="sf-activity-feed__item">
          <span className="sf-activity-feed__dot" aria-hidden="true" />
          <div className="sf-activity-feed__content">
            <div className="sf-activity-feed__line">
              <strong>{item.actor}</strong> {item.action}{' '}
              {item.target ? <span className="sf-activity-feed__target">{item.target}</span> : null}
              <span className="sf-activity-feed__time">{item.timestamp}</span>
            </div>
            {item.detail ? <div className="sf-activity-feed__detail">{item.detail}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface PriorityGlyphProps {
  priority: 'urgent' | 'high' | 'medium' | 'low' | 'none';
  showLabel?: boolean;
}

export function PriorityGlyph({ priority, showLabel = true }: PriorityGlyphProps) {
  const bars = priority === 'urgent' ? 4 : priority === 'high' ? 3 : priority === 'medium' ? 2 : priority === 'low' ? 1 : 0;
  return (
    <span className="sf-priority" data-priority={priority}>
      <span className="sf-priority__bars" aria-hidden="true">
        {[1, 2, 3, 4].map((level) => (
          <span key={level} className="sf-priority__bar" data-lit={level <= bars ? 'true' : undefined} />
        ))}
      </span>
      {showLabel ? <span className="sf-priority__label">{priority}</span> : null}
    </span>
  );
}

export interface KindLabelProps {
  kind: string;
  id?: string;
}

export function KindLabel({ kind, id }: KindLabelProps) {
  return (
    <span className="sf-kind-label">
      <span>{kind}</span>
      {id ? <code className="sf-kind-label__id">{id}</code> : null}
    </span>
  );
}
