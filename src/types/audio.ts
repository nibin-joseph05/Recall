export enum AudioSource {
  Microphone = 'microphone',
  SystemAudio = 'system_audio',
}

export interface AudioConfig {
  source: AudioSource;
  sampleRate: number;
  channels: number;
}

export interface AudioState {
  isRecording: boolean;
  activeSource: AudioSource | null;
  error: string | null;
}

export interface AudioDevice {
  id: string;
  name: string;
  kind: 'input' | 'output';
}
