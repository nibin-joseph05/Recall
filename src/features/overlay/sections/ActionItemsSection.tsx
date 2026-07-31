import type { ActionItem } from '../../../types';
import { EmptyState } from '../../../components/shared/EmptyState';
import { Badge } from '../../../components/shared/Badge';

interface ActionItemsSectionProps {
  actionItems: ActionItem[];
}

export function ActionItemsSection({ actionItems }: ActionItemsSectionProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <span
          style={{
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Action Items
        </span>
        {actionItems.length > 0 && (
          <Badge variant="accent">{actionItems.length}</Badge>
        )}
      </div>
      {actionItems.length > 0 ? (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {actionItems.map((item) => (
            <li
              key={item.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                padding: 'var(--space-2)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-bg-elevated)',
                border: '1px solid var(--color-border-subtle)',
                animation: 'fadeIn var(--transition-base) both',
              }}
            >
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)', lineHeight: 1.4 }}>
                {item.text}
              </span>
              {item.assignee && (
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-accent)' }}>
                  → {item.assignee}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="✅" message="No action items yet…" />
      )}
    </div>
  );
}
