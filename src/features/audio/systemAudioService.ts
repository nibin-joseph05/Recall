import { listen } from '@tauri-apps/api/event';
import { transcriptionService } from '../transcription/transcriptionService';

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

function getApiKey(): string {
  return import.meta.env.VITE_GEMINI_API_KEY as string;
}

async function transcribeChunk(base64Wav: string, speaker: string): Promise<string | null> {
  const apiKey = getApiKey();
  if (!apiKey) return null;

  try {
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

    if (!response.ok) return null;

    const data = await response.json();
    const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    return text.trim() || null;
  } catch {
    return null;
  }
}

type AudioChunkPayload = { data: string; speaker: string };

export class SystemAudioService {
  private unlisten: (() => void) | null = null;
  private processing = false;
  private queue: AudioChunkPayload[] = [];

  async start(): Promise<void> {
    this.unlisten = await listen<AudioChunkPayload>('audio_chunk', (event) => {
      this.queue.push(event.payload);
      void this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const chunk = this.queue.shift();
      if (!chunk) continue;

      const text = await transcribeChunk(chunk.data, chunk.speaker);
      if (text) {
        transcriptionService.emit(text, chunk.speaker);
      }
    }

    this.processing = false;
  }

  stop(): void {
    this.unlisten?.();
    this.unlisten = null;
    this.queue = [];
    this.processing = false;
  }
}

export const systemAudioService = new SystemAudioService();
