import type { TranscriptSegment } from '../../types';

type SegmentCallback = (segment: TranscriptSegment) => void;

function generateId(): string {
  return `seg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export class TranscriptionService {
  private listeners: SegmentCallback[] = [];
  private isRunning = false;

  onSegment(callback: SegmentCallback): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  start(): void {
    this.isRunning = true;
  }

  stop(): void {
    this.isRunning = false;
  }

  isTranscribing(): boolean {
    return this.isRunning;
  }

  processAudioData(_audioData: Float32Array): void {
  }

  emit(text: string, speaker?: string): void {
    const segment: TranscriptSegment = {
      id: generateId(),
      text,
      timestamp: Date.now(),
      speaker,
      confidence: 1.0,
    };
    this.listeners.forEach((cb) => cb(segment));
  }
}

export const transcriptionService = new TranscriptionService();
