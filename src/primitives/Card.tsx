import type { HTMLAttributes } from 'react';
import type { AgentColor } from '../contracts';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'raised' | 'glass' | 'interactive';
  agentColor?: AgentColor;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
  variant = 'default',
  agentColor,
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      {...rest}
      data-variant={variant}
      data-padding={padding}
      data-agent-color={agentColor}
      className={['sf-card', className].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}
