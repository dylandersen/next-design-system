import { ChevronRight } from 'lucide-react';
import { Button } from './Button';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({
  items,
  className,
}: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={['sf-breadcrumb', className].filter(Boolean).join(' ')}
    >
      <ol className="sf-breadcrumb-list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="sf-breadcrumb-item">
              {index > 0 ? (
                <ChevronRight
                  size={13}
                  className="sf-breadcrumb-sep"
                  aria-hidden="true"
                />
              ) : null}
              {isLast ? (
                <span className="sf-breadcrumb-current" aria-current="page">
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  className="sf-breadcrumb-link"
                  onClick={item.onClick}
                >
                  {item.label}
                </a>
              ) : item.onClick ? (
                <button
                  type="button"
                  className="sf-breadcrumb-link"
                  onClick={item.onClick}
                >
                  {item.label}
                </button>
              ) : (
                <span className="sf-breadcrumb-text">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface InlineConfirmProps {
  question: string;
  sentence?: string;
  safeLabel?: string;
  actionLabel: string;
  onSafe: () => void;
  onAction: () => void;
  risk?: boolean;
  className?: string;
}

export function InlineConfirm({
  question,
  sentence,
  safeLabel = 'Cancel',
  actionLabel,
  onSafe,
  onAction,
  risk = false,
  className,
}: InlineConfirmProps) {
  return (
    <div
      role="region"
      aria-label={question}
      data-risk={risk ? 'true' : undefined}
      className={['sf-inline-confirm', className].filter(Boolean).join(' ')}
    >
      <div className="sf-inline-confirm-copy">
        <div className="sf-inline-confirm-question">{question}</div>
        {sentence ? (
          <p className="sf-inline-confirm-sentence">{sentence}</p>
        ) : null}
      </div>
      <div className="sf-inline-confirm-actions">
        <Button variant="secondary" size="sm" onClick={onSafe}>
          {safeLabel}
        </Button>
        <Button
          variant={risk ? 'danger' : 'primary'}
          size="sm"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}
