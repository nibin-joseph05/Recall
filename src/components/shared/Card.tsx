import type { ReactNode, CSSProperties } from 'react';

interface CardProps {
  children: ReactNode;
  title?: string;
  style?: CSSProperties;
  className?: string;
}

export function Card({ children, title, style, className }: CardProps) {
  return (
    <div
      className={className}
      style={{
        borderRadius: 'var(--radius-md)',
        background: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border-subtle)',
        overflow: 'hidden',
        ...style,
      }}
    >
      {title && (
        <div
          style={{
            padding: 'var(--space-2) var(--space-3)',
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            borderBottom: '1px solid var(--color-border-subtle)',
          }}
        >
          {title}
        </div>
      )}
      <div style={{ padding: 'var(--space-3)' }}>{children}</div>
    </div>
  );
}
