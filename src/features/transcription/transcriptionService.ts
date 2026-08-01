import type { TranscriptSegment } from '../../types';
import { speechEngine } from './speechEngine';
import { aiService } from '../ai/aiService';
import { logger } from '../../services/logger';

type SegmentCallback = (segment: TranscriptSegment) => void;

function generateId(): string {
  return `seg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export class TranscriptionService {
  private listeners: SegmentCallback[] = [];
  private isRunning = false;
  private unsubscribe: (() => void) | null = null;

  onSegment(callback: SegmentCallback): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  start(): void {
    if (this.isRunning) {
      logger.system('TranscriptionService: already running, ignoring start()');
      return;
    }
    this.isRunning = true;
    logger.system('TranscriptionService: started — listening for speech segments');
    this.unsubscribe = speechEngine.onSegment((segment) => {
      logger.transcription(`Segment forwarded to AI context (${segment.speaker ?? 'unknown'}): "${segment.text}"`, segment.speaker);
      this.listeners.forEach((cb) => cb(segment));
      aiService.addTranscriptSegment(segment);
    });
  }

  stop(): void {
    this.isRunning = false;
    this.unsubscribe?.();
    this.unsubscribe = null;
    logger.system('TranscriptionService: stopped');
  }

  isTranscribing(): boolean {
    return this.isRunning;
  }

  processAudioData(_audioData: Float32Array): void {}

  emit(text: string, speaker?: string): void {
    const segment: TranscriptSegment = {
      id: generateId(),
      text,
      timestamp: Date.now(),
      speaker,
      confidence: 1.0,
    };
    logger.transcription(`[emit] Segment from ${speaker ?? 'unknown'}: "${text}"`, speaker);
    this.listeners.forEach((cb) => cb(segment));
    aiService.addTranscriptSegment(segment);
  }
}

export const transcriptionService = new TranscriptionService();
