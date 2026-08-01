import type { MeetingInsights, KeyPoint, ActionItem, ImportantNote } from '../../types';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function parseInsights(rawJson: string): MeetingInsights {
  let parsed: Record<string, unknown>;

  try {
    const jsonMatch = rawJson.match(/\{[\s\S]*\}/);
    parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
  } catch {
    parsed = {};
  }

  const keyPoints: KeyPoint[] = ((parsed.keyPoints as string[]) ?? []).map((p) => ({
    id: generateId(),
    text: p ?? '',
    timestamp: Date.now(),
  }));

  const actionItems: ActionItem[] = (
    (parsed.actionItems as { text: string; assignee?: string }[]) ?? []
  ).map((a) => ({
    id: generateId(),
    text: a.text ?? '',
    assignee: a.assignee ?? undefined,
    timestamp: Date.now(),
  }));

  const importantNotes: ImportantNote[] = (
    (parsed.importantNotes as { text: string; category?: string }[]) ?? []
  ).map((n) => ({
    id: generateId(),
    text: n.text ?? '',
    category: (['decision', 'reminder', 'general'].includes(n.category ?? '')
      ? n.category
      : 'general') as ImportantNote['category'],
    timestamp: Date.now(),
  }));

  return {
    currentTopic: (parsed.currentTopic as string) ?? '',
    suggestedResponse: (parsed.suggestedResponse as string) ?? '',
    keyPoints,
    actionItems,
    importantNotes,
    lastUpdated: Date.now(),
  };
}
