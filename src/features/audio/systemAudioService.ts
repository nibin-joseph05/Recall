import { listen } from '@tauri-apps/api/event';
import { transcriptionService } from '../transcription/transcriptionService';
import { logger } from '../../services/logger';

const GEMINI_MODEL = 'gemini-3.5-flash';
const API_BASE = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const INTERVIEWER_SPEAKER = 'Meeting';

function getApiKey(): string {
  return import.meta.env.VITE_GEMINI_API_KEY as string;
}

const SILENCE_PATTERN = /^(0+|(zero)+)$/i;

async function transcribeChunk(base64Wav: string, speaker: string): Promise<string | null> {
  const apiKey = getApiKey();
  if (!apiKey) {
    logger.error('VITE_GEMINI_API_KEY not set — cannot transcribe audio chunk', 'systemAudioService');
    return null;
  }

  try {
    logger.audio(`Sending audio chunk for transcription (speaker: ${speaker})`, speaker);
    const response = await fetch(`${API_BASE}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            {
              inlineData: {
                mimeType: 'audio/wav',
                data: base64Wav,
              },
            },
            {
              text: 'Transcribe this audio exactly as spoken. Return only the spoken words with no commentary, no punctuation corrections, no labels. If the audio is silent or has no speech, return an empty string.',
            },
          ],
        }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 256,
        },
      }),
    });

    if (!response.ok) {
      logger.error(`Gemini audio transcription error: ${response.status} ${response.statusText}`, 'systemAudioService');
      return null;
    }

    const data = await response.json();
    const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const trimmed = text.trim();
    if (trimmed) {
      logger.transcription(`Voice detected (${speaker}): "${trimmed}"`, speaker);
    } else {
      logger.audio(`Audio chunk silent/no speech (${speaker})`, speaker);
    }
    return trimmed || null;
  } catch (e) {
    logger.error(`Audio transcription exception: ${e instanceof Error ? e.message : 'unknown'}`, 'systemAudioService');
    return null;
  }
}

type AudioChunkPayload = { data: string; speaker: string };
type SpeechEndCallback = () => void;

export class SystemAudioService {
  private unlisten: (() => void) | null = null;
  private queue: AudioChunkPayload[] = [];
  private processing = false;

  private wasSpeaking = false;
  private speechEndCallbacks: SpeechEndCallback[] = [];

  onSpeechEnded(cb: SpeechEndCallback): () => void {
    this.speechEndCallbacks.push(cb);
    return () => {
      this.speechEndCallbacks = this.speechEndCallbacks.filter((c) => c !== cb);
    };
  }

  private fireSpeechEnded(): void {
    logger.system('Interviewer stopped speaking — triggering answer generation');
    this.speechEndCallbacks.forEach((cb) => cb());
  }

  async start(): Promise<void> {
    logger.system('SystemAudioService: listening for audio_chunk events from Tauri backend');
    this.unlisten = await listen<AudioChunkPayload>('audio_chunk', (event) => {
      const { speaker } = event.payload;

      if (speaker !== INTERVIEWER_SPEAKER) {
        logger.audio(`Skipping chunk from speaker "${speaker}" — only processing interviewer audio`);
        return;
      }

      logger.audio(`audio_chunk event received (speaker: ${speaker}), queue size: ${this.queue.length + 1}`, speaker);
      this.queue.push(event.payload);
      void this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) return;
    this.processing = true;
    logger.audio(`Processing audio queue, ${this.queue.length} chunk(s) pending`);

    while (this.queue.length > 0) {
      const chunk = this.queue.shift();
      if (!chunk) continue;
      void this.handleChunk(chunk);
    }

    this.processing = false;
  }

  private async handleChunk(chunk: AudioChunkPayload): Promise<void> {
    const text = await transcribeChunk(chunk.data, chunk.speaker);

    if (text) {
      const stripped = text.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (SILENCE_PATTERN.test(stripped)) {
        logger.audio(`Ignored silence hallucination (${chunk.speaker}): "${text}"`, chunk.speaker);

        if (this.wasSpeaking) {
          this.wasSpeaking = false;
          this.fireSpeechEnded();
        }
        return;
      }

      this.wasSpeaking = true;
      logger.transcription(`Emitting transcript segment (${chunk.speaker}): "${text}"`, chunk.speaker);
      transcriptionService.emit(text, chunk.speaker);
    } else {
      if (this.wasSpeaking) {
        this.wasSpeaking = false;
        this.fireSpeechEnded();
      }
    }
  }

  stop(): void {
    logger.system('SystemAudioService: stopped, clearing queue');
    this.unlisten?.();
    this.unlisten = null;
    this.queue = [];
    this.processing = false;
    this.wasSpeaking = false;
  }
}

export const systemAudioService = new SystemAudioService();
