import { AudioSource } from '../../types';
import type { AudioCaptureInterface, AudioDataCallback } from './audioTypes';
import { MicrophoneCapture, SystemAudioCapture } from './audioCapture';

export class AudioManager {
  private capture: AudioCaptureInterface | null = null;
  private activeSource: AudioSource | null = null;

  private createCapture(source: AudioSource): AudioCaptureInterface {
    switch (source) {
      case AudioSource.Microphone:
        return new MicrophoneCapture();
      case AudioSource.SystemAudio:
        return new SystemAudioCapture();
    }
  }

  async start(source: AudioSource, onData: AudioDataCallback): Promise<void> {
    if (this.capture?.isActive()) {
      this.stop();
    }

    this.capture = this.createCapture(source);
    this.capture.onData(onData);
    await this.capture.start();
    this.activeSource = source;
  }

  stop(): void {
    this.capture?.stop();
    this.capture = null;
    this.activeSource = null;
  }

  isRecording(): boolean {
    return this.capture?.isActive() ?? false;
  }

  getActiveSource(): AudioSource | null {
    return this.activeSource;
  }
}

export const audioManager = new AudioManager();
