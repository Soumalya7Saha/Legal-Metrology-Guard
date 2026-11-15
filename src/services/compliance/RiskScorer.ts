import type { ComplianceStatus, Rule, Violation } from '../../types/index.ts';

export interface RiskScoringInput {
  enabledRules: Rule[];
  violations: Violation[];
  lowConfidenceRuleIds: string[];
}

export interface RiskScoringOutput {
  score: number;
  status: ComplianceStatus;
}

export function determineStatus(score: number): ComplianceStatus {
  if (score >= 90) return 'COMPLIANT';
  if (score >= 70) return 'NEEDS_REVIEW';
  return 'NON_COMPLIANT';
}

export function calculateRiskScore({
  enabledRules,
  violations,
  lowConfidenceRuleIds,
}: RiskScoringInput): RiskScoringOutput {
  let score = 100;
  const failedRuleIds = new Set(violations.map((v) => v.ruleId));

  for (const v of violations) {
    score -= v.penaltyDeduction;
  }

  for (const rule of enabledRules) {
    if (!failedRuleIds.has(rule.id) && lowConfidenceRuleIds.includes(rule.id)) {
      score -= Math.round((rule.weight * 0.5) * 100) / 100;
    }
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  return {
    score: clamped,
    status: determineStatus(clamped),
  };
}
