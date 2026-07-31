import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  message: string;
  subtext?: string;
}

export function EmptyState({ icon, message, subtext }: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-2)',
        padding: 'var(--space-4) var(--space-3)',
        color: 'var(--color-text-muted)',
        textAlign: 'center',
      }}
    >
      <span style={{ fontSize: '20px', opacity: 0.5 }}>{icon}</span>
      <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 500 }}>{message}</span>
      {subtext && (
        <span style={{ fontSize: 'var(--font-size-xs)', opacity: 0.7 }}>{subtext}</span>
      )}
    </div>
  );
}
