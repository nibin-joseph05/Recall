import type { TranscriptSegment } from '../../types';

type SegmentCallback = (segment: TranscriptSegment) => void;

function generateId(): string {
  return `seg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function getSR(): (new () => unknown) | null {
  const w = window as unknown as Record<string, unknown>;
  return (w['SpeechRecognition'] ?? w['webkitSpeechRecognition'] ?? null) as (new () => unknown) | null;
}

type SR = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onresult: ((event: unknown) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
  results: unknown[];
};

function buildRecognition(Ctor: new () => unknown): SR {
  const r = new Ctor() as SR;
  r.continuous = true;
  r.interimResults = false;
  r.lang = 'en-US';
  r.maxAlternatives = 1;
  return r;
}

export class SpeechEngine {
  private recognition: SR | null = null;
  private listeners: SegmentCallback[] = [];
  private running = false;

  isSupported(): boolean {
    return getSR() !== null;
  }

  onSegment(cb: SegmentCallback): () => void {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private emit(text: string): void {
    if (!text.trim()) return;
    const segment: TranscriptSegment = {
      id: generateId(),
      text: text.trim(),
      timestamp: Date.now(),
      speaker: 'You',
      confidence: 1.0,
    };
    this.listeners.forEach((cb) => cb(segment));
  }

  private attachHandlers(r: SR): void {
    r.onresult = (event: unknown) => {
      const ev = event as { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] };
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) {
          this.emit(ev.results[i][0].transcript);
        }
      }
    };
    r.onerror = (event: unknown) => {
      const ev = event as { error: string };
      const ignored = new Set(['no-speech', 'audio-capture', 'aborted']);
      if (!ignored.has(ev.error) && this.running) {
        setTimeout(() => this.restartSafe(), 500);
      }
    };
    r.onend = () => {
      if (this.running) setTimeout(() => this.restartSafe(), 300);
    };
  }

  start(): void {
    const Ctor = getSR();
    if (!Ctor || this.running) return;
    this.running = true;
    this.recognition = buildRecognition(Ctor);
    this.attachHandlers(this.recognition);
    this.recognition.start();
  }

  private restartSafe(): void {
    if (!this.running) return;
    const Ctor = getSR();
    if (!Ctor) return;
    try { this.recognition?.abort(); } catch { /* empty */ }
    this.recognition = buildRecognition(Ctor);
    this.attachHandlers(this.recognition);
    try { this.recognition.start(); } catch { /* empty */ }
  }

  stop(): void {
    this.running = false;
    try { this.recognition?.stop(); } catch { /* empty */ }
    this.recognition = null;
  }

  isActive(): boolean {
    return this.running;
  }
}

export const speechEngine = new SpeechEngine();
