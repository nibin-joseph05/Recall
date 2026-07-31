import { useSettingsStore } from './settingsStore';
import type { AudioSource } from '../../types';

export function getAudioSource(): AudioSource {
  return useSettingsStore.getState().audioSource;
}

export function getOverlayOpacity(): number {
  return useSettingsStore.getState().overlayOpacity;
}

export function getAIIntervalMs(): number {
  return useSettingsStore.getState().aiAnalysisIntervalMs;
}
