import { useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  GitBranch,
  KeyRound,
  Layers,
  Lock,
  Pin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { AgentColor } from '../contracts';
import { Button } from '../primitives/Button';
import { Badge } from '../primitives/Badge';

/* ==========================================================================
   1. ReasoningTrace (Collapsible Chain-of-Thought / Extended Thinking)
   ========================================================================== */
export interface ReasoningStep {
  id: string;
  label: string;
  detail: string;
  durationMs?: number;
  status?: 'done' | 'active';
}

export interface ReasoningTraceProps {
  title?: string;
  model?: string;
  durationLabel?: string;
  thinkingTokens?: number;
  streaming?: boolean;
  defaultOpen?: boolean;
  steps: ReasoningStep[];
  className?: string;
}

export function ReasoningTrace({
  title = 'Extended reasoning trace',
  model = 'Agentforce Reasoning v2',
  durationLabel = '2.4s',
  thinkingTokens,
  streaming = false,
  defaultOpen = true,
  steps,
  className,
}: ReasoningTraceProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      className={['sfnxt-reasoning', className].filter(Boolean).join(' ')}
      data-streaming={streaming ? 'true' : undefined}
      aria-label={title}
    >
      <button
        type="button"
        className="sfnxt-reasoning__head"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="sfnxt-reasoning__title-row">
          <Brain size={15} className="sfnxt-reasoning__icon" aria-hidden="true" />
          <span className="sfnxt-reasoning__title">{title}</span>
          {streaming ? (
            <span className="sfnxt-reasoning__live">
              <span className="sfnxt-reasoning__pulse" aria-hidden="true" />
              Thinking
            </span>
          ) : (
            <Badge tone="neutral" size="sm">
              {steps.length} steps
            </Badge>
          )}
        </span>
        <span className="sfnxt-reasoning__meta">
          <span className="sfnxt-mono">{model}</span>
          <span aria-hidden="true">·</span>
          <span className="sfnxt-mono">{durationLabel}</span>
          {thinkingTokens !== undefined ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="sfnxt-mono">{thinkingTokens.toLocaleString()} tok</span>
            </>
          ) : null}
          {open ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
        </span>
      </button>

      {open ? (
        <ol className="sfnxt-reasoning__list">
          {steps.map((step, idx) => (
            <li
              key={step.id}
              className="sfnxt-reasoning__step"
              data-status={step.status ?? 'done'}
            >
              <span className="sfnxt-reasoning__num" aria-hidden="true">
                {idx + 1}
              </span>
              <div className="sfnxt-reasoning__body">
                <div className="sfnxt-reasoning__step-head">
                  <span className="sfnxt-reasoning__step-label">{step.label}</span>
                  {step.durationMs !== undefined ? (
                    <span className="sfnxt-reasoning__step-ms">{step.durationMs}ms</span>
                  ) : null}
                </div>
                <p className="sfnxt-reasoning__step-detail">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

/* ==========================================================================
   2. GroundedAnswer & CitationChip (Inline Verifiable Provenance)
   ========================================================================== */
export interface CitationSource {
  id: string;
  index: number;
  title: string;
  system: string;
  recordRef: string;
  excerpt: string;
  freshness?: string;
  confidence?: number;
  href?: string;
}

export interface CitationChipProps {
  index: number;
  label?: string;
  active?: boolean;
  onClick?: () => void;
}

export function CitationChip({ index, label, active = false, onClick }: CitationChipProps) {
  return (
    <button
      type="button"
      className="sfnxt-citation-chip"
      data-active={active ? 'true' : undefined}
      aria-pressed={active}
      aria-label={label ? `Citation ${index}: ${label}` : `Citation ${index}`}
      onClick={onClick}
    >
      [{index}]
    </button>
  );
}

export interface GroundedSegment {
  text: string;
  citationIds?: string[];
}

export interface GroundedAnswerProps {
  agentName?: string;
  groundedRatio?: string;
  segments: GroundedSegment[];
  sources: CitationSource[];
  className?: string;
}

export function GroundedAnswer({
  agentName = 'Deal Desk Copilot',
  groundedRatio = '100% grounded',
  segments,
  sources,
  className,
}: GroundedAnswerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(sources[0]?.id ?? null);
  const sourceById = new Map(sources.map((s) => [s.id, s]));
  const activeSource = selectedId ? sourceById.get(selectedId) ?? null : null;

  return (
    <article
      className={['sfnxt-grounded', className].filter(Boolean).join(' ')}
      aria-label="Grounded agent response"
    >
      <div className="sfnxt-grounded__head">
        <span className="sfnxt-grounded__agent">
          <Sparkles size={14} aria-hidden="true" />
          <strong>{agentName}</strong>
        </span>
        <Badge tone="success" size="sm">
          {groundedRatio} · {sources.length} sources
        </Badge>
      </div>

      <p className="sfnxt-grounded__prose">
        {segments.map((seg, i) => (
          <span key={i}>
            {seg.text}
            {seg.citationIds?.map((cid) => {
              const src = sourceById.get(cid);
              if (!src) return null;
              return (
                <CitationChip
                  key={cid}
                  index={src.index}
                  label={src.title}
                  active={selectedId === cid}
                  onClick={() => setSelectedId(selectedId === cid ? null : cid)}
                />
              );
            })}
            {' '}
          </span>
        ))}
      </p>

      <div className="sfnxt-grounded__sources" role="list" aria-label="Citation sources">
        {sources.map((src) => {
          const isSelected = selectedId === src.id;
          return (
            <button
              key={src.id}
              type="button"
              role="listitem"
              className="sfnxt-grounded__source-pill"
              data-active={isSelected ? 'true' : undefined}
              onClick={() => setSelectedId(isSelected ? null : src.id)}
            >
              <span className="sfnxt-grounded__source-idx">[{src.index}]</span>
              <span className="sfnxt-grounded__source-sys">{src.system}</span>
              <span className="sfnxt-grounded__source-title">{src.title}</span>
            </button>
          );
        })}
      </div>

      {activeSource ? (
        <div className="sfnxt-grounded__card" role="region" aria-label={`Source ${activeSource.index} provenance`}>
          <div className="sfnxt-grounded__card-top">
            <div>
              <div className="sfnxt-grounded__card-title">
                <BookOpen size={13} aria-hidden="true" />
                <span>{activeSource.title}</span>
              </div>
              <div className="sfnxt-grounded__card-ref">
                {activeSource.system} · {activeSource.recordRef}
                {activeSource.freshness ? ` · ${activeSource.freshness}` : ''}
              </div>
            </div>
            {activeSource.confidence !== undefined ? (
              <Badge tone="info" size="sm">
                {Math.round(activeSource.confidence * 100)}% match
              </Badge>
            ) : null}
          </div>
          <blockquote className="sfnxt-grounded__excerpt">&ldquo;{activeSource.excerpt}&rdquo;</blockquote>
        </div>
      ) : null}
    </article>
  );
}

/* ==========================================================================
   3. DelegationGraph (Multi-Agent Swarm / Handoff Topology)
   ========================================================================== */
export interface DelegationNode {
  id: string;
  name: string;
  role: string;
  color: AgentColor;
  status: 'completed' | 'running' | 'waiting' | 'failed';
  latencyLabel: string;
  payloadSummary: string;
  parentId?: string;
  edgeLabel?: string;
}

export interface DelegationGraphProps {
  title?: string;
  runId?: string;
  nodes: DelegationNode[];
  onSelectNode?: (node: DelegationNode) => void;
  className?: string;
}

export function DelegationGraph({
  title = 'Multi-agent delegation topology',
  runId = 'run_88c1e',
  nodes,
  onSelectNode,
  className,
}: DelegationGraphProps) {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? '');
  const rootNodes = nodes.filter((n) => !n.parentId);
  const childNodes = nodes.filter((n) => Boolean(n.parentId));
  const selected = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  const handleSelect = (node: DelegationNode) => {
    setSelectedId(node.id);
    onSelectNode?.(node);
  };

  return (
    <section
      className={['sfnxt-delegation', className].filter(Boolean).join(' ')}
      aria-label={title}
    >
      <div className="sfnxt-delegation__head">
        <div className="sfnxt-delegation__title-wrap">
          <GitBranch size={15} aria-hidden="true" />
          <h3 className="sfnxt-delegation__title">{title}</h3>
        </div>
        <span className="sfnxt-mono sfnxt-delegation__run">{runId}</span>
      </div>

      <div className="sfnxt-delegation__canvas">
        <div className="sfnxt-delegation__tier" aria-label="Coordinator tier">
          {rootNodes.map((node) => (
            <button
              key={node.id}
              type="button"
              className="sfnxt-delegation__node"
              data-agent-color={node.color}
              data-status={node.status}
              data-selected={selected?.id === node.id ? 'true' : undefined}
              onClick={() => handleSelect(node)}
            >
              <div className="sfnxt-delegation__node-top">
                <span className="sfnxt-delegation__dot" aria-hidden="true" />
                <span className="sfnxt-delegation__name">{node.name}</span>
                <span className="sfnxt-delegation__latency">{node.latencyLabel}</span>
              </div>
              <div className="sfnxt-delegation__role">{node.role}</div>
            </button>
          ))}
        </div>

        {childNodes.length > 0 ? (
          <>
            <div className="sfnxt-delegation__connector" aria-hidden="true">
              <ArrowRight size={14} />
              <span>Delegates in parallel ({childNodes.length} specialists)</span>
            </div>
            <div className="sfnxt-delegation__tier sfnxt-delegation__tier--children" aria-label="Specialist tier">
              {childNodes.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  className="sfnxt-delegation__node"
                  data-agent-color={node.color}
                  data-status={node.status}
                  data-selected={selected?.id === node.id ? 'true' : undefined}
                  onClick={() => handleSelect(node)}
                >
                  {node.edgeLabel ? (
                    <div className="sfnxt-delegation__edge">{node.edgeLabel}</div>
                  ) : null}
                  <div className="sfnxt-delegation__node-top">
                    <span className="sfnxt-delegation__dot" aria-hidden="true" />
                    <span className="sfnxt-delegation__name">{node.name}</span>
                    <span className="sfnxt-delegation__latency">{node.latencyLabel}</span>
                  </div>
                  <div className="sfnxt-delegation__role">{node.role}</div>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>

      {selected ? (
        <div className="sfnxt-delegation__inspector">
          <span className="sfnxt-delegation__inspector-label">
            Selected: <strong>{selected.name}</strong> ({selected.status})
          </span>
          <span className="sfnxt-delegation__inspector-payload">{selected.payloadSummary}</span>
        </div>
      ) : null}
    </section>
  );
}

/* ==========================================================================
   4. ContextBudgetMeter (Stacked Token & Context Window Allocation)
   ========================================================================== */
export interface ContextBudgetSegment {
  id: string;
  label: string;
  tokens: number;
  series?: 1 | 2 | 3 | 4 | 5 | 6;
}

export interface ContextBudgetMeterProps {
  title?: string;
  maxTokens: number;
  segments: ContextBudgetSegment[];
  warnRatio?: number;
  onCompact?: () => void;
  className?: string;
}

export function ContextBudgetMeter({
  title = 'Context window budget',
  maxTokens,
  segments,
  warnRatio = 0.8,
  onCompact,
  className,
}: ContextBudgetMeterProps) {
  const used = segments.reduce((sum, seg) => sum + seg.tokens, 0);
  const ratio = maxTokens > 0 ? used / maxTokens : 0;
  const pct = Math.min(100, Math.round(ratio * 100));
  const tone = ratio >= 0.92 ? 'danger' : ratio >= warnRatio ? 'warning' : 'neutral';

  return (
    <section
      className={['sfnxt-context-budget', className].filter(Boolean).join(' ')}
      data-tone={tone}
      aria-label={title}
    >
      <div className="sfnxt-context-budget__head">
        <div className="sfnxt-context-budget__title-row">
          <Layers size={15} aria-hidden="true" />
          <span className="sfnxt-context-budget__title">{title}</span>
          <Badge tone={tone === 'danger' ? 'risk' : tone === 'warning' ? 'warning' : 'neutral'} size="sm">
            {pct}% used
          </Badge>
        </div>
        <div className="sfnxt-context-budget__actions">
          <span className="sfnxt-mono sfnxt-context-budget__total">
            {used.toLocaleString()} / {maxTokens.toLocaleString()} tokens
          </span>
          {onCompact ? (
            <Button variant="secondary" size="xs" onClick={onCompact}>
              Compact history
            </Button>
          ) : null}
        </div>
      </div>

      <div
        className="sfnxt-context-budget__bar"
        role="meter"
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={maxTokens}
        aria-valuenow={used}
      >
        {segments.map((seg, i) => {
          const widthPct = maxTokens > 0 ? (seg.tokens / maxTokens) * 100 : 0;
          const seriesIdx = seg.series ?? (((i % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6);
          return (
            <div
              key={seg.id}
              className="sfnxt-context-budget__seg"
              data-series={seriesIdx}
              style={{ width: `${Math.max(0.5, widthPct)}%` }}
              title={`${seg.label}: ${seg.tokens.toLocaleString()} tokens`}
            />
          );
        })}
      </div>

      <div className="sfnxt-context-budget__legend">
        {segments.map((seg, i) => {
          const seriesIdx = seg.series ?? (((i % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6);
          return (
            <div key={seg.id} className="sfnxt-context-budget__legend-item">
              <span className="sfnxt-context-budget__swatch" data-series={seriesIdx} aria-hidden="true" />
              <span className="sfnxt-context-budget__legend-label">{seg.label}</span>
              <span className="sfnxt-mono sfnxt-context-budget__legend-val">
                {(seg.tokens / 1000).toFixed(1)}k
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ==========================================================================
   5. GuardrailPolicyCard (Einstein Trust Layer / DLP & PII Masking)
   ========================================================================== */
export interface GuardrailCheckItem {
  id: string;
  label: string;
  status: 'passed' | 'masked' | 'blocked';
  detail: string;
}

export interface GuardrailPolicyCardProps {
  title?: string;
  policyVersion?: string;
  checks: GuardrailCheckItem[];
  maskedSample?: string;
  originalSample?: string;
  className?: string;
}

export function GuardrailPolicyCard({
  title = 'Einstein Trust Layer & DLP inspection',
  policyVersion = 'policy-v4.2 · zero-data-retention',
  checks,
  maskedSample,
  originalSample,
  className,
}: GuardrailPolicyCardProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const blockedCount = checks.filter((c) => c.status === 'blocked').length;
  const maskedCount = checks.filter((c) => c.status === 'masked').length;

  return (
    <section
      className={['sfnxt-guardrail', className].filter(Boolean).join(' ')}
      aria-label={title}
    >
      <div className="sfnxt-guardrail__head">
        <div className="sfnxt-guardrail__title-wrap">
          {blockedCount > 0 ? (
            <ShieldAlert size={16} className="sfnxt-guardrail__icon--risk" aria-hidden="true" />
          ) : (
            <ShieldCheck size={16} className="sfnxt-guardrail__icon--ok" aria-hidden="true" />
          )}
          <div>
            <h3 className="sfnxt-guardrail__title">{title}</h3>
            <div className="sfnxt-guardrail__sub">{policyVersion}</div>
          </div>
        </div>
        <Badge tone={blockedCount > 0 ? 'risk' : maskedCount > 0 ? 'warning' : 'success'} size="sm">
          {blockedCount > 0
            ? `${blockedCount} blocked`
            : maskedCount > 0
              ? `${maskedCount} PII fields masked`
              : 'All policies passed'}
        </Badge>
      </div>

      <div className="sfnxt-guardrail__checks">
        {checks.map((chk) => (
          <div key={chk.id} className="sfnxt-guardrail__row" data-status={chk.status}>
            <span className="sfnxt-guardrail__row-icon" aria-hidden="true">
              {chk.status === 'blocked' ? (
                <XCircle size={14} />
              ) : chk.status === 'masked' ? (
                <Lock size={14} />
              ) : (
                <CheckCircle2 size={14} />
              )}
            </span>
            <div className="sfnxt-guardrail__row-copy">
              <span className="sfnxt-guardrail__row-label">{chk.label}</span>
              <span className="sfnxt-guardrail__row-detail">{chk.detail}</span>
            </div>
            <Badge
              tone={chk.status === 'blocked' ? 'risk' : chk.status === 'masked' ? 'warning' : 'success'}
              size="sm"
            >
              {chk.status}
            </Badge>
          </div>
        ))}
      </div>

      {maskedSample ? (
        <div className="sfnxt-guardrail__preview">
          <div className="sfnxt-guardrail__preview-head">
            <span className="sfnxt-mono">
              {showOriginal ? 'Authorized audit preview (unmasked)' : 'Outbound LLM payload (PII masked)'}
            </span>
            {originalSample ? (
              <Button
                variant="ghost"
                size="xs"
                icon={showOriginal ? <EyeOff size={12} /> : <Eye size={12} />}
                onClick={() => setShowOriginal((v) => !v)}
              >
                {showOriginal ? 'Hide raw' : 'Inspect raw'}
              </Button>
            ) : null}
          </div>
          <pre className="sfnxt-guardrail__code">{showOriginal && originalSample ? originalSample : maskedSample}</pre>
        </div>
      ) : null}
    </section>
  );
}

/* ==========================================================================
   6. DelegationScopeCard (OBO Identity & Permission Boundary)
   ========================================================================== */
export interface ScopePermission {
  resource: string;
  access: 'read' | 'write-gated' | 'denied';
}

export interface DelegationScopeCardProps {
  agentName: string;
  actingAsUser: string;
  orgName: string;
  ttlLabel: string;
  auditId: string;
  scopes: ScopePermission[];
  revoked?: boolean;
  onRevoke?: () => void;
  className?: string;
}

export function DelegationScopeCard({
  agentName,
  actingAsUser,
  orgName,
  ttlLabel,
  auditId,
  scopes,
  revoked: revokedProp = false,
  onRevoke,
  className,
}: DelegationScopeCardProps) {
  const [revoked, setRevoked] = useState(revokedProp);

  return (
    <section
      className={['sfnxt-obo-card', className].filter(Boolean).join(' ')}
      data-revoked={revoked ? 'true' : undefined}
      aria-label="On-Behalf-Of delegation scope"
    >
      <div className="sfnxt-obo-card__head">
        <div className="sfnxt-obo-card__identity">
          <KeyRound size={15} aria-hidden="true" />
          <div>
            <div className="sfnxt-obo-card__title">
              <strong>{agentName}</strong> acting On-Behalf-Of <strong>{actingAsUser}</strong>
            </div>
            <div className="sfnxt-obo-card__meta">
              {orgName} · <Clock size={11} aria-hidden="true" /> {revoked ? 'Session revoked' : `TTL ${ttlLabel}`} ·{' '}
              <span className="sfnxt-mono">{auditId}</span>
            </div>
          </div>
        </div>
        {revoked ? (
          <Badge tone="risk" size="sm">Revoked</Badge>
        ) : (
          <Button
            variant="danger"
            size="xs"
            onClick={() => {
              setRevoked(true);
              onRevoke?.();
            }}
          >
            Revoke OBO token
          </Button>
        )}
      </div>

      <div className="sfnxt-obo-card__scopes">
        {scopes.map((sc) => (
          <div key={sc.resource} className="sfnxt-obo-card__scope" data-access={sc.access}>
            <span className="sfnxt-mono">{sc.resource}</span>
            <Badge
              tone={sc.access === 'denied' ? 'risk' : sc.access === 'write-gated' ? 'warning' : 'success'}
              size="sm"
            >
              {sc.access}
            </Badge>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ==========================================================================
   7. EvalScorecard (Agent Evaluation Rubric & Baseline Delta)
   ========================================================================== */
export interface EvalMetricItem {
  id: string;
  label: string;
  score: number;
  baseline: number;
  threshold: number;
  unit?: string;
}

export interface EvalScorecardProps {
  title?: string;
  suiteLabel?: string;
  overallScore: number;
  metrics: EvalMetricItem[];
  className?: string;
}

export function EvalScorecard({
  title = 'Agent evaluation scorecard',
  suiteLabel = 'Golden RevOps suite · n=240 runs',
  overallScore,
  metrics,
  className,
}: EvalScorecardProps) {
  const verdict = overallScore >= 90 ? 'Pass' : overallScore >= 75 ? 'Watch' : 'Fail';
  const verdictTone = overallScore >= 90 ? 'success' : overallScore >= 75 ? 'warning' : 'risk';

  return (
    <section
      className={['sfnxt-eval', className].filter(Boolean).join(' ')}
      aria-label={title}
    >
      <div className="sfnxt-eval__head">
        <div>
          <h3 className="sfnxt-eval__title">{title}</h3>
          <div className="sfnxt-eval__sub">{suiteLabel}</div>
        </div>
        <div className="sfnxt-eval__overall">
          <span className="sfnxt-eval__score">{overallScore.toFixed(1)}</span>
          <Badge tone={verdictTone} size="sm">{verdict}</Badge>
        </div>
      </div>

      <div className="sfnxt-eval__rows">
        {metrics.map((m) => {
          const delta = m.score - m.baseline;
          const passed = m.score >= m.threshold;
          return (
            <div key={m.id} className="sfnxt-eval__row">
              <div className="sfnxt-eval__row-top">
                <span className="sfnxt-eval__label">{m.label}</span>
                <span className="sfnxt-eval__vals">
                  <strong className="sfnxt-mono">
                    {m.score.toFixed(1)}
                    {m.unit ?? '%'}
                  </strong>
                  <span
                    className="sfnxt-eval__delta"
                    data-dir={delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'}
                  >
                    {delta >= 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} vs base
                  </span>
                </span>
              </div>
              <div className="sfnxt-eval__track">
                <div
                  className="sfnxt-eval__fill"
                  data-pass={passed ? 'true' : 'false'}
                  style={{ width: `${Math.max(0, Math.min(100, m.score))}%` }}
                />
                <div
                  className="sfnxt-eval__threshold"
                  style={{ left: `${Math.max(0, Math.min(100, m.threshold))}%` }}
                  title={`Pass threshold: ${m.threshold}${m.unit ?? '%'}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ==========================================================================
   8. AgentMemoryPanel (Inspectable Org / User / Session Memory)
   ========================================================================== */
export interface AgentMemoryEntry {
  id: string;
  scope: 'org' | 'user' | 'session';
  fact: string;
  source: string;
  updatedAt: string;
  pinned?: boolean;
}

export interface AgentMemoryPanelProps {
  title?: string;
  entries: AgentMemoryEntry[];
  onTogglePin?: (id: string) => void;
  onForget?: (id: string) => void;
  className?: string;
}

export function AgentMemoryPanel({
  title = 'Agent memory & learned preferences',
  entries: initialEntries,
  onTogglePin,
  onForget,
  className,
}: AgentMemoryPanelProps) {
  const [entries, setEntries] = useState<AgentMemoryEntry[]>(initialEntries);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'org' | 'user' | 'session'>('all');

  const visible = scopeFilter === 'all' ? entries : entries.filter((e) => e.scope === scopeFilter);

  const handlePin = (id: string) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, pinned: !e.pinned } : e)));
    onTogglePin?.(id);
  };

  const handleForget = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    onForget?.(id);
  };

  return (
    <section
      className={['sfnxt-memory', className].filter(Boolean).join(' ')}
      aria-label={title}
    >
      <div className="sfnxt-memory__head">
        <div className="sfnxt-memory__title-wrap">
          <Database size={15} aria-hidden="true" />
          <h3 className="sfnxt-memory__title">{title}</h3>
        </div>
        <div className="sfnxt-memory__filters" role="group" aria-label="Filter memory scope">
          {('all' as const, ['all', 'org', 'user', 'session'] as const).map((sc) => (
            <button
              key={sc}
              type="button"
              className="sfnxt-memory__filter"
              data-active={scopeFilter === sc ? 'true' : undefined}
              onClick={() => setScopeFilter(sc)}
            >
              {sc}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="sfnxt-memory__empty">No active memory entries in this scope.</div>
      ) : (
        <div className="sfnxt-memory__list">
          {visible.map((entry) => (
            <div key={entry.id} className="sfnxt-memory__item" data-pinned={entry.pinned ? 'true' : undefined}>
              <div className="sfnxt-memory__copy">
                <div className="sfnxt-memory__fact">{entry.fact}</div>
                <div className="sfnxt-memory__meta">
                  <Badge tone={entry.scope === 'org' ? 'info' : entry.scope === 'user' ? 'neutral' : 'warning'} size="sm">
                    {entry.scope}
                  </Badge>
                  <span>{entry.source}</span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.updatedAt}</span>
                </div>
              </div>
              <div className="sfnxt-memory__actions">
                <button
                  type="button"
                  className="sfnxt-memory__icon-btn"
                  data-active={entry.pinned ? 'true' : undefined}
                  aria-label={entry.pinned ? `Unpin memory: ${entry.fact}` : `Pin memory: ${entry.fact}`}
                  onClick={() => handlePin(entry.id)}
                >
                  <Pin size={13} />
                </button>
                <button
                  type="button"
                  className="sfnxt-memory__icon-btn sfnxt-memory__icon-btn--danger"
                  aria-label={`Forget memory: ${entry.fact}`}
                  onClick={() => handleForget(entry.id)}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ==========================================================================
   9. ArtifactCard (Agent-Produced Deliverable: SOQL, Patch, Brief, Report)
   ========================================================================== */
export interface ArtifactCardProps {
  title: string;
  kind: 'soql' | 'patch' | 'brief' | 'digest';
  version?: string;
  verified?: boolean;
  summary: string;
  preview: string;
  onOpen?: () => void;
  onApply?: () => void;
  className?: string;
}

export function ArtifactCard({
  title,
  kind,
  version = 'v1',
  verified = true,
  summary,
  preview,
  onOpen,
  onApply,
  className,
}: ArtifactCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(preview).catch(() => undefined);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article
      className={['sfnxt-artifact', className].filter(Boolean).join(' ')}
      aria-label={title}
    >
      <div className="sfnxt-artifact__head">
        <div className="sfnxt-artifact__title-wrap">
          {kind === 'soql' || kind === 'patch' ? (
            <FileCode2 size={16} aria-hidden="true" />
          ) : (
            <FileText size={16} aria-hidden="true" />
          )}
          <div>
            <h3 className="sfnxt-artifact__title">{title}</h3>
            <div className="sfnxt-artifact__summary">{summary}</div>
          </div>
        </div>
        <div className="sfnxt-artifact__badges">
          <Badge tone="neutral" size="sm">{kind.toUpperCase()} · {version}</Badge>
          {verified ? <Badge tone="success" size="sm">Verified</Badge> : null}
        </div>
      </div>

      <pre className="sfnxt-artifact__preview">
        <code>{preview}</code>
      </pre>

      <div className="sfnxt-artifact__foot">
        <Button
          variant="ghost"
          size="xs"
          icon={copied ? <Check size={12} /> : <Copy size={12} />}
          onClick={handleCopy}
        >
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <div className="sfnxt-artifact__cta">
          {onOpen ? (
            <Button variant="secondary" size="xs" iconRight={<ExternalLink size={12} />} onClick={onOpen}>
              Open canvas
            </Button>
          ) : null}
          {onApply ? (
            <Button variant="primary" size="xs" onClick={onApply}>
              Apply artifact
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/* ==========================================================================
   10. HumanEscalationCard (Low-Confidence / Policy-Ambiguity Escalation)
   ========================================================================== */
export interface HumanEscalationCardProps {
  agentName: string;
  reason: string;
  detail: string;
  confidencePct: number;
  slaRemaining: string;
  attemptedSteps?: string[];
  onDismiss?: () => void;
  onGuide?: (guidance: string) => void;
  onTakeOver?: () => void;
  footerExtra?: ReactNode;
  className?: string;
}

export function HumanEscalationCard({
  agentName,
  reason,
  detail,
  confidencePct,
  slaRemaining,
  attemptedSteps = [],
  onDismiss,
  onGuide,
  onTakeOver,
  footerExtra,
  className,
}: HumanEscalationCardProps) {
  const [guidance, setGuidance] = useState('');
  const [state, setState] = useState<'open' | 'guided' | 'taken-over' | 'dismissed'>('open');

  return (
    <section
      className={['sfnxt-escalation', className].filter(Boolean).join(' ')}
      data-state={state}
      role="region"
      aria-label={`Human escalation from ${agentName}`}
    >
      <div className="sfnxt-escalation__head">
        <div className="sfnxt-escalation__title-wrap">
          <AlertTriangle size={16} className="sfnxt-escalation__icon" aria-hidden="true" />
          <div>
            <h3 className="sfnxt-escalation__title">{reason}</h3>
            <div className="sfnxt-escalation__sub">
              Escalated by <strong>{agentName}</strong> · SLA {slaRemaining}
            </div>
          </div>
        </div>
        <Badge tone={confidencePct < 60 ? 'risk' : 'warning'} size="sm">
          {confidencePct}% confidence
        </Badge>
      </div>

      <p className="sfnxt-escalation__detail">{detail}</p>

      {attemptedSteps.length > 0 ? (
        <ul className="sfnxt-escalation__steps">
          {attemptedSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      ) : null}

      {state === 'open' ? (
        <div className="sfnxt-escalation__controls">
          <input
            type="text"
            className="sfnxt-escalation__input"
            placeholder="Optional steering note for the agent..."
            aria-label="Steering note for agent"
            value={guidance}
            onChange={(e) => setGuidance(e.target.value)}
          />
          <div className="sfnxt-escalation__actions">
            {footerExtra}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setState('dismissed');
                onDismiss?.();
              }}
            >
              Dismiss
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setState('guided');
                onGuide?.(guidance || 'Proceed with conservative policy default.');
              }}
            >
              Send guidance
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<UserCheck size={14} />}
              onClick={() => {
                setState('taken-over');
                onTakeOver?.();
              }}
            >
              Take over session
            </Button>
          </div>
        </div>
      ) : (
        <div className="sfnxt-escalation__resolved" role="status">
          {state === 'taken-over'
            ? 'Human operator took ownership of this session.'
            : state === 'guided'
              ? `Guidance delivered to ${agentName}. Agent resuming.`
              : 'Escalation dismissed and archived to audit log.'}
        </div>
      )}
    </section>
  );
}
