import { EmptyState } from '../../../components/shared/EmptyState';

interface TopicSectionProps {
  topic: string;
}

export function TopicSection({ topic }: TopicSectionProps) {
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
        Current Topic
      </span>
      {topic ? (
        <p
          style={{
            fontSize: 'var(--font-size-sm)',
            fontWeight: 500,
            color: 'var(--color-accent)',
            lineHeight: 1.4,
            margin: 0,
            animation: 'fadeIn var(--transition-base) both',
          }}
        >
          {topic}
        </p>
      ) : (
        <EmptyState icon="💬" message="Listening for topic…" />
      )}
    </div>
  );
}
