import type { ImportantNote } from '../../../types';
import { EmptyState } from '../../../components/shared/EmptyState';
import { Badge } from '../../../components/shared/Badge';

interface NotesSectionProps {
  notes: ImportantNote[];
}

const categoryConfig: Record<ImportantNote['category'], { label: string; variant: 'accent' | 'warning' | 'default' }> = {
  decision: { label: 'Decision', variant: 'accent' },
  reminder: { label: 'Reminder', variant: 'warning' },
  general: { label: 'Note', variant: 'default' },
};

export function NotesSection({ notes }: NotesSectionProps) {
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
        Important Notes
      </span>
      {notes.length > 0 ? (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {notes.map((note) => {
            const { label, variant } = categoryConfig[note.category];
            return (
              <li
                key={note.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-1)',
                  animation: 'fadeIn var(--transition-base) both',
                }}
              >
                <Badge variant={variant}>{label}</Badge>
                <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  {note.text}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon="📌" message="Decisions & reminders will appear here…" />
      )}
    </div>
  );
}
