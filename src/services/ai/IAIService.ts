import type { ComplianceResult, ExtractedField, OfficerBriefing } from '@/types';

export interface AISummaryInput {
  productName: string;
  result: ComplianceResult;
  declarations: ExtractedField[];
}

export interface IAIService {
  summarize(input: AISummaryInput): Promise<OfficerBriefing>;
}
