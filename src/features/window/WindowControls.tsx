import { IconButton } from '../../components/shared/IconButton';
import { startDrag, minimize, close } from './windowService';

interface WindowControlsProps {
  onSettingsToggle: () => void;
  isSettingsOpen: boolean;
}

export function WindowControls({ onSettingsToggle, isSettingsOpen }: WindowControlsProps) {
  return (
    <div
      id="window-titlebar"
      onMouseDown={() => startDrag()}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--space-2) var(--space-3)',
        cursor: 'grab',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <div
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--color-accent)',
            boxShadow: '0 0 6px var(--color-accent)',
          }}
        />
        <span
          style={{
            fontSize: 'var(--font-size-xs)',
            fontWeight: 700,
            color: 'var(--color-text-muted)',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          Recall
        </span>
      </div>

      <div
        style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <IconButton
          id="btn-settings"
          label="Settings"
          size="sm"
          variant={isSettingsOpen ? 'filled' : 'ghost'}
          onClick={onSettingsToggle}
        >
          ⚙
        </IconButton>
        <IconButton
          id="btn-minimize"
          label="Minimize"
          size="sm"
          onClick={() => minimize()}
        >
          −
        </IconButton>
        <IconButton
          id="btn-close"
          label="Close"
          size="sm"
          danger
          onClick={() => close()}
        >
          ×
        </IconButton>
      </div>
    </div>
  );
}
