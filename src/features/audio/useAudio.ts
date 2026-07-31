import { useCallback, useState } from 'react';
import { AudioSource } from '../../types';
import { audioManager } from './audioManager';
import { useAppStore } from '../../stores/appStore';

interface UseAudioReturn {
  isRecording: boolean;
  activeSource: AudioSource | null;
  error: string | null;
  start: (source?: AudioSource) => Promise<void>;
  stop: () => void;
}

export function useAudio(): UseAudioReturn {
  const [activeSource, setActiveSource] = useState<AudioSource | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isRecording = useAppStore((s) => s.isRecording);
  const setRecording = useAppStore((s) => s.setRecording);

  const start = useCallback(async (source: AudioSource = AudioSource.Microphone) => {
    setError(null);
    try {
      await audioManager.start(source, (_data) => {
      });
      setActiveSource(source);
      setRecording(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start recording';
      setError(message);
      setRecording(false);
    }
  }, [setRecording]);

  const stop = useCallback(() => {
    audioManager.stop();
    setActiveSource(null);
    setRecording(false);
  }, [setRecording]);

  return { isRecording, activeSource, error, start, stop };
}
