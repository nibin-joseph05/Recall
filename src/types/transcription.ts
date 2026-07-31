export interface TranscriptSegment {
  id: string;
  text: string;
  timestamp: number;
  speaker?: string;
  confidence: number;
}

export interface TranscriptionState {
  isTranscribing: boolean;
  segments: TranscriptSegment[];
  error: string | null;
}
