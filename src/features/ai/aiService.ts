import type { TranscriptSegment, MeetingInsights } from '../../types';
import { sendMessage } from '../../services/geminiService';
import { ContextManager } from './contextManager';
import { buildPrompt } from './promptBuilder';
import { parseInsights } from './responseParser';

export class AIService {
  private contextManager = new ContextManager();
  private isProcessing = false;

  addTranscriptSegment(segment: TranscriptSegment): void {
    this.contextManager.addSegment(segment);
  }

  async analyzeTranscript(): Promise<MeetingInsights | null> {
    if (this.isProcessing) {
      throw new Error('AI analysis already in progress');
    }

    if (!this.contextManager.hasNewSegments()) {
      return null;
    }

    const transcriptText = this.contextManager.getTranscriptText(20);

    if (!transcriptText.trim()) {
      return null;
    }

    this.isProcessing = true;

    try {
      const prompt = buildPrompt(transcriptText);
      const rawResponse = await sendMessage(prompt);
      const insights = parseInsights(rawResponse);
      this.contextManager.markSegmentsAnalyzed();
      return insights;
    } finally {
      this.isProcessing = false;
    }
  }

  resetContext(): void {
    this.contextManager.reset();
  }
}

export const aiService = new AIService();
