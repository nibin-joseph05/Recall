export enum AIStatus {
  Idle = 'idle',
  Processing = 'processing',
  Ready = 'ready',
  Error = 'error',
}

export interface KeyPoint {
  id: string;
  text: string;
  timestamp: number;
}

export interface ActionItem {
  id: string;
  text: string;
  assignee?: string;
  dueDate?: string;
  timestamp: number;
}

export interface ImportantNote {
  id: string;
  text: string;
  category: 'decision' | 'reminder' | 'general';
  timestamp: number;
}

export interface MeetingInsights {
  currentTopic: string;
  suggestedResponse: string;
  keyPoints: KeyPoint[];
  actionItems: ActionItem[];
  importantNotes: ImportantNote[];
  lastUpdated: number;
}

export interface AIState {
  status: AIStatus;
  insights: MeetingInsights | null;
  error: string | null;
}
