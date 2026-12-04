import type { KeyboardEvent } from 'react';
import type { AgentIdentity } from '../contracts';
import { AgentPicture, Chip, StatusWord } from '../parts';

export interface AgentPresenceCardProps {
  agent: AgentIdentity;
  activeTask?: string;
  lastRun?: string;
  onOpen?: () => void;
  selected?: boolean;
  className?: string;
}

export function AgentPresenceCard({
  agent,
  activeTask,
  lastRun,
  onOpen,
  selected = false,
  className,
}: AgentPresenceCardProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!onOpen) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen();
    }
  };

  return (
    <article
      className={['sfnxt-presence-card', className].filter(Boolean).join(' ')}
      data-agent-color={agent.color}
      data-interactive={onOpen ? 'true' : 'false'}
      data-selected={selected ? 'true' : 'false'}
      role={onOpen ? 'button' : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={onOpen ? handleKeyDown : undefined}
    >
      <div className="sfnxt-presence-card__head">
        <div className="sfnxt-presence-card__identity">
          <AgentPicture
            initials={agent.initials}
            name={agent.name}
            color={agent.color}
            status={agent.status}
            size={40}
            variant="swatch"
          />
          <div className="sfnxt-presence-card__names">
            <h3 className="sfnxt-presence-card__name">{agent.name}</h3>
            <span className="sfnxt-presence-card__role">{agent.role}</span>
          </div>
        </div>
        <StatusWord status={agent.status} size="sm" />
      </div>

      {activeTask ? (
        <p className="sfnxt-presence-card__task">{activeTask}</p>
      ) : null}

      {(agent.channels && agent.channels.length > 0) || agent.model || lastRun ? (
        <div className="sfnxt-presence-card__foot">
          <div className="sfnxt-presence-card__channels">
            {agent.channels?.map((channel) => (
              <Chip key={channel} label={channel} />
            ))}
          </div>
          <div className="sfnxt-presence-card__meta">
            {agent.model ? (
              <span className="sfnxt-presence-card__model">{agent.model}</span>
            ) : null}
            {lastRun ? <span>{lastRun}</span> : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}
