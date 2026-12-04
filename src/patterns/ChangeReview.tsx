import { useState } from 'react';
import { ArrowRight, Check, Mail, Sparkles } from 'lucide-react';
import { Button } from '../primitives/Button';
import { Badge } from '../primitives/Badge';

export interface FieldChangeItem {
  field: string;
  before: string;
  after: string;
}

export interface ChangeReviewProps {
  title: string;
  recordLabel: string;
  changes: FieldChangeItem[];
  onDecline: () => void;
  onApprove: () => void;
}

/**
 * Structured field-level change review (Decline-first safety rule + data-agent-confirm).
 */
export function ChangeReview({
  title,
  recordLabel,
  changes,
  onDecline,
  onApprove,
}: ChangeReviewProps) {
  return (
    <section className="sf-change-review" aria-label={title}>
      <div className="sf-change-review__head">
        <div>
          <h4 className="sf-change-review__title">{title}</h4>
          <span className="sf-change-review__record">{recordLabel}</span>
        </div>
        <Badge tone="info">{changes.length} field changes</Badge>
      </div>

      <div className="sf-change-review__rows">
        {changes.map((c) => (
          <div key={c.field} className="sf-change-review__row">
            <span className="sf-change-review__field">{c.field}</span>
            <span className="sf-change-review__before">{c.before}</span>
            <ArrowRight size={12} aria-hidden="true" className="sf-change-review__arrow" />
            <span className="sf-change-review__after">{c.after}</span>
          </div>
        ))}
      </div>

      <div className="sf-change-review__actions">
        <Button variant="ghost" size="sm" onClick={onDecline}>
          Decline
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={<Check size={13} />}
          agentConfirm={`Apply ${changes.length} changes to ${recordLabel}`}
          onClick={onApprove}
        >
          Apply changes
        </Button>
      </div>
    </section>
  );
}

export interface DraftCardProps {
  channel: string;
  recipient: string;
  subject: string;
  initialBody: string;
  onDiscard: () => void;
  onSend: (body: string) => void;
}

export function DraftCard({
  channel,
  recipient,
  subject,
  initialBody,
  onDiscard,
  onSend,
}: DraftCardProps) {
  const [body, setBody] = useState(initialBody);
  const [editing, setEditing] = useState(false);

  return (
    <section className="sf-draft-card" aria-label={`Draft for ${recipient}`}>
      <div className="sf-draft-card__head">
        <div className="sf-draft-card__meta">
          <Mail size={14} aria-hidden="true" />
          <span>{channel}</span>
          <span>·</span>
          <strong>{recipient}</strong>
        </div>
        <Badge tone="agent">Draft</Badge>
      </div>
      <div className="sf-draft-card__subject">{subject}</div>
      {editing ? (
        <textarea
          className="sf-textarea"
          rows={4}
          value={body}
          aria-label="Draft body"
          onChange={(e) => setBody(e.target.value)}
        />
      ) : (
        <p className="sf-draft-card__body">{body}</p>
      )}
      <div className="sf-draft-card__actions">
        <Button variant="ghost" size="sm" onClick={onDiscard}>
          Discard
        </Button>
        <Button variant="outline" size="sm" onClick={() => setEditing((e) => !e)}>
          {editing ? 'Done editing' : 'Edit draft'}
        </Button>
        <Button
          variant="primary"
          size="sm"
          agentConfirm={`Send ${channel} message to ${recipient}`}
          onClick={() => onSend(body)}
        >
          Send
        </Button>
      </div>
    </section>
  );
}

export interface AskCardProps {
  question: string;
  context?: string;
  options: string[];
  onAnswer: (choice: string) => void;
}

export function AskCard({ question, context, options, onAnswer }: AskCardProps) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <section className="sf-ask-card" aria-label={question}>
      <div className="sf-ask-card__eyebrow">Agent needs input</div>
      <div className="sf-ask-card__q">{question}</div>
      {context ? <p className="sf-ask-card__ctx">{context}</p> : null}
      <div className="sf-ask-card__opts">
        {options.map((opt) => (
          <Button
            key={opt}
            variant={selected === opt ? 'primary' : 'outline'}
            size="sm"
            onClick={() => {
              setSelected(opt);
              onAnswer(opt);
            }}
          >
            {opt}
          </Button>
        ))}
      </div>
    </section>
  );
}

export interface SuggestionCardProps {
  title: string;
  summary: string;
  impact?: string;
  actionLabel?: string;
  onAccept: () => void;
  onDismiss?: () => void;
}

export function SuggestionCard({
  title,
  summary,
  impact,
  actionLabel = 'Apply',
  onAccept,
  onDismiss,
}: SuggestionCardProps) {
  return (
    <section className="sf-suggestion-card">
      <div className="sf-suggestion-card__head">
        <span className="sf-suggestion-card__title">
          <Sparkles size={13} aria-hidden="true" />
          {title}
        </span>
        {impact ? <Badge tone="info">{impact}</Badge> : null}
      </div>
      <p className="sf-suggestion-card__summary">{summary}</p>
      <div className="sf-suggestion-card__actions">
        {onDismiss ? (
          <Button variant="ghost" size="xs" onClick={onDismiss}>
            Dismiss
          </Button>
        ) : null}
        <Button variant="secondary" size="xs" onClick={onAccept}>
          {actionLabel}
        </Button>
      </div>
    </section>
  );
}
