import { describe, expect, it } from 'vitest';
import { DEMO_PRODUCTS } from '@/data/mockProducts';
import { DEFAULT_RULES, VALIDATOR_MAP, buildEvaluationContext } from '@/rules';
import { ComplianceEngine } from '@/services/compliance/ComplianceEngine';
import type { CommodityCategory, DeclarationKey, ExtractedField } from '@/types';

function makeFields(
  overrides: Partial<Record<DeclarationKey, string | boolean | number | null>>,
  confidence = 0.95
): ExtractedField[] {
  const base: Record<DeclarationKey, string | boolean | number | null> = {
    productName: 'Test Commodity Pack',
    commodityName: 'Wheat Flour',
    netQuantity: '500',
    netQuantityUnit: 'g',
    mrp: '₹120.00',
    mrpTaxClause: true,
    unitSalePrice: '₹0.24/g',
    manufacturerName: 'Bharati Mills Ltd.',
    manufacturerAddress: 'Plot 14, Okhla Industrial Phase II, New Delhi',
    pincode: '110020',
    packerImporterName: '',
    importerRegistration: '',
    countryOfOrigin: 'India',
    isImported: false,
    customerCareName: 'Consumer Care Officer',
    customerCareEmail: 'care@bharatimills.in',
    customerCarePhone: '1800-112-9000',
    mfgDate: '01/2026',
    packingDate: '01/2026',
    expiryDate: '12/2026',
    batchNumber: 'BM-2026-01',
    fssaiLicense: '10014011001892',
    fontHeightMm: 4,
    ...overrides,
  };

  return (Object.keys(base) as DeclarationKey[]).map((key) => ({
    key,
    label: key,
    value: base[key],
    confidence,
    boundingBox: { x: 10, y: 10, w: 20, h: 10 },
    source: 'ocr',
  }));
}

function runRule(
  ruleId: string,
  overrides: Partial<Record<DeclarationKey, string | boolean | number | null>>,
  commodityType: CommodityCategory = 'FOOD'
) {
  const rule = DEFAULT_RULES.find((r) => r.id === ruleId)!;
  const ctx = buildEvaluationContext(makeFields(overrides), commodityType);
  return VALIDATOR_MAP[ruleId](ctx, rule);
}

describe('Legal Metrology (Packaged Commodities) Rules, 2011 — Deterministic Rules Engine', () => {
  it('Rule 6(1)(a): passes complete premises address + 6-digit PIN and fails missing PIN', () => {
    expect(runRule('RULE_6_1_A', {})).toBeNull();
    const fail = runRule('RULE_6_1_A', { manufacturerAddress: 'Industrial Estate', pincode: '' });
    expect(fail).not.toBeNull();
    expect(fail?.ruleRef).toBe('6(1)(a)');
  });

  it('Rule 6(1)(b): ignores domestic products, passes complete import info, fails missing origin/importer', () => {
    expect(runRule('RULE_6_1_B', { isImported: false, countryOfOrigin: '' })).toBeNull();
    expect(
      runRule('RULE_6_1_B', {
        isImported: true,
        countryOfOrigin: 'Japan',
        packerImporterName: 'IndoTrade Imports Pvt Ltd, Mumbai',
        importerRegistration: 'IEC-0318004512',
      })
    ).toBeNull();
    const fail = runRule('RULE_6_1_B', { isImported: true, countryOfOrigin: '', packerImporterName: '' });
    expect(fail).not.toBeNull();
  });

  it('Rule 6(1)(c): passes generic commodity name and fails when omitted', () => {
    expect(runRule('RULE_6_1_C', { commodityName: 'Potato Chips' })).toBeNull();
    expect(runRule('RULE_6_1_C', { commodityName: '' })).not.toBeNull();
  });

  it('Rule 6(1)(d) & 12: accepts exact SI units and rejects illegal abbreviations', () => {
    expect(runRule('RULE_6_1_D', { netQuantity: '500', netQuantityUnit: 'g' })).toBeNull();
    expect(runRule('RULE_6_1_D', { netQuantity: '1', netQuantityUnit: 'l' })).toBeNull();
    expect(runRule('RULE_6_1_D', { netQuantity: '60', netQuantityUnit: 'gms' })).not.toBeNull();
    expect(runRule('RULE_6_1_D', { netQuantity: '2', netQuantityUnit: 'kgs' })).not.toBeNull();
    expect(runRule('RULE_6_1_D', { netQuantity: '1', netQuantityUnit: 'ltr' })).not.toBeNull();
  });

  it('Rule 6(1)(e): requires MRP with currency symbol and inclusive of all taxes clause', () => {
    expect(runRule('RULE_6_1_E', {})).toBeNull();
    expect(runRule('RULE_6_1_E', { mrpTaxClause: false })).not.toBeNull();
    expect(runRule('RULE_6_1_E', { mrp: '120' })).not.toBeNull();
  });

  it('Rule 6(1)(ea): requires USP for >100g/ml and validates arithmetic within 2% tolerance', () => {
    expect(runRule('RULE_6_1_EA', { netQuantity: '50', netQuantityUnit: 'g', unitSalePrice: '' })).toBeNull();
    expect(runRule('RULE_6_1_EA', { netQuantity: '500', netQuantityUnit: 'g', mrp: '₹120', unitSalePrice: '₹0.24/g' })).toBeNull();
    expect(runRule('RULE_6_1_EA', { netQuantity: '150', netQuantityUnit: 'g', mrp: '₹45', unitSalePrice: '' })).not.toBeNull();
    expect(runRule('RULE_6_1_EA', { netQuantity: '500', netQuantityUnit: 'g', mrp: '₹120', unitSalePrice: '₹0.50/g' })).not.toBeNull();
  });

  it('Rule 6(1)(n): requires consumer care contact name, Indian phone, and valid email', () => {
    expect(runRule('RULE_6_1_N', {})).toBeNull();
    expect(runRule('RULE_6_1_N', { customerCareEmail: 'invalid-email' })).not.toBeNull();
    expect(runRule('RULE_6_1_N', { customerCarePhone: '123' })).not.toBeNull();
  });

  it('Dates rule: accepts MM/YYYY or DD/MM/YYYY and flags shorthand abbreviations', () => {
    expect(runRule('RULE_DATES', { mfgDate: '01/2026', expiryDate: '12/2026' })).toBeNull();
    expect(runRule('RULE_DATES', { mfgDate: "JAN'26", expiryDate: '12M' })).not.toBeNull();
  });

  it('Batch rule: requires legible batch/lot number', () => {
    expect(runRule('RULE_BATCH', { batchNumber: 'BN-4410' })).toBeNull();
    expect(runRule('RULE_BATCH', { batchNumber: '' })).not.toBeNull();
  });

  it('FSSAI rule: enforces 14-digit license for food/supplement and skips cosmetics', () => {
    expect(runRule('RULE_FSSAI', { fssaiLicense: '10014011001892' }, 'FOOD')).toBeNull();
    expect(runRule('RULE_FSSAI', { fssaiLicense: '12345' }, 'FOOD')).not.toBeNull();
    expect(runRule('RULE_FSSAI', { fssaiLicense: '' }, 'COSMETIC')).toBeNull();
  });

  it('Rule 9 font height: validates minimum numeral height per quantity band', () => {
    expect(runRule('RULE_9_FONT', { netQuantity: '500', netQuantityUnit: 'g', fontHeightMm: 4 })).toBeNull();
    expect(runRule('RULE_9_FONT', { netQuantity: '500', netQuantityUnit: 'g', fontHeightMm: 2 })).not.toBeNull();
  });

  it('Evaluates all 5 curated demo products to exact target scores and statuses', () => {
    const scores: Record<string, { score: number; status: string }> = {};

    for (const demo of DEMO_PRODUCTS) {
      const result = ComplianceEngine.evaluate(
        demo.declarations,
        DEFAULT_RULES,
        demo.commodityType
      );
      scores[demo.id] = { score: result.score, status: result.status };
      expect(result.score).toBe(demo.expectedScore);
      expect(result.status).toBe(demo.expectedStatus);
    }

    expect(scores['demo-annapurna-rice']).toEqual({ score: 98, status: 'COMPLIANT' });
    expect(scores['demo-freshharvest-oil']).toEqual({ score: 82, status: 'NEEDS_REVIEW' });
    expect(scores['demo-crispybite-chips']).toEqual({ score: 56, status: 'NON_COMPLIANT' });
    expect(scores['demo-glowskin-facewash']).toEqual({ score: 42, status: 'NON_COMPLIANT' });
    expect(scores['demo-powermax-protein']).toEqual({ score: 32, status: 'NON_COMPLIANT' });
  });
});
