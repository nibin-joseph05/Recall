import type { ReactNode, CSSProperties } from 'react';

type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'error';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  style?: CSSProperties;
}

const variantStyles: Record<BadgeVariant, CSSProperties> = {
  default: { background: 'var(--color-bg-elevated)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' },
  accent: { background: 'var(--color-accent-dim)', color: 'var(--color-accent)', border: '1px solid hsla(210,100%,60%,0.2)' },
  success: { background: 'var(--color-success-dim)', color: 'var(--color-success)', border: '1px solid hsla(152,70%,50%,0.2)' },
  warning: { background: 'var(--color-warning-dim)', color: 'var(--color-warning)', border: '1px solid hsla(38,95%,60%,0.2)' },
  error: { background: 'var(--color-error-dim)', color: 'var(--color-error)', border: '1px solid hsla(0,85%,60%,0.2)' },
};

export function Badge({ children, variant = 'default', style }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '2px 8px',
        borderRadius: 'var(--radius-full)',
        fontSize: 'var(--font-size-xs)',
        fontWeight: 500,
        letterSpacing: '0.02em',
        ...variantStyles[variant],
        ...style,
      }}
    >
      {children}
    </span>
  );
}
