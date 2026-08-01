import { useEffect, useRef } from 'react';
import type { TranscriptSegment } from '../../types';

interface TranscriptViewProps {
  segments: TranscriptSegment[];
}

export function TranscriptView({ segments }: TranscriptViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [segments]);

  if (segments.length === 0) {
    return (
      <div
        style={{
          padding: 'var(--space-3)',
          color: 'var(--color-text-muted)',
          fontSize: 'var(--font-size-sm)',
          textAlign: 'center',
        }}
      >
        Transcript will appear here…
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        maxHeight: '120px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
        padding: 'var(--space-2)',
      }}
    >
      {segments.map((segment) => (
        <div
          key={segment.id}
          style={{
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-primary)',
            lineHeight: 1.5,
            animation: 'fadeIn 200ms ease both',
          }}
        >
          {segment.speaker && (
            <span
              style={{
                fontSize: 'var(--font-size-xs)',
                color: 'var(--color-accent)',
                fontWeight: 600,
                marginRight: '6px',
              }}
            >
              {segment.speaker}:
            </span>
          )}
          {segment.text}
        </div>
      ))}
    </div>
  );
}
