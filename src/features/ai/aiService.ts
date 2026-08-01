import type { TranscriptSegment, MeetingInsights } from '../../types';
import { sendMessage } from '../../services/geminiService';
import { ContextManager } from './contextManager';
import { buildPrompt } from './promptBuilder';
import { parseInsights } from './responseParser';
import { logger } from '../../services/logger';

export class AIService {
  private contextManager = new ContextManager();
  private isProcessing = false;

  addTranscriptSegment(segment: TranscriptSegment): void {
    this.contextManager.addSegment(segment);
    logger.ai(`Segment added to context (total: ${this.contextManager.getAllSegments().length})`);
  }

  async analyzeTranscript(): Promise<MeetingInsights | null> {
    if (this.isProcessing) {
      logger.ai('AI analysis skipped — already processing');
      throw new Error('AI analysis already in progress');
    }

    if (!this.contextManager.hasNewSegments()) {
      logger.ai('AI analysis skipped — no new transcript segments since last analysis');
      return null;
    }

    const transcriptText = this.contextManager.getTranscriptText(20);

    if (!transcriptText.trim()) {
      logger.ai('AI analysis skipped — transcript text is empty');
      return null;
    }

    this.isProcessing = true;
    logger.ai(`Starting AI analysis (${this.contextManager.getAllSegments().length} total segments, last 20 used)`);

    try {
      const prompt = buildPrompt(transcriptText);
      const rawResponse = await sendMessage(prompt);
      const insights = parseInsights(rawResponse);
      this.contextManager.markSegmentsAnalyzed();
      logger.ai(`AI analysis complete — topic: "${insights.currentTopic}", keyPoints: ${insights.keyPoints.length}, actionItems: ${insights.actionItems.length}`);
      return insights;
    } catch (e) {
      logger.error(`AI analysis failed: ${e instanceof Error ? e.message : 'unknown error'}`, 'AIService');
      throw e;
    } finally {
      this.isProcessing = false;
    }
  }

  resetContext(): void {
    this.contextManager.reset();
    logger.ai('AI context reset');
  }
}

export const aiService = new AIService();
