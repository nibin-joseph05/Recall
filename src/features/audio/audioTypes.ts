export type AudioDataCallback = (data: Float32Array) => void;

export interface AudioCaptureInterface {
  start(): Promise<void>;
  stop(): void;
  isActive(): boolean;
  onData(callback: AudioDataCallback): void;
}
