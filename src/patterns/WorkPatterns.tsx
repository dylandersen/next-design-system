import { Check, Flag } from 'lucide-react';
import type { AgentColor } from '../contracts';
import { AgentOrb } from './AgentPresence';
import { PriorityGlyph } from '../parts/ContentParts';
import { DueDate } from '../primitives/DatePicker';

export interface TaskCardItem {
  id: string;
  title: string;
  priority?: 'urgent' | 'high' | 'medium' | 'low' | 'none';
  dueDate?: string;
  dueStatus?: 'normal' | 'soon' | 'overdue' | 'done';
  owner?: { initials: string; color: AgentColor; name: string };
}

export function TaskCard({ item, onClick }: { item: TaskCardItem; onClick?: () => void }) {
  return (
    <article
      className="sf-task-card"
      data-owner-color={item.owner?.color}
      onClick={onClick}
    >
      <div className="sf-task-card__top">
        <code className="sf-task-card__id">{item.id}</code>
        {item.owner ? (
          <AgentOrb initials={item.owner.initials} color={item.owner.color} size="sm" label={item.owner.name} />
        ) : null}
      </div>
      <div className="sf-task-card__title">{item.title}</div>
      <div className="sf-task-card__foot">
        {item.priority ? <PriorityGlyph priority={item.priority} showLabel={false} /> : null}
        {item.dueDate ? <DueDate date={item.dueDate} status={item.dueStatus} /> : null}
      </div>
    </article>
  );
}

export interface BoardColumn {
  id: string;
  title: string;
  items: TaskCardItem[];
}

export function Board({ columns }: { columns: BoardColumn[] }) {
  return (
    <div className="sf-board" role="region" aria-label="Work board">
      {columns.map((col) => (
        <div key={col.id} className="sf-board__col">
          <div className="sf-board__col-head">
            <span>{col.title}</span>
            <span className="sf-board__count">{col.items.length}</span>
          </div>
          <div className="sf-board__list">
            {col.items.map((item) => (
              <TaskCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export interface CheckListItem {
  id: string;
  label: string;
  done: boolean;
}

export function CheckList({
  items,
  onToggle,
}: {
  items: CheckListItem[];
  onToggle: (id: string) => void;
}) {
  return (
    <ul className="sf-checklist">
      {items.map((item) => (
        <li key={item.id} className="sf-checklist__item" data-done={item.done ? 'true' : undefined}>
          <button
            type="button"
            role="checkbox"
            aria-checked={item.done}
            className="sf-checklist__btn"
            onClick={() => onToggle(item.id)}
          >
            <span className="sf-checklist__box" aria-hidden="true">
              {item.done ? <Check size={11} /> : null}
            </span>
            <span className="sf-checklist__label">{item.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export interface MilestoneProps {
  title: string;
  targetDate: string;
  completed: number;
  total: number;
}

export function Milestone({ title, targetDate, completed, total }: MilestoneProps) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <div className="sf-milestone">
      <div className="sf-milestone__head">
        <span className="sf-milestone__title">
          <Flag size={13} aria-hidden="true" />
          {title}
        </span>
        <span className="sf-milestone__meta">
          {completed}/{total} ({pct}%) · {targetDate}
        </span>
      </div>
      <div className="sf-progress__track">
        <div className="sf-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export interface RunPhase {
  id: string;
  label: string;
  status: 'done' | 'running' | 'pending' | 'failed';
  duration?: string;
}

export function RunTimeline({ phases }: { phases: RunPhase[] }) {
  return (
    <ol className="sf-run-timeline">
      {phases.map((phase) => (
        <li key={phase.id} className="sf-run-timeline__phase" data-status={phase.status}>
          <span className="sf-run-timeline__dot" aria-hidden="true" />
          <span className="sf-run-timeline__label">{phase.label}</span>
          {phase.duration ? <span className="sf-run-timeline__dur">{phase.duration}</span> : null}
        </li>
      ))}
    </ol>
  );
}
