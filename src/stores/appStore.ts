import { create } from 'zustand';

interface AppState {
  isOnboardingComplete: boolean;
  isRecording: boolean;
  isAIActive: boolean;
  isSettingsOpen: boolean;
  setOnboardingComplete: (value: boolean) => void;
  setRecording: (value: boolean) => void;
  setAIActive: (value: boolean) => void;
  setSettingsOpen: (value: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isOnboardingComplete: false,
  isRecording: false,
  isAIActive: false,
  isSettingsOpen: false,
  setOnboardingComplete: (value) => set({ isOnboardingComplete: value }),
  setRecording: (value) => set({ isRecording: value }),
  setAIActive: (value) => set({ isAIActive: value }),
  setSettingsOpen: (value) => set({ isSettingsOpen: value }),
}));
