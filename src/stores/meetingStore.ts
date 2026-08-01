import { create } from 'zustand';
import type { KeyPoint, ActionItem, ImportantNote } from '../types';

interface MeetingState {
  currentTopic: string;
  suggestedResponse: string;
  keyPoints: KeyPoint[];
  actionItems: ActionItem[];
  importantNotes: ImportantNote[];
  lastUpdated: number | null;
  setCurrentTopic: (topic: string) => void;
  setSuggestedResponse: (response: string) => void;
  addKeyPoint: (point: KeyPoint) => void;
  addActionItem: (item: ActionItem) => void;
  addImportantNote: (note: ImportantNote) => void;
  setMeetingData: (data: Partial<MeetingState>) => void;
  reset: () => void;
}

const initialState = {
  currentTopic: '',
  suggestedResponse: '',
  keyPoints: [] as KeyPoint[],
  actionItems: [] as ActionItem[],
  importantNotes: [] as ImportantNote[],
  lastUpdated: null as number | null,
};

export const useMeetingStore = create<MeetingState>((set) => ({
  ...initialState,
  setCurrentTopic: (topic) => set({ currentTopic: topic, lastUpdated: Date.now() }),
  setSuggestedResponse: (response) => set({ suggestedResponse: response, lastUpdated: Date.now() }),
  addKeyPoint: (point) =>
    set((state) => ({ keyPoints: [...state.keyPoints, point], lastUpdated: Date.now() })),
  addActionItem: (item) =>
    set((state) => ({ actionItems: [...state.actionItems, item], lastUpdated: Date.now() })),
  addImportantNote: (note) =>
    set((state) => ({ importantNotes: [...state.importantNotes, note], lastUpdated: Date.now() })),
  setMeetingData: (data) => set({ ...data, lastUpdated: Date.now() }),
  reset: () => set(initialState),
}));
