import {
  DEFAULT_RULES,
  RULE_RELEVANT_KEYS,
  VALIDATOR_MAP,
  buildEvaluationContext,
} from '../../rules/index.ts';
import type {
  CommodityCategory,
  ComplianceResult,
  ExtractedField,
  Rule,
  Violation,
} from '../../types/index.ts';
import { calculateRiskScore } from './RiskScorer.ts';

const LOW_CONFIDENCE_THRESHOLD = 0.6;

export class ComplianceEngine {
  static evaluate(
    declarations: ExtractedField[],
    rules: Rule[] = DEFAULT_RULES,
    commodityType?: CommodityCategory
  ): ComplianceResult {
    const ctx = buildEvaluationContext(declarations, commodityType);
    const enabledRules = rules.filter((r) => r.enabled);
    const violations: Violation[] = [];
    const passedRules: string[] = [];
    const lowConfidenceRuleIds: string[] = [];

    for (const rule of enabledRules) {
      const validator = VALIDATOR_MAP[rule.id];
      if (!validator) continue;

      const violation = validator(ctx, rule);
      const relevantKeys = RULE_RELEVANT_KEYS[rule.id] ?? [];
      const hasLowConfidence = relevantKeys.some((k) => {
        const field = ctx.fieldsByKey[k];
        return field !== undefined && field.confidence < LOW_CONFIDENCE_THRESHOLD;
      });

      if (hasLowConfidence) {
        lowConfidenceRuleIds.push(rule.id);
      }

      if (violation) {
        violations.push({
          ...violation,
          isLowConfidenceReview: hasLowConfidence,
        });
      } else {
        passedRules.push(rule.id);
      }
    }

    const { score, status } = calculateRiskScore({
      enabledRules,
      violations,
      lowConfidenceRuleIds,
    });

    return {
      score,
      status,
      violations,
      passedRules,
      evaluatedAt: new Date().toISOString(),
    };
  }
}
