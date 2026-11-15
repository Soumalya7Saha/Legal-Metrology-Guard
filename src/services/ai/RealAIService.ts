import type { ApiResponse, OfficerBriefing } from '@/types';
import type { AISummaryInput, IAIService } from './IAIService';
import { MockAIService } from './MockAIService';

export class RealAIService implements IAIService {
  private fallback = new MockAIService();

  async summarize(input: AISummaryInput): Promise<OfficerBriefing> {
    try {
      const res = await fetch('/api/ai/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const json = (await res.json()) as ApiResponse<OfficerBriefing>;
      if (!res.ok || !json.ok || !json.data) {
        return this.fallback.summarize(input);
      }
      return json.data;
    } catch {
      return this.fallback.summarize(input);
    }
  }
}
