import { EmptyState } from '../../../components/shared/EmptyState';

interface SummarySectionProps {
  summary: string;
}

export function SummarySection({ summary }: SummarySectionProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
      <span
        style={{
          fontSize: 'var(--font-size-xs)',
          fontWeight: 600,
          color: 'var(--color-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
        }}
      >
        Live Summary
      </span>
      {summary ? (
        <p
          style={{
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-secondary)',
            lineHeight: 1.6,
            margin: 0,
            animation: 'fadeIn var(--transition-base) both',
          }}
        >
          {summary}
        </p>
      ) : (
        <EmptyState icon="📝" message="Summary will appear here…" />
      )}
    </div>
  );
}
