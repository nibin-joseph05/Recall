import { create } from 'zustand';
import { AudioSource } from '../../types';
import { get as storageGet, set as storageSet, STORAGE_KEYS } from '../../services/storageService';

interface Settings {
  audioSource: AudioSource;
  overlayOpacity: number;
  aiAnalysisIntervalMs: number;
  showTranscript: boolean;
}

interface SettingsState extends Settings {
  setAudioSource: (source: AudioSource) => void;
  setOverlayOpacity: (value: number) => void;
  setAIAnalysisInterval: (ms: number) => void;
  setShowTranscript: (value: boolean) => void;
}

const defaults: Settings = {
  audioSource: AudioSource.Microphone,
  overlayOpacity: 0.92,
  aiAnalysisIntervalMs: 30000,
  showTranscript: true,
};

function loadSettings(): Settings {
  const saved = storageGet<Partial<Settings>>(STORAGE_KEYS.SETTINGS);
  return { ...defaults, ...saved };
}

function persist(state: Settings): void {
  storageSet(STORAGE_KEYS.SETTINGS, {
    audioSource: state.audioSource,
    overlayOpacity: state.overlayOpacity,
    aiAnalysisIntervalMs: state.aiAnalysisIntervalMs,
    showTranscript: state.showTranscript,
  });
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...loadSettings(),
  setAudioSource: (source) => {
    set({ audioSource: source });
    persist(get());
  },
  setOverlayOpacity: (value) => {
    set({ overlayOpacity: value });
    persist(get());
  },
  setAIAnalysisInterval: (ms) => {
    set({ aiAnalysisIntervalMs: ms });
    persist(get());
  },
  setShowTranscript: (value) => {
    set({ showTranscript: value });
    persist(get());
  },
}));
