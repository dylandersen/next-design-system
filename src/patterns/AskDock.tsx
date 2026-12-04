import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp, ChevronDown } from 'lucide-react';
import type { AgentIdentity } from '../contracts';
import { AgentPicture, Chip } from '../parts';

export interface AskDockProps {
  agents: AgentIdentity[];
  selectedAgentId?: string;
  onSelectAgent?: (id: string) => void;
  quickPrompts?: string[];
  placeholder?: string;
  onSubmit?: (prompt: string, agentId: string) => void;
  className?: string;
}

export function AskDock({
  agents,
  selectedAgentId,
  onSelectAgent,
  quickPrompts,
  placeholder = 'Ask a Salesforce agent...',
  onSubmit,
  className,
}: AskDockProps) {
  const [internalAgentId, setInternalAgentId] = useState<string>(
    selectedAgentId ?? agents[0]?.id ?? ''
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const activeAgentId = selectedAgentId ?? internalAgentId;
  const activeAgent =
    agents.find((agent) => agent.id === activeAgentId) ?? agents[0];

  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const handleChooseAgent = (id: string) => {
    setInternalAgentId(id);
    onSelectAgent?.(id);
    setMenuOpen(false);
    inputRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || !activeAgent) return;
    onSubmit?.(trimmed, activeAgent.id);
    setValue('');
  };

  const handleQuickPrompt = (prompt: string) => {
    if (!activeAgent) return;
    onSubmit?.(prompt, activeAgent.id);
    setValue('');
  };

  return (
    <div className={['sfnxt-ask-dock', className].filter(Boolean).join(' ')}>
      <form className="sfnxt-ask-dock__bar" onSubmit={handleSubmit}>
        {activeAgent ? (
          <div className="sfnxt-ask-dock__agent-wrap">
            <button
              type="button"
              className="sfnxt-ask-dock__agent-btn"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              aria-label={`Selected agent: ${activeAgent.name}`}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <AgentPicture
                initials={activeAgent.initials}
                name={activeAgent.name}
                color={activeAgent.color}
                status={activeAgent.status}
                size={24}
                variant="orb"
              />
              <span>{activeAgent.name}</span>
              <ChevronDown size={13} strokeWidth={2} aria-hidden="true" />
            </button>

            {menuOpen ? (
              <div
                className="sfnxt-ask-dock__menu"
                role="listbox"
                aria-label="Choose Salesforce agent"
              >
                {agents.map((agent) => {
                  const isSelected = agent.id === activeAgent.id;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      data-selected={isSelected ? 'true' : 'false'}
                      className="sfnxt-ask-dock__menu-item"
                      onClick={() => handleChooseAgent(agent.id)}
                    >
                      <AgentPicture
                        initials={agent.initials}
                        name={agent.name}
                        color={agent.color}
                        status={agent.status}
                        size={28}
                        variant="orb"
                      />
                      <span className="sfnxt-ask-dock__menu-copy">
                        <span className="sfnxt-ask-dock__menu-name">
                          {agent.name}
                        </span>
                        <span className="sfnxt-ask-dock__menu-role">
                          {agent.role}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        <input
          ref={inputRef}
          type="text"
          className="sfnxt-ask-dock__input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          aria-label="Prompt"
        />

        <kbd className="sfnxt-ask-dock__kbd" aria-hidden="true">
          ⌘K
        </kbd>

        <button
          type="submit"
          className="sfnxt-ask-dock__submit"
          aria-label="Send prompt"
          disabled={!value.trim() || !activeAgent}
        >
          <ArrowUp size={16} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </form>

      {quickPrompts && quickPrompts.length > 0 ? (
        <div className="sfnxt-ask-dock__prompts" aria-label="Quick prompts">
          {quickPrompts.map((prompt) => (
            <Chip
              key={prompt}
              label={prompt}
              onClick={() => handleQuickPrompt(prompt)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
