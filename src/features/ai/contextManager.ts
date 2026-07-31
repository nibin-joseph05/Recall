import type { TranscriptSegment } from '../../types';

const MAX_CONTEXT_SEGMENTS = 100;

export class ContextManager {
  private segments: TranscriptSegment[] = [];
  private meetingStartTime: number = Date.now();
  private lastAnalyzedSegmentId: string | null = null;

  addSegment(segment: TranscriptSegment): void {
    this.segments.push(segment);
    if (this.segments.length > MAX_CONTEXT_SEGMENTS) {
      this.segments.shift();
    }
  }

  getRecentSegments(count: number = 20): TranscriptSegment[] {
    return this.segments.slice(-count);
  }

  getAllSegments(): TranscriptSegment[] {
    return [...this.segments];
  }

  getTranscriptText(segmentCount?: number): string {
    const segments = segmentCount
      ? this.getRecentSegments(segmentCount)
      : this.getAllSegments();
    return segments.map((s) => s.text).join(' ');
  }

  getMeetingDurationMs(): number {
    return Date.now() - this.meetingStartTime;
  }

  hasNewSegments(): boolean {
    if (this.segments.length === 0) return false;
    return this.segments[this.segments.length - 1].id !== this.lastAnalyzedSegmentId;
  }

  markSegmentsAnalyzed(): void {
    if (this.segments.length > 0) {
      this.lastAnalyzedSegmentId = this.segments[this.segments.length - 1].id;
    }
  }

  reset(): void {
    this.segments = [];
    this.meetingStartTime = Date.now();
    this.lastAnalyzedSegmentId = null;
  }
}
