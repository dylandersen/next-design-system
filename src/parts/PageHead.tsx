import type { ReactNode } from 'react';

export interface PageHeadProps {
  eyebrow?: string;
  title: string;
  sentence?: string;
  actions?: ReactNode;
  breadcrumb?: ReactNode;
  className?: string;
}

export function PageHead({
  eyebrow,
  title,
  sentence,
  actions,
  breadcrumb,
  className,
}: PageHeadProps) {
  return (
    <header className={['sfnxt-page-head', className].filter(Boolean).join(' ')}>
      {breadcrumb ? <div className="sfnxt-page-head__breadcrumb">{breadcrumb}</div> : null}
      <div className="sfnxt-page-head__row">
        <div className="sfnxt-page-head__copy">
          {eyebrow ? <span className="sfnxt-page-head__eyebrow">{eyebrow}</span> : null}
          <h1 className="sfnxt-page-head__title">{title}</h1>
          {sentence ? <p className="sfnxt-page-head__sentence">{sentence}</p> : null}
        </div>
        {actions ? <div className="sfnxt-page-head__actions">{actions}</div> : null}
      </div>
    </header>
  );
}
