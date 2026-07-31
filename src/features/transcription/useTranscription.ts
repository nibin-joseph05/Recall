import { useCallback, useEffect, useState } from 'react';
import type { TranscriptSegment } from '../../types';
import { transcriptionService } from './transcriptionService';

interface UseTranscriptionReturn {
  segments: TranscriptSegment[];
  isTranscribing: boolean;
  start: () => void;
  stop: () => void;
  clear: () => void;
}

export function useTranscription(): UseTranscriptionReturn {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [isTranscribing, setIsTranscribing] = useState(false);

  useEffect(() => {
    const unsubscribe = transcriptionService.onSegment((segment) => {
      setSegments((prev) => [...prev, segment]);
    });
    return unsubscribe;
  }, []);

  const start = useCallback(() => {
    transcriptionService.start();
    setIsTranscribing(true);
  }, []);

  const stop = useCallback(() => {
    transcriptionService.stop();
    setIsTranscribing(false);
  }, []);

  const clear = useCallback(() => {
    setSegments([]);
  }, []);

  return { segments, isTranscribing, start, stop, clear };
}
