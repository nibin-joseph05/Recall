type StatusVariant = 'idle' | 'active' | 'error' | 'warning';

interface StatusIndicatorProps {
  variant?: StatusVariant;
  label?: string;
  pulse?: boolean;
}

const colorMap: Record<StatusVariant, string> = {
  idle: 'var(--color-text-muted)',
  active: 'var(--color-success)',
  error: 'var(--color-error)',
  warning: 'var(--color-warning)',
};

export function StatusIndicator({ variant = 'idle', label, pulse = false }: StatusIndicatorProps) {
  const color = colorMap[variant];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: 'var(--font-size-xs)',
        color: 'var(--color-text-secondary)',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: color,
          boxShadow: variant !== 'idle' ? `0 0 6px ${color}` : 'none',
          animation: pulse && variant === 'active' ? 'pulse-dot 1.4s ease-in-out infinite' : 'none',
          flexShrink: 0,
        }}
      />
      {label && <span>{label}</span>}
    </span>
  );
}
