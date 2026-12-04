import { useEffect, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import type { PropSpec } from '../contracts';

export interface SpecimenProps {
  id?: string;
  title: string;
  source?: string;
  description?: string;
  code?: string;
  tokens?: string[];
  propsSpec?: PropSpec[];
  stageSurface?: 'canvas' | 'card';
  children: ReactNode;
}

type SpecimenTab = 'preview' | 'jsx' | 'props' | 'tokens';

function readCssVar(token: string): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') return '';
  const name = token.startsWith('--') ? token : `--${token}`;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || 'inherited';
}

export function Specimen({
  id,
  title,
  source,
  description,
  code,
  tokens,
  propsSpec,
  stageSurface = 'canvas',
  children,
}: SpecimenProps) {
  const [tab, setTab] = useState<SpecimenTab>('preview');
  const [copied, setCopied] = useState(false);
  const [resolvedTokens, setResolvedTokens] = useState<Record<string, string>>({});

  useEffect(() => {
    if (tab !== 'tokens' || !tokens || tokens.length === 0) return;

    const compute = () => {
      const next: Record<string, string> = {};
      for (const tok of tokens) {
        next[tok] = readCssVar(tok);
      }
      setResolvedTokens(next);
    };

    compute();

    const observer = new MutationObserver(compute);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [
        'data-skin',
        'data-design-skin',
        'data-mode',
        'data-theme',
        'data-pal',
        'data-elev',
        'data-density',
        'class',
        'style',
      ],
    });
    return () => observer.disconnect();
  }, [tab, tokens]);

  const handleCopyCode = () => {
    if (!code) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(code).catch(() => undefined);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const hasCode = Boolean(code && code.trim().length > 0);
  const hasProps = Boolean(propsSpec && propsSpec.length > 0);
  const hasTokens = Boolean(tokens && tokens.length > 0);

  return (
    <section id={id} className="studio-specimen">
      <header className="studio-specimen__head">
        <div>
          <div className="studio-specimen__title-row">
            <h3 className="studio-specimen__title">{title}</h3>
            {source ? <span className="studio-specimen__source">{source}</span> : null}
          </div>
          {description ? <p className="studio-specimen__desc">{description}</p> : null}
        </div>

        {hasCode || hasProps || hasTokens ? (
          <div className="studio-specimen__tabs" role="tablist" aria-label={`${title} views`}>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'preview'}
              className={`studio-specimen__tab ${tab === 'preview' ? 'is-active' : ''}`}
              onClick={() => setTab('preview')}
            >
              Preview
            </button>
            {hasCode ? (
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'jsx'}
                className={`studio-specimen__tab ${tab === 'jsx' ? 'is-active' : ''}`}
                onClick={() => setTab('jsx')}
              >
                JSX
              </button>
            ) : null}
            {hasProps ? (
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'props'}
                className={`studio-specimen__tab ${tab === 'props' ? 'is-active' : ''}`}
                onClick={() => setTab('props')}
              >
                API
              </button>
            ) : null}
            {hasTokens ? (
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'tokens'}
                className={`studio-specimen__tab ${tab === 'tokens' ? 'is-active' : ''}`}
                onClick={() => setTab('tokens')}
              >
                Tokens
              </button>
            ) : null}
          </div>
        ) : null}
      </header>

      {tab === 'preview' ? (
        <div
          className={`studio-specimen__stage ${
            stageSurface === 'card' ? 'studio-specimen__stage--card' : ''
          }`}
        >
          {children}
        </div>
      ) : null}

      {tab === 'jsx' && hasCode ? (
        <div className="studio-specimen__code-wrap">
          <button type="button" className="studio-specimen__copy-btn" onClick={handleCopyCode}>
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy JSX'}</span>
          </button>
          <pre className="studio-specimen__code">
            <code>{code}</code>
          </pre>
        </div>
      ) : null}

      {tab === 'props' && hasProps && propsSpec ? (
        <div className="sf-table-wrap">
          <table className="sf-table">
            <thead>
              <tr>
                <th>Prop</th>
                <th>Type</th>
                <th>Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {propsSpec.map((p) => (
                <tr key={p.name}>
                  <td>
                    <code>
                      {p.name}
                      {p.required ? ' *' : ''}
                    </code>
                  </td>
                  <td>
                    <code>{p.type}</code>
                  </td>
                  <td>
                    <code>{p.defaultValue ?? '--'}</code>
                  </td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'tokens' && hasTokens && tokens ? (
        <div className="studio-specimen__tokens">
          {tokens.map((token) => {
            const cssName = token.startsWith('--') ? token : `--${token}`;
            const isColorLike =
              !cssName.includes('-r-') &&
              !cssName.includes('-t-') &&
              !cssName.includes('-m-') &&
              !cssName.includes('shadow');
            return (
              <div key={cssName} className="studio-token-chip">
                <div
                  className="studio-token-swatch"
                  style={
                    isColorLike
                      ? { background: `var(${cssName})` }
                      : cssName.includes('-r-')
                        ? { background: 'var(--sfnxt-soft)', borderRadius: `var(${cssName})` }
                        : { background: 'var(--sfnxt-soft)' }
                  }
                />
                <div style={{ minWidth: 0 }}>
                  <div className="studio-token-name">{cssName}</div>
                  <div className="studio-token-val">{resolvedTokens[token] || 'live token'}</div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
