import { useState } from 'react';
import { AIStatus } from '../../types';
import { useMeetingStore } from '../../stores/meetingStore';
import { useAppStore } from '../../stores/appStore';
import { useAudio } from '../audio/useAudio';
import { useAI } from '../ai/useAI';
import { useSettingsStore } from '../settings/settingsStore';
import { WindowControls } from '../window/WindowControls';
import { SettingsPanel } from '../settings/SettingsPanel';
import { SuggestedResponseSection } from './sections/SuggestedResponseSection';
import { KeyPointsSection } from './sections/KeyPointsSection';
import { ActionItemsSection } from './sections/ActionItemsSection';
import { NotesSection } from './sections/NotesSection';
import { StatusBar } from './sections/StatusBar';
import { TranscriptView } from '../transcription/TranscriptView';
import { useTranscription } from '../transcription/useTranscription';
import { IconButton } from '../../components/shared/IconButton';
import { LogPanel } from '../../components/shared/LogPanel';
import { logger } from '../../services/logger';

export function OverlayLayout() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const { isRecording, start: startAudio, stop: stopAudio, activeSource } = useAudio();
  const { segments, start: startTranscription, stop: stopTranscription } = useTranscription();
  const { status: aiStatus, analyze } = useAI();
  const { currentTopic, suggestedResponse, keyPoints, actionItems, importantNotes } = useMeetingStore();
  const { showTranscript, overlayOpacity } = useSettingsStore();
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);

  const handleSettingsToggle = () => {
    setIsSettingsOpen((prev) => {
      setSettingsOpen(!prev);
      return !prev;
    });
  };

  const handleRecordToggle = async () => {
    if (isRecording) {
      logger.system('User stopped recording');
      stopAudio();
      stopTranscription();
    } else {
      logger.system('User started recording');
      await startAudio(activeSource ?? undefined);
      startTranscription();
    }
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        opacity: Math.min(overlayOpacity, 1.0),
      }}
    >
      <div
        className="glass"
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)',
          ...(overlayOpacity > 1.0 ? { background: `hsla(220, 20%, 8%, ${0.85 + (overlayOpacity - 1.0) * 0.3})` } : {})
        }}
      >
        <WindowControls
          onSettingsToggle={handleSettingsToggle}
          isSettingsOpen={isSettingsOpen}
        />

        <div style={{ height: '1px', background: 'var(--color-border-subtle)', flexShrink: 0 }} />

        {isSettingsOpen && (
          <div
            style={{
              borderBottom: '1px solid var(--color-border-subtle)',
              flexShrink: 0,
            }}
          >
            <SettingsPanel />
          </div>
        )}

        {isLogOpen && (
          <div
            style={{
              height: '220px',
              flexShrink: 0,
              borderBottom: '1px solid var(--color-border-subtle)',
              overflow: 'hidden',
            }}
          >
            <LogPanel />
          </div>
        )}

        <div
          style={{
            padding: 'var(--space-3)',
            borderBottom: '1px solid var(--color-border-subtle)',
            flexShrink: 0,
          }}
        >
          <SuggestedResponseSection response={suggestedResponse} topic={currentTopic} />
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)',
            padding: 'var(--space-3)',
          }}
        >

          <div style={{ height: '1px', background: 'var(--color-border-subtle)' }} />

          <KeyPointsSection keyPoints={keyPoints} />

          <div style={{ height: '1px', background: 'var(--color-border-subtle)' }} />

          <ActionItemsSection actionItems={actionItems} />

          <div style={{ height: '1px', background: 'var(--color-border-subtle)' }} />

          <NotesSection notes={importantNotes} />

          {showTranscript && (
            <>
              <div style={{ height: '1px', background: 'var(--color-border-subtle)' }} />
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
                  Transcript
                </span>
                <TranscriptView segments={segments} />
              </div>
            </>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-3)',
            borderTop: '1px solid var(--color-border-subtle)',
            flexShrink: 0,
          }}
        >
          <button
            id="btn-record-toggle"
            onClick={handleRecordToggle}
            style={{
              flex: 1,
              padding: 'var(--space-2)',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: isRecording ? 'var(--color-recording-dim)' : 'var(--color-accent-dim)',
              color: isRecording ? 'var(--color-recording)' : 'var(--color-accent)',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--font-size-xs)',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background var(--transition-fast), color var(--transition-fast)',
              letterSpacing: '0.04em',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-2)',
            }}
          >
            {isRecording && (
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: 'var(--color-recording)',
                  animation: 'pulse-dot 1s infinite',
                  flexShrink: 0,
                }}
              />
            )}
            {isRecording ? `Stop  ·  ${segments.length} segments` : 'Record'}
          </button>

          <IconButton
            id="btn-analyze"
            label="Run AI Analysis"
            variant="filled"
            onClick={analyze}
            disabled={aiStatus === AIStatus.Processing}
            style={{
              background: aiStatus === AIStatus.Processing ? 'var(--color-warning-dim)' : 'var(--color-bg-elevated)',
              color: aiStatus === AIStatus.Processing ? 'var(--color-warning)' : 'var(--color-text-secondary)',
            }}
          >
            ✦
          </IconButton>

          <IconButton
            id="btn-log-toggle"
            label={isLogOpen ? 'Hide Logs' : 'Show Logs'}
            variant="filled"
            onClick={() => setIsLogOpen((p) => !p)}
            style={{
              background: isLogOpen ? 'rgba(56,189,248,0.15)' : 'var(--color-bg-elevated)',
              color: isLogOpen ? '#38bdf8' : 'var(--color-text-secondary)',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.04em',
            }}
          >
            ▶_
          </IconButton>
        </div>

        <StatusBar aiStatus={aiStatus} />
      </div>
    </div>
  );
}
