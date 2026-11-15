import type { IAIService } from './IAIService';
import { MockAIService } from './MockAIService';
import { RealAIService } from './RealAIService';

export type { AISummaryInput, IAIService } from './IAIService';
export { MockAIService } from './MockAIService';
export { RealAIService } from './RealAIService';

export function getAIService(useMock = false): IAIService {
  return useMock ? new MockAIService() : new RealAIService();
}
