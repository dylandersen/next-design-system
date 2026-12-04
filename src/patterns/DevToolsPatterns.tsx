import { useState } from 'react';
import { Badge } from '../primitives/Badge';
import { Button } from '../primitives/Button';
import { JsonView } from '../parts/ContentParts';

export interface ExchangeInspectorProps {
  method: string;
  endpoint: string;
  statusCode: number;
  durationMs: number;
  requestPayload: unknown;
  responsePayload: unknown;
  headers?: Record<string, string>;
}

/**
 * MCP / API request-response inspector (ported from aiforce-ui ExchangeInspector).
 */
export function ExchangeInspector({
  method,
  endpoint,
  statusCode,
  durationMs,
  requestPayload,
  responsePayload,
  headers = {},
}: ExchangeInspectorProps) {
  const [tab, setTab] = useState<'request' | 'response' | 'headers'>('response');
  const statusTone = statusCode >= 400 ? 'risk' : statusCode >= 300 ? 'warning' : 'success';

  return (
    <section className="sf-exchange" aria-label={`${method} ${endpoint}`}>
      <div className="sf-exchange__head">
        <div className="sf-exchange__req">
          <Badge tone="neutral">{method}</Badge>
          <code className="sf-exchange__url">{endpoint}</code>
        </div>
        <div className="sf-exchange__meta">
          <Badge tone={statusTone}>{statusCode}</Badge>
          <span className="sf-exchange__ms">{durationMs}ms</span>
        </div>
      </div>

      <div className="sf-exchange__tabs" role="tablist">
        {(['response', 'request', 'headers'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className="sf-exchange__tab"
            data-active={tab === t ? 'true' : undefined}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="sf-exchange__body">
        {tab === 'request' ? (
          <JsonView data={requestPayload} title="Request body" />
        ) : tab === 'response' ? (
          <JsonView data={responsePayload} title="Response body" />
        ) : (
          <JsonView data={headers} title="Headers" />
        )}
      </div>
    </section>
  );
}

export interface JsonSchemaProperty {
  type: 'string' | 'number' | 'boolean';
  title?: string;
  description?: string;
  enum?: string[];
  default?: string | number | boolean;
}

export interface SimpleJsonSchema {
  title?: string;
  required?: string[];
  properties: Record<string, JsonSchemaProperty>;
}

export interface SchemaFormProps {
  schema: SimpleJsonSchema;
  submitLabel?: string;
  onSubmit: (values: Record<string, unknown>) => void;
}

/**
 * Dynamic form rendered from a JSON Schema (for MCP tool inputs & connector config).
 */
export function SchemaForm({
  schema,
  submitLabel = 'Run tool',
  onSubmit,
}: SchemaFormProps) {
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const init: Record<string, unknown> = {};
    for (const [key, prop] of Object.entries(schema.properties)) {
      init[key] =
        prop.default ?? (prop.type === 'boolean' ? false : prop.type === 'number' ? 0 : '');
    }
    return init;
  });

  const requiredSet = new Set(schema.required ?? []);

  return (
    <form
      className="sf-schema-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values);
      }}
    >
      {schema.title ? <h4 className="sf-schema-form__title">{schema.title}</h4> : null}
      {Object.entries(schema.properties).map(([key, prop]) => {
        const label = prop.title ?? key;
        const isReq = requiredSet.has(key);
        return (
          <div key={key} className="sf-schema-form__field">
            <label className="sf-field-label" htmlFor={`schema-${key}`}>
              {label}
              {isReq ? ' *' : ''}
            </label>
            {prop.type === 'boolean' ? (
              <label className="sf-schema-form__check">
                <input
                  id={`schema-${key}`}
                  type="checkbox"
                  checked={Boolean(values[key])}
                  onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.checked }))}
                />
                <span>{prop.description ?? 'Enable'}</span>
              </label>
            ) : prop.enum ? (
              <select
                id={`schema-${key}`}
                className="sf-select"
                value={String(values[key] ?? '')}
                onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
              >
                {prop.enum.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={`schema-${key}`}
                type={prop.type === 'number' ? 'number' : 'text'}
                className="sf-input"
                required={isReq}
                value={String(values[key] ?? '')}
                placeholder={prop.description}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    [key]: prop.type === 'number' ? Number(e.target.value) : e.target.value,
                  }))
                }
              />
            )}
          </div>
        );
      })}
      <div className="sf-schema-form__foot">
        <Button type="submit" variant="primary" size="sm">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
