import type { DeclarationKey } from '../types/index.ts';
import type { RuleDefinition } from './types.ts';

export const RULE_RELEVANT_KEYS: Record<string, DeclarationKey[]> = {
  RULE_6_1_A: ['manufacturerName', 'manufacturerAddress', 'pincode'],
  RULE_6_1_B: ['isImported', 'countryOfOrigin', 'packerImporterName', 'importerRegistration'],
  RULE_6_1_C: ['commodityName'],
  RULE_6_1_D: ['netQuantity', 'netQuantityUnit'],
  RULE_6_1_E: ['mrp', 'mrpTaxClause'],
  RULE_6_1_EA: ['unitSalePrice', 'mrp', 'netQuantity', 'netQuantityUnit'],
  RULE_6_1_N: ['customerCareName', 'customerCarePhone', 'customerCareEmail'],
  RULE_DATES: ['mfgDate', 'packingDate', 'expiryDate'],
  RULE_BATCH: ['batchNumber'],
  RULE_FSSAI: ['fssaiLicense'],
  RULE_9_FONT: ['fontHeightMm', 'netQuantity', 'netQuantityUnit'],
};

export const DEFAULT_RULES: RuleDefinition[] = [
  {
    id: 'RULE_6_1_A',
    ruleRef: '6(1)(a)',
    title: 'Manufacturer / Packer Premises Address & PIN Code',
    description:
      'Complete physical premises address of manufacturer or packer including street/locality, city, state, and a valid 6-digit Indian PIN code.',
    severity: 'MAJOR',
    weight: 14,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6(1)(a)',
    recommendedAction:
      'Direct manufacturer/packer to print complete premises address with valid 6-digit PIN code on the Principal Display Panel.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_6_1_A,
  },
  {
    id: 'RULE_6_1_B',
    ruleRef: '6(1)(b)',
    title: 'Imported Commodity: Country of Origin & Importer Details',
    description:
      'Imported pre-packaged commodities must declare Country of Origin along with Indian importer name, premises address, and importer registration.',
    severity: 'CRITICAL',
    weight: 24,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6(1)(b) & 6(1)(aa)',
    recommendedAction:
      'Detain non-compliant imported stock under Section 15/18 until statutory importer sticker with Country of Origin is affixed.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_6_1_B,
  },
  {
    id: 'RULE_6_1_C',
    ruleRef: '6(1)(c)',
    title: 'Generic Commodity Name on Principal Display Panel',
    description:
      'Common or generic name of the commodity contained in the package must be clearly declared alongside any brand or trade name.',
    severity: 'MAJOR',
    weight: 10,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6(1)(c)',
    recommendedAction:
      'Require clear declaration of generic commodity name on Principal Display Panel; issue compounding notice for omission.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_6_1_C,
  },
  {
    id: 'RULE_6_1_D',
    ruleRef: '6(1)(d) & 12',
    title: 'Net Quantity in Standard SI Units',
    description:
      'Net quantity must use standard SI units only (g, kg, ml, l, mm, cm, m, nos) with exact casing. Non-standard abbreviations like gms, kgs, ltr, mls are prohibited.',
    severity: 'CRITICAL',
    weight: 24,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6(1)(d) & Rule 12(5)',
    recommendedAction:
      'Issue Show-Cause Notice for non-standard unit symbol; mandate re-labelling with exact SI symbol before retail release.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_6_1_D,
  },
  {
    id: 'RULE_6_1_E',
    ruleRef: '6(1)(e)',
    title: 'Maximum Retail Price (MRP) & Tax Inclusive Clause',
    description:
      'Retail sale price must be declared as "MRP ₹..." or "Maximum Retail Price Rs...." accompanied by the mandatory "inclusive of all taxes" clause.',
    severity: 'CRITICAL',
    weight: 20,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6(1)(e)',
    recommendedAction:
      'Prohibit sale without compliant MRP and "inclusive of all taxes" declaration; initiate prosecution under Section 36(1).',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_6_1_E,
  },
  {
    id: 'RULE_6_1_EA',
    ruleRef: '6(1)(ea)',
    title: 'Unit Sale Price (USP) Declaration & Arithmetic Check',
    description:
      'Unit Sale Price (₹/g, ₹/kg, ₹/ml, ₹/l) is mandatory when net quantity exceeds 100 g or 100 ml (GSR 779(E)), and must match MRP / net quantity within 2% tolerance.',
    severity: 'CRITICAL',
    weight: 22,
    enabled: true,
    legalBasis:
      'Legal Metrology (Packaged Commodities) Amendment Rules, 2021 — GSR 779(E), Rule 6(1)(ea)',
    recommendedAction:
      'Direct immediate correction of packaging artwork to include accurate Unit Sale Price alongside MRP.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_6_1_EA,
  },
  {
    id: 'RULE_6_1_N',
    ruleRef: '6(1)(n)',
    title: 'Consumer Grievance Name, Phone & Email',
    description:
      'Name/designation of person/office for consumer complaints with both a valid Indian helpline phone number and email address.',
    severity: 'MAJOR',
    weight: 12,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6(1)(n)',
    recommendedAction:
      'Mandate inclusion of complete consumer grievance officer designation, helpline number, and valid email address.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_6_1_N,
  },
  {
    id: 'RULE_DATES',
    ruleRef: '6(1)(d)/Date',
    title: 'Manufacturing / Packing & Expiry Date Format',
    description:
      'Month and year of manufacture/packing and Best Before / Expiry date must use standard MM/YYYY or DD/MM/YYYY format without ambiguous abbreviations.',
    severity: 'MAJOR',
    weight: 12,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6(1)(d) & 6(1)(da)',
    recommendedAction:
      'Instruct packer to standardize date stamping to unambiguous DD/MM/YYYY or MM/YYYY format.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_DATES,
  },
  {
    id: 'RULE_BATCH',
    ruleRef: 'Batch/Lot',
    title: 'Batch / Lot Identification Number',
    description:
      'Pre-packaged commodity must carry a legible Batch Number or Lot Number for traceability and statutory recall compliance.',
    severity: 'MAJOR',
    weight: 10,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6 & Traceability Provisions',
    recommendedAction:
      'Withhold batch clearance until ink-jet or embossed Batch/Lot identifier is verified on every unit.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_BATCH,
  },
  {
    id: 'RULE_FSSAI',
    ruleRef: 'FSSAI/6',
    title: '14-Digit FSSAI License Number (Food Categories)',
    description:
      'Food and nutritional supplement packages must display a valid 14-digit FSSAI license number alongside the FSSAI logo.',
    severity: 'MAJOR',
    weight: 12,
    enabled: true,
    legalBasis: 'Food Safety and Standards (Packaging & Labelling) Regulations & LMPC Cross-Check',
    recommendedAction:
      'Refer missing/invalid 14-digit FSSAI license to Food Safety Officer alongside LMPC inspection memo.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_FSSAI,
  },
  {
    id: 'RULE_9_FONT',
    ruleRef: 'Rule 9',
    title: 'Minimum Numeral & Letter Height (Configurable Default)',
    description:
      'Minimum height of numerals/letters by net quantity band (<=50 g/ml: 1 mm; >50-200: 2 mm; >200-1000: 4 mm; >1000: 6 mm). Verify against Gazette schedule.',
    severity: 'MINOR',
    weight: 4,
    enabled: true,
    legalBasis: 'Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 9 & Fourth Schedule',
    recommendedAction:
      'Verify physical label font height with optical loupe/micrometer; configurable default threshold pending legal staff sign-off.',
    relevantKeys: RULE_RELEVANT_KEYS.RULE_9_FONT,
  },
];

export function cloneDefaultRules(): RuleDefinition[] {
  return DEFAULT_RULES.map((r) => ({ ...r, relevantKeys: [...r.relevantKeys] }));
}
