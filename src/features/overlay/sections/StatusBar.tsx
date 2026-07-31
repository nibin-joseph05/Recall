import { AIStatus } from '../../../types';
import { StatusIndicator } from '../../../components/shared/StatusIndicator';
import { useAppStore } from '../../../stores/appStore';

interface StatusBarProps {
  aiStatus: AIStatus;
}

export function StatusBar({ aiStatus }: StatusBarProps) {
  const isRecording = useAppStore((s) => s.isRecording);

  const aiVariant = (() => {
    switch (aiStatus) {
      case AIStatus.Processing: return 'warning' as const;
      case AIStatus.Ready:      return 'active' as const;
      case AIStatus.Error:      return 'error' as const;
      default:                  return 'idle' as const;
    }
  })();

  const aiLabel = (() => {
    switch (aiStatus) {
      case AIStatus.Processing: return 'Analyzing…';
      case AIStatus.Ready:      return 'AI Ready';
      case AIStatus.Error:      return 'AI Error';
      default:                  return 'AI Idle';
    }
  })();

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--space-2) var(--space-3)',
        borderTop: '1px solid var(--color-border-subtle)',
        flexShrink: 0,
      }}
    >
      <StatusIndicator
        variant={isRecording ? 'active' : 'idle'}
        label={isRecording ? 'Recording' : 'Idle'}
        pulse={isRecording}
      />

      <StatusIndicator variant={aiVariant} label={aiLabel} />
    </div>
  );
}
