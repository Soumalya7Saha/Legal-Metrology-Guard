import type {
  CommodityCategory,
  ComplianceResult,
  DeclarationKey,
  ExtractedField,
  Rule,
  Violation,
} from '../types/index.ts';

export interface EvaluationContext {
  commodityType?: CommodityCategory;
  fieldsByKey: Partial<Record<DeclarationKey, ExtractedField>>;
}

export type RuleValidator = (
  ctx: EvaluationContext,
  rule: Rule
) => Violation | null;

export interface RuleDefinition extends Rule {
  relevantKeys: DeclarationKey[];
}

export interface ScoredEvaluation extends ComplianceResult {
  lowConfidenceRuleIds: string[];
}
