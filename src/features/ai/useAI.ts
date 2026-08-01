import { useState, useCallback, useEffect, useRef } from 'react';
import type { MeetingInsights } from '../../types';
import { AIStatus } from '../../types';
import { aiService } from './aiService';
import { useMeetingStore } from '../../stores/meetingStore';
import { useAppStore } from '../../stores/appStore';
import { transcriptionService } from '../transcription/transcriptionService';
import { logger } from '../../services/logger';

const SPEECH_DEBOUNCE_MS = 1500;

interface UseAIReturn {
  status: AIStatus;
  error: string | null;
  analyze: () => Promise<void>;
}

export function useAI(): UseAIReturn {
  const [status, setStatus] = useState<AIStatus>(AIStatus.Idle);
  const [error, setError] = useState<string | null>(null);
  const setMeetingData = useMeetingStore((s) => s.setMeetingData);
  const isRecording = useAppStore((s) => s.isRecording);
  const isAnalyzing = useRef(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const analyze = useCallback(async () => {
    if (isAnalyzing.current) {
      logger.ai('Already analyzing — skipping duplicate call');
      return;
    }
    isAnalyzing.current = true;
    setStatus(AIStatus.Processing);
    setError(null);

    try {
      const insights: MeetingInsights | null = await aiService.analyzeTranscript();
      if (insights) {
        setMeetingData(insights);
        logger.ai(`Answer ready — topic: "${insights.currentTopic}"`);
      } else {
        logger.ai('No new content to analyze');
      }
      setStatus(AIStatus.Ready);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI analysis failed';
      logger.error(`useAI analyze failed: ${message}`, 'useAI');
      setError(message);
      setStatus(AIStatus.Error);
    } finally {
      isAnalyzing.current = false;
    }
  }, [setMeetingData]);

  useEffect(() => {
    if (!isRecording) return;

    logger.ai(`Listening for transcript segments (debounce: ${SPEECH_DEBOUNCE_MS}ms)`);

    const unsub = transcriptionService.onSegment(() => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        logger.ai('Debounce fired — generating answer');
        void analyze();
      }, SPEECH_DEBOUNCE_MS);
    });

    return () => {
      unsub();
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
        debounceTimer.current = null;
      }
    };
  }, [isRecording, analyze]);

  useEffect(() => {
    if (!isRecording) {
      setStatus(AIStatus.Idle);
      logger.ai('AI stopped — not recording');
      return;
    }

    const intervalId = setInterval(() => {
      logger.ai('Fallback tick — triggering analysis');
      void analyze();
    }, 90_000);

    return () => clearInterval(intervalId);
  }, [isRecording, analyze]);

  return { status, error, analyze };
}
