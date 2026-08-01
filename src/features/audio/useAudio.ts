import { useCallback, useState } from 'react';
import { AudioSource } from '../../types';
import { useAppStore } from '../../stores/appStore';
import { systemAudioService } from './systemAudioService';
import { logger } from '../../services/logger';
import { startCapture, stopCapture } from '../../services/tauriService';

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

  const start = useCallback(async (source: AudioSource = AudioSource.SystemAudio) => {
    setError(null);
    logger.audio(`Starting audio capture (source: ${source})`);
    try {
      const sourceStr = source === AudioSource.Microphone ? 'default_mic' : 'loopback_default';
      await startCapture(sourceStr);
      
      setActiveSource(source);
      setRecording(true);

      logger.system('Starting SystemAudioService to listen for Tauri audio_chunk events');
      await systemAudioService.start();

      logger.audio(`Audio capture started successfully (source: ${source})`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start recording';
      logger.error(`Audio capture failed to start: ${message}`, 'useAudio');
      setError(message);
      setRecording(false);
    }
  }, [setRecording]);

  const stop = useCallback(() => {
    logger.audio('Stopping audio capture');
    stopCapture().catch((err) => {
      logger.error(`Error stopping capture: ${err}`, 'useAudio');
    });
    systemAudioService.stop();
    setActiveSource(null);
    setRecording(false);
    logger.audio('Audio capture stopped');
  }, [setRecording]);

  return { isRecording, activeSource, error, start, stop };
}
