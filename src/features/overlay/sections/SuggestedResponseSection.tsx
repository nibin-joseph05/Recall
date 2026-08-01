import { useEffect, useRef, useState } from 'react';

interface SuggestedResponseSectionProps {
  response: string;
  topic: string;
}

export function SuggestedResponseSection({ response, topic }: SuggestedResponseSectionProps) {
  const prevResponseRef = useRef('');
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    if (response && response !== prevResponseRef.current) {
      prevResponseRef.current = response;
      setIsNew(true);
      const t = setTimeout(() => setIsNew(false), 1200);
      return () => clearTimeout(t);
    }
  }, [response]);

  if (!response) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        <span
          style={{
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Suggested Response
        </span>
        <div
          style={{
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-md)',
            border: '1px dashed rgba(99,102,241,0.2)',
            color: 'var(--color-text-muted)',
            fontSize: 'var(--font-size-sm)',
            textAlign: 'center',
            fontStyle: 'italic',
          }}
        >
          Listening for a question…
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Suggested Response
        </span>
        {topic && (
          <span
            style={{
              fontSize: '9px',
              fontWeight: 600,
              color: '#818cf8',
              background: 'rgba(99,102,241,0.1)',
              padding: '1px 6px',
              borderRadius: '999px',
              letterSpacing: '0.04em',
            }}
          >
            {topic}
          </span>
        )}
      </div>

      <div
        style={{
          position: 'relative',
          padding: 'var(--space-3)',
          borderRadius: 'var(--radius-md)',
          background: isNew
            ? 'linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(139,92,246,0.12) 100%)'
            : 'linear-gradient(135deg, rgba(99,102,241,0.10) 0%, rgba(139,92,246,0.06) 100%)',
          border: `1px solid ${isNew ? 'rgba(99,102,241,0.5)' : 'rgba(99,102,241,0.2)'}`,
          transition: 'background 0.4s ease, border-color 0.4s ease',
          boxShadow: isNew ? '0 0 16px rgba(99,102,241,0.2)' : 'none',
        }}
      >
        {/* Accent bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '3px',
            borderRadius: 'var(--radius-md) 0 0 var(--radius-md)',
            background: 'linear-gradient(180deg, #6366f1, #8b5cf6)',
          }}
        />

        {/* Indicator badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            marginBottom: '6px',
          }}
        >
          <span style={{ fontSize: '8px', color: '#6366f1' }}>●</span>
          <span
            style={{
              fontSize: '9px',
              fontWeight: 700,
              color: '#6366f1',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            Say this
          </span>
        </div>

        {/* The response text */}
        <p
          style={{
            margin: 0,
            fontSize: 'var(--font-size-sm)',
            lineHeight: 1.6,
            color: 'var(--color-text-primary)',
            fontWeight: 500,
            paddingLeft: '4px',
            animation: isNew ? 'fadeIn 300ms ease both' : undefined,
          }}
        >
          {response}
        </p>
      </div>
    </div>
  );
}
