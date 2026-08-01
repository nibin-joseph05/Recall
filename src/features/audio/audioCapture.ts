import type { AudioCaptureInterface, AudioDataCallback } from './audioTypes';
import { speechEngine } from '../transcription/speechEngine';
import { logger } from '../../services/logger';

export class MicrophoneCapture implements AudioCaptureInterface {
  private active = false;
  private dataCallback: AudioDataCallback | null = null;
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;

  async start(): Promise<void> {
    logger.audio('MicrophoneCapture: requesting getUserMedia');
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    logger.audio('MicrophoneCapture: microphone access granted');
    this.audioContext = new AudioContext();
    const source = this.audioContext.createMediaStreamSource(this.stream);
    const processor = this.audioContext.createScriptProcessor(4096, 1, 1);

    processor.onaudioprocess = (event) => {
      if (this.dataCallback) {
        const data = event.inputBuffer.getChannelData(0);
        this.dataCallback(new Float32Array(data));
      }
    };

    source.connect(processor);
    processor.connect(this.audioContext.destination);
    this.active = true;

    logger.audio('MicrophoneCapture: audio pipeline active, starting SpeechRecognition');
    speechEngine.start();
  }

  stop(): void {
    logger.audio('MicrophoneCapture: stopping');
    speechEngine.stop();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.audioContext?.close();
    this.stream = null;
    this.audioContext = null;
    this.active = false;
    logger.audio('MicrophoneCapture: stopped');
  }

  isActive(): boolean {
    return this.active;
  }

  onData(callback: AudioDataCallback): void {
    this.dataCallback = callback;
  }
}

export class SystemAudioCapture implements AudioCaptureInterface {
  private active = false;
  private dataCallback: AudioDataCallback | null = null;

  async start(): Promise<void> {
    this.active = true;
    logger.audio('SystemAudioCapture: not implemented — use Tauri start_capture + systemAudioService for loopback audio');
  }

  stop(): void {
    this.active = false;
    logger.audio('SystemAudioCapture: stopped');
  }

  isActive(): boolean {
    return this.active;
  }

  onData(callback: AudioDataCallback): void {
    this.dataCallback = callback;
    void this.dataCallback;
  }
}
