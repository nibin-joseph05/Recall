import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { useState } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
  variant?: 'ghost' | 'filled';
  size?: 'sm' | 'md';
  danger?: boolean;
  style?: CSSProperties;
}

export function IconButton({
  label,
  children,
  variant = 'ghost',
  size = 'md',
  danger = false,
  style,
  ...props
}: IconButtonProps) {
  const [hovered, setHovered] = useState(false);

  const dim = size === 'sm' ? '24px' : '30px';
  const iconSize = size === 'sm' ? '12px' : '14px';

  const baseColor = danger ? 'var(--color-error)' : 'var(--color-text-secondary)';
  const hoverBg = danger ? 'var(--color-error-dim)' : 'var(--color-bg-elevated)';
  const hoverColor = danger ? 'var(--color-error)' : 'var(--color-text-primary)';

  return (
    <button
      aria-label={label}
      title={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: dim,
        height: dim,
        borderRadius: 'var(--radius-sm)',
        border: 'none',
        background: hovered
          ? hoverBg
          : variant === 'filled'
          ? 'var(--color-bg-elevated)'
          : 'transparent',
        color: hovered ? hoverColor : baseColor,
        cursor: 'pointer',
        transition: 'background var(--transition-fast), color var(--transition-fast)',
        fontSize: iconSize,
        flexShrink: 0,
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
}
