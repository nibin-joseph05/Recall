import { useState, useCallback, useEffect, useRef } from 'react';
import type { MeetingInsights } from '../../types';
import { AIStatus } from '../../types';
import { aiService } from './aiService';
import { useMeetingStore } from '../../stores/meetingStore';
import { useSettingsStore } from '../settings/settingsStore';
import { useAppStore } from '../../stores/appStore';
import { logger } from '../../services/logger';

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
  const aiAnalysisIntervalMs = useSettingsStore((s) => s.aiAnalysisIntervalMs);
  const isAnalyzing = useRef(false);

  const analyze = useCallback(async () => {
    if (isAnalyzing.current) {
      logger.ai('useAI: analyze() called but already analyzing, skipping');
      return;
    }
    isAnalyzing.current = true;
    setStatus(AIStatus.Processing);
    setError(null);

    try {
      const insights: MeetingInsights | null = await aiService.analyzeTranscript();
      if (insights) {
        setMeetingData(insights);
        logger.ai(`Meeting store updated — topic: "${insights.currentTopic}"`);
      } else {
        logger.ai('analyzeTranscript returned null (no new content or empty transcript)');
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
    if (!isRecording) {
      setStatus(AIStatus.Idle);
      logger.ai('AI polling stopped — not recording');
      return;
    }

    logger.ai(`AI polling started — interval: ${aiAnalysisIntervalMs}ms`);
    const intervalId = setInterval(() => {
      logger.ai('AI interval tick — triggering analysis');
      void analyze();
    }, aiAnalysisIntervalMs);

    return () => {
      clearInterval(intervalId);
      logger.ai('AI polling interval cleared');
    };
  }, [isRecording, aiAnalysisIntervalMs, analyze]);

  return { status, error, analyze };
}
