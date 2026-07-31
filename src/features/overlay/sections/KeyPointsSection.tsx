import type { KeyPoint } from '../../../types';
import { EmptyState } from '../../../components/shared/EmptyState';

interface KeyPointsSectionProps {
  keyPoints: KeyPoint[];
}

export function KeyPointsSection({ keyPoints }: KeyPointsSectionProps) {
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
        Key Points
      </span>
      {keyPoints.length > 0 ? (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {keyPoints.map((point) => (
            <li
              key={point.id}
              style={{
                display: 'flex',
                gap: 'var(--space-2)',
                alignItems: 'flex-start',
                fontSize: 'var(--font-size-sm)',
                color: 'var(--color-text-secondary)',
                lineHeight: 1.5,
                animation: 'slideInRight var(--transition-base) both',
              }}
            >
              <span style={{ color: 'var(--color-accent)', flexShrink: 0, marginTop: '2px' }}>▸</span>
              {point.text}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="💡" message="Key points will appear here…" />
      )}
    </div>
  );
}
