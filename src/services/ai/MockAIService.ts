import { buildMockBriefing } from '@/data/mockInspections';
import type { OfficerBriefing } from '@/types';
import type { AISummaryInput, IAIService } from './IAIService';

export class MockAIService implements IAIService {
  async summarize(input: AISummaryInput): Promise<OfficerBriefing> {
    return buildMockBriefing(input.productName, input.result);
  }
}
