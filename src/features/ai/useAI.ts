import { useState, useCallback, useEffect, useRef } from 'react';
import type { MeetingInsights } from '../../types';
import { AIStatus } from '../../types';
import { aiService } from './aiService';
import { useMeetingStore } from '../../stores/meetingStore';
import { useSettingsStore } from '../settings/settingsStore';
import { useAppStore } from '../../stores/appStore';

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
    if (isAnalyzing.current) return;
    isAnalyzing.current = true;
    setStatus(AIStatus.Processing);
    setError(null);

    try {
      const insights: MeetingInsights | null = await aiService.analyzeTranscript();
      if (insights) {
        setMeetingData(insights);
      }
      setStatus(AIStatus.Ready);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI analysis failed';
      setError(message);
      setStatus(AIStatus.Error);
    } finally {
      isAnalyzing.current = false;
    }
  }, [setMeetingData]);

  useEffect(() => {
    if (!isRecording) {
      setStatus(AIStatus.Idle);
      return;
    }

    const intervalId = setInterval(() => {
      void analyze();
    }, aiAnalysisIntervalMs);

    return () => clearInterval(intervalId);
  }, [isRecording, aiAnalysisIntervalMs, analyze]);

  return { status, error, analyze };
}
