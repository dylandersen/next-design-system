import type { CSSProperties } from 'react';

export interface WordRevealProps {
  text: string;
  as?: 'p' | 'span' | 'h2' | 'h3';
  staggerMs?: number;
  className?: string;
}

/**
 * Staggered word-by-word entrance choreography (ported from next-salesforce-workspace).
 * Automatically disables animation when reduced motion is active.
 */
export function WordReveal({
  text,
  as: Tag = 'p',
  staggerMs = 28,
  className,
}: WordRevealProps) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag className={['sf-word-reveal', className].filter(Boolean).join(' ')}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="sf-word-reveal__word"
          style={{ '--sf-word-delay': `${idx * staggerMs}ms` } as CSSProperties}
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
