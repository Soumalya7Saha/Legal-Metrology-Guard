import { DEFAULT_RULES } from '../rules/index.ts';
import { ComplianceEngine } from '../services/compliance/ComplianceEngine.ts';
import type { AuditEntry, ComplianceResult, Inspection, OfficerBriefing } from '../types/index.ts';
import { DEMO_PRODUCTS } from './mockProducts.ts';

export function buildMockBriefing(
  productName: string,
  result: ComplianceResult
): OfficerBriefing {
  const promptUsed = [
    'SYSTEM: You are assisting a Legal Metrology Inspector in India. Explain ONLY the deterministic rule engine findings supplied below. Do not invent violations or declare legal verdicts. End with actionable inspector next steps.',
    `PRODUCT: ${productName}`,
    `DETERMINISTIC_SCORE: ${result.score}/100 (${result.status})`,
    `VIOLATIONS: ${JSON.stringify(result.violations.map((v) => ({ ruleRef: v.ruleRef, severity: v.severity, detected: v.detected, expected: v.expected })))}`,
  ].join('\n');

  const riskLevel: OfficerBriefing['riskLevel'] =
    result.score >= 90
      ? 'LOW'
      : result.score >= 70
        ? 'MODERATE'
        : result.score >= 45
          ? 'HIGH'
          : 'CRITICAL';

  let plainSummary = '';
  let inspectorNextSteps: string[] = [];

  if (result.violations.length === 0 && result.status === 'COMPLIANT') {
    plainSummary = `${productName} passed all ${result.passedRules.length} enabled statutory checks under the Legal Metrology (Packaged Commodities) Rules, 2011. One optical font-height estimate carried sub-60% extraction confidence and should be spot-checked physically if required.`;
    inspectorNextSteps = [
      'Spot-check printed numeral height on physical retail unit using optical loupe.',
      'Archive inspection entry and issue clearance Form LM-01 record if needed.',
    ];
  } else if (result.status === 'NEEDS_REVIEW') {
    const refs = result.violations.map((v) => v.ruleRef).join(', ');
    plainSummary = `${productName} scored ${result.score}/100 and requires manual inspector verification. Deterministic engine flagged ${result.violations.length} rule issue(s) (${refs}) alongside low-confidence shrink-sleeve OCR text on consumer care email.`;
    inspectorNextSteps = [
      'Manually verify blurred consumer care email address directly on physical sample.',
      'Confirm non-standard date shorthand (JAN\'26 / 12M) against Rule 6(1)(d) and advise packer to standardize to MM/YYYY.',
      'Re-run compliance evaluation after updating verified field values.',
    ];
  } else {
    const criticalCount = result.violations.filter((v) => v.severity === 'CRITICAL').length;
    const refs = result.violations.map((v) => v.ruleRef).join(', ');
    plainSummary = `${productName} scored ${result.score}/100 (Non-Compliant) with ${result.violations.length} deterministic violation(s) including ${criticalCount} critical breach(es) across ${refs}. Advisory review indicates immediate documentary verification before retail release.`;
    inspectorNextSteps = [
      ...result.violations.slice(0, 3).map((v) => `[${v.ruleRef}] ${v.recommendedAction}`),
      'Generate and serve Form LM-01 Show-Cause Notice with photographic evidence attached.',
    ];
  }

  return {
    plainSummary,
    riskLevel,
    inspectorNextSteps,
    promptUsed,
    rawResponse: JSON.stringify({ plainSummary, riskLevel, inspectorNextSteps }, null, 2),
    advisoryNotice:
      'Advisory explanation only — must be reviewed by an authorized Legal Metrology Officer. Compliance status and score are computed exclusively by the deterministic rules engine.',
    generatedAt: new Date().toISOString(),
    source: 'mock-fallback',
  };
}

export function buildSeedInspections(): Inspection[] {
  const baseTime = new Date('2026-11-10T10:30:00.000Z').getTime();

  return DEMO_PRODUCTS.map((demo, idx) => {
    const result = ComplianceEngine.evaluate(
      demo.declarations,
      DEFAULT_RULES,
      demo.commodityType
    );
    const createdAt = new Date(baseTime + idx * 3600 * 1000 * 5).toISOString();
    return {
      id: demo.id,
      inspectionNumber: `LM-2026-00010${idx + 1}`,
      productName: demo.productName,
      commodityType: demo.commodityType,
      imageUrl: demo.imageUrl,
      declarations: demo.declarations,
      result,
      aiSummary: buildMockBriefing(demo.productName, result),
      inspectorRole: 'INSPECTOR',
      isDemo: true,
      demoId: demo.id,
      createdAt,
      updatedAt: createdAt,
    };
  });
}

export const INITIAL_INSPECTIONS: Inspection[] = buildSeedInspections();

export const INITIAL_AUDIT_LOGS: AuditEntry[] = [
  {
    id: 'aud-101',
    timestamp: '2026-11-10T10:32:00.000Z',
    actor: 'INSPECTOR',
    action: 'SCAN',
    target: 'LM-2026-000101',
    details: 'Scanned Shree Annapurna Basmati Rice (5 kg) — Score 98 (COMPLIANT)',
  },
  {
    id: 'aud-102',
    timestamp: '2026-11-10T15:35:00.000Z',
    actor: 'INSPECTOR',
    action: 'SCAN',
    target: 'LM-2026-000102',
    details: 'Scanned FreshHarvest Mustard Oil (1 L) — Score 82 (NEEDS_REVIEW)',
  },
  {
    id: 'aud-103',
    timestamp: '2026-11-11T08:40:00.000Z',
    actor: 'INSPECTOR',
    action: 'NOTICE_DOWNLOAD',
    target: 'LM-01/LM-2026-000104',
    details: 'Generated Form LM-01 Show-Cause Notice for GlowSkin Korean Face Wash (Rule 6(1)(b))',
  },
  {
    id: 'aud-104',
    timestamp: '2026-11-11T11:15:00.000Z',
    actor: 'ADMIN',
    action: 'RULE_CHANGE',
    target: 'DEFAULT_GAZETTE_RULES',
    details: 'Verified Gazette GSR 779(E) Unit Sale Price threshold (>100 g / >100 ml)',
  },
];
