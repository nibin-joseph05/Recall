import { AudioSource } from '../../types';
import { useSettingsStore } from './settingsStore';

export function SettingsPanel() {
  const { audioSource, overlayOpacity, showTranscript, setAudioSource, setOverlayOpacity, setShowTranscript } =
    useSettingsStore();

  return (
    <div
      style={{
        padding: 'var(--space-3)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
        animation: 'fadeIn var(--transition-base) both',
      }}
    >
      <h3
        style={{
          fontSize: 'var(--font-size-xs)',
          fontWeight: 600,
          color: 'var(--color-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          margin: 0,
        }}
      >
        Settings
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            Audio Source
          </span>
          <select
            id="settings-audio-source"
            value={audioSource}
            onChange={(e) => setAudioSource(e.target.value as AudioSource)}
            style={{
              padding: 'var(--space-2)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-bg-elevated)',
              color: 'var(--color-text-primary)',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--font-size-sm)',
              cursor: 'pointer',
            }}
          >
            <option value={AudioSource.Microphone}>Microphone</option>
            <option value={AudioSource.SystemAudio}>System Audio (coming soon)</option>
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            Opacity — {Math.round(overlayOpacity * 100)}%
          </span>
          <input
            id="settings-opacity"
            type="range"
            min={0.3}
            max={1.5}
            step={0.05}
            value={overlayOpacity}
            onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
            style={{ accentColor: 'var(--color-accent)', cursor: 'pointer' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
          }}
        >
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
            Show Live Transcript
          </span>
          <input
            id="settings-show-transcript"
            type="checkbox"
            checked={showTranscript}
            onChange={(e) => setShowTranscript(e.target.checked)}
            style={{ accentColor: 'var(--color-accent)', cursor: 'pointer', width: '14px', height: '14px' }}
          />
        </label>
      </div>
    </div>
  );
}
