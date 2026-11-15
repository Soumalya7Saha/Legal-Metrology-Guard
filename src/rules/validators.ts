import type { DeclarationKey, ExtractedField, Rule, Violation } from '../types/index.ts';
import type { EvaluationContext, RuleValidator } from './types.ts';

function strVal(ctx: EvaluationContext, key: DeclarationKey): string {
  const raw = ctx.fieldsByKey[key]?.value;
  if (raw === null || raw === undefined) return '';
  return String(raw).trim();
}

function boolVal(ctx: EvaluationContext, key: DeclarationKey): boolean {
  const raw = ctx.fieldsByKey[key]?.value;
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') {
    const normalized = raw.trim().toLowerCase();
    return normalized === 'true' || normalized === 'yes' || normalized === '1';
  }
  return Boolean(raw);
}

function numVal(ctx: EvaluationContext, key: DeclarationKey): number | null {
  const raw = ctx.fieldsByKey[key]?.value;
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  const cleaned = String(raw).replace(/(?:₹|rs\.?|inr|,|\s)/gi, '');
  const match = cleaned.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : null;
}

function makeViolation(
  rule: Rule,
  detected: string,
  expected: string,
  explanation: string
): Violation {
  return {
    ruleId: rule.id,
    ruleRef: rule.ruleRef,
    title: rule.title,
    severity: rule.severity,
    detected: detected || '(Missing / Not Detected)',
    expected,
    explanation,
    recommendedAction: rule.recommendedAction,
    penaltyDeduction: rule.weight,
  };
}

const PIN_REGEX = /\b[1-9]\d{5}\b/;
const ALLOWED_SI_UNITS = new Set(['g', 'kg', 'ml', 'l', 'mm', 'cm', 'm', 'nos']);
const ILLEGAL_UNIT_PATTERNS = [
  'gms',
  'gm',
  'kgs',
  'ltr',
  'ltrs',
  'lt',
  'mls',
  'ml.',
  'g.',
  'kg.',
  'pcs',
  'pieces',
  'oz',
  'lb',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_PHONE_REGEX = /^(?:\+91[\s-]?)?(?:1800[\s-]?\d{3}[\s-]?\d{3,4}|0?\d{2,4}[\s-]?\d{6,8}|[6-9]\d{9})$/;
const STANDARD_DATE_REGEX = /^(?:(?:0[1-9]|[12]\d|3[01])\/)?(?:0[1-9]|1[0-2])\/\d{4}$/;

function convertToBaseGramsOrMl(
  qty: number,
  unit: string
): { baseQty: number; dimension: 'mass' | 'volume' | 'other' } {
  if (unit === 'kg') return { baseQty: qty * 1000, dimension: 'mass' };
  if (unit === 'g') return { baseQty: qty, dimension: 'mass' };
  if (unit === 'l') return { baseQty: qty * 1000, dimension: 'volume' };
  if (unit === 'ml') return { baseQty: qty, dimension: 'volume' };
  return { baseQty: qty, dimension: 'other' };
}

export const validateRule61a: RuleValidator = (ctx, rule) => {
  const mfgName = strVal(ctx, 'manufacturerName');
  const address = strVal(ctx, 'manufacturerAddress');
  const pinField = strVal(ctx, 'pincode');
  const isImported = boolVal(ctx, 'isImported');

  const combinedAddress = `${address} ${pinField}`.trim();
  const hasPin = PIN_REGEX.test(combinedAddress);
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  const hasPremisesStructure = parts.length >= 2 && address.length >= 16;

  if (!mfgName || !address || !hasPremisesStructure || !hasPin) {
    const missing: string[] = [];
    if (!mfgName) missing.push('manufacturer name');
    if (!address || !hasPremisesStructure) missing.push('complete premises address (street/locality, city, state)');
    if (!hasPin) missing.push('valid 6-digit Indian PIN code');
    if (isImported && !hasPin) {
      missing.push('Indian premises address with PIN');
    }
    return makeViolation(
      rule,
      `${mfgName || '(No name)'} — ${combinedAddress || '(No address)'}`,
      'Manufacturer/Packer name + complete street/locality, city, state and 6-digit PIN (e.g. 110001)',
      `Premises declaration is incomplete under Rule 6(1)(a). Missing: ${missing.join(', ')}.`
    );
  }
  return null;
};

export const validateRule61b: RuleValidator = (ctx, rule) => {
  const isImported = boolVal(ctx, 'isImported');
  if (!isImported) return null;

  const country = strVal(ctx, 'countryOfOrigin');
  const importer = strVal(ctx, 'packerImporterName');
  const importerReg = strVal(ctx, 'importerRegistration');

  const missing: string[] = [];
  if (!country) missing.push('Country of Origin');
  if (!importer) missing.push('Indian Importer name & address');
  if (!importerReg) missing.push('Importer registration / IEC details');

  if (missing.length > 0) {
    return makeViolation(
      rule,
      `Imported=true; Origin="${country || 'MISSING'}", Importer="${importer || 'MISSING'}"`,
      'Mandatory Country of Origin + Indian importer name, premises address & registration',
      `Imported commodity lacks mandatory declarations under Rule 6(1)(b): ${missing.join(', ')}.`
    );
  }
  return null;
};

export const validateRule61c: RuleValidator = (ctx, rule) => {
  const commodity = strVal(ctx, 'commodityName');
  if (!commodity || commodity.length < 3) {
    return makeViolation(
      rule,
      commodity || '(Generic commodity name omitted)',
      'Clear generic or common name of commodity on Principal Display Panel',
      'Only brand/variant name appears or generic commodity name is missing under Rule 6(1)(c).'
    );
  }
  return null;
};

export const validateRule61d: RuleValidator = (ctx, rule) => {
  const qtyStr = strVal(ctx, 'netQuantity');
  const unitRaw = strVal(ctx, 'netQuantityUnit');
  const qtyNum = numVal(ctx, 'netQuantity');

  if (qtyNum === null || qtyNum <= 0 || !unitRaw) {
    return makeViolation(
      rule,
      `${qtyStr || '(Missing)'} ${unitRaw || ''}`.trim(),
      'Positive numeric quantity paired with exact SI unit (g, kg, ml, l, mm, cm, m, nos)',
      'Net quantity numeral or standard SI unit is missing under Rule 6(1)(d).'
    );
  }

  const lower = unitRaw.toLowerCase();
  if (ILLEGAL_UNIT_PATTERNS.includes(lower) || !ALLOWED_SI_UNITS.has(unitRaw)) {
    const suggested =
      lower === 'gms' || lower === 'gm' || lower === 'g.'
        ? 'g'
        : lower === 'kgs' || lower === 'kg.'
          ? 'kg'
          : lower === 'ltr' || lower === 'ltrs' || lower === 'lt' || unitRaw === 'L'
            ? 'l'
            : lower === 'mls' || lower === 'ml.'
              ? 'ml'
              : 'g / kg / ml / l / nos';
    return makeViolation(
      rule,
      `${qtyNum} ${unitRaw}`,
      `Standard SI unit symbol "${suggested}" (case-sensitive; allowed: g, kg, ml, l, mm, cm, m, nos)`,
      `Unit "${unitRaw}" violates Rule 6(1)(d) & Rule 12. Non-standard abbreviations or wrong casing are prohibited.`
    );
  }

  return null;
};

export const validateRule61e: RuleValidator = (ctx, rule) => {
  const mrpRaw = strVal(ctx, 'mrp');
  const mrpNum = numVal(ctx, 'mrp');
  const taxClause = boolVal(ctx, 'mrpTaxClause');

  const hasCurrency = /(?:₹|rs\.?|inr)/i.test(mrpRaw);

  if (mrpNum === null || mrpNum <= 0 || !hasCurrency || !taxClause) {
    const reasons: string[] = [];
    if (mrpNum === null || mrpNum <= 0) reasons.push('valid numeric MRP');
    if (!hasCurrency) reasons.push('₹ or Rs. currency prefix');
    if (!taxClause) reasons.push('"inclusive of all taxes" statutory clause');
    return makeViolation(
      rule,
      `${mrpRaw || '(Missing MRP)'}${taxClause ? ' (incl. of all taxes)' : ' [NO TAX CLAUSE]'}`,
      'MRP ₹<amount> (inclusive of all taxes)',
      `Retail sale price declaration failed Rule 6(1)(e). Missing: ${reasons.join(', ')}.`
    );
  }
  return null;
};

export const validateRule61ea: RuleValidator = (ctx, rule) => {
  const qtyNum = numVal(ctx, 'netQuantity');
  const unitRaw = strVal(ctx, 'netQuantityUnit').toLowerCase();
  const mrpNum = numVal(ctx, 'mrp');
  const uspRaw = strVal(ctx, 'unitSalePrice');

  if (qtyNum === null || qtyNum <= 0) return null;

  const normalizedUnit =
    unitRaw === 'kgs' ? 'kg' : unitRaw === 'gms' || unitRaw === 'gm' ? 'g' : unitRaw === 'ltr' || unitRaw === 'ltrs' ? 'l' : unitRaw === 'mls' ? 'ml' : unitRaw;

  const { baseQty, dimension } = convertToBaseGramsOrMl(qtyNum, normalizedUnit);
  if (dimension === 'other') return null;

  const requiresUsp = baseQty > 100;
  if (!requiresUsp) return null;

  if (!uspRaw) {
    const expectedPer = baseQty >= 1000 ? (dimension === 'mass' ? 'kg' : 'l') : dimension === 'mass' ? 'g' : 'ml';
    const expectedVal =
      mrpNum !== null
        ? baseQty >= 1000
          ? (mrpNum / (baseQty / 1000)).toFixed(2)
          : (mrpNum / baseQty).toFixed(2)
        : '—';
    return makeViolation(
      rule,
      '(Unit Sale Price missing)',
      `USP mandatory for packs > 100 ${dimension === 'mass' ? 'g' : 'ml'} (expected ~₹${expectedVal}/${expectedPer})`,
      `Under Rule 6(1)(ea) [GSR 779(E)], packages exceeding 100 g or 100 ml must declare Unit Sale Price.`
    );
  }

  // Validate arithmetic consistency within 2% tolerance
  const uspMatch = uspRaw.match(/(?:₹|rs\.?)?\s*(\d+(?:\.\d+)?)\s*(?:per|\/)\s*(g|kg|ml|l)/i);
  if (!uspMatch || mrpNum === null) {
    return makeViolation(
      rule,
      uspRaw,
      'Format: ₹<price>/<g|kg|ml|l>',
      'Unit Sale Price format could not be verified arithmetically.'
    );
  }

  const declaredUsp = Number(uspMatch[1]);
  const uspUnit = uspMatch[2].toLowerCase();
  let expectedUsp: number;

  if (uspUnit === 'kg' || uspUnit === 'l') {
    expectedUsp = mrpNum / (baseQty / 1000);
  } else {
    expectedUsp = mrpNum / baseQty;
  }

  const relDiff = Math.abs(declaredUsp - expectedUsp) / Math.max(expectedUsp, 0.0001);
  if (relDiff > 0.02) {
    return makeViolation(
      rule,
      uspRaw,
      `₹${expectedUsp.toFixed(2)}/${uspUnit} (±2% tolerance against MRP ₹${mrpNum})`,
      `Declared Unit Sale Price (₹${declaredUsp}/${uspUnit}) deviates by ${(relDiff * 100).toFixed(1)}% from MRP/quantity (₹${expectedUsp.toFixed(2)}/${uspUnit}).`
    );
  }

  return null;
};

export const validateRule61n: RuleValidator = (ctx, rule) => {
  const name = strVal(ctx, 'customerCareName');
  const phone = strVal(ctx, 'customerCarePhone');
  const email = strVal(ctx, 'customerCareEmail');

  const phoneClean = phone.replace(/[()]/g, '').trim();
  const phoneValid = phoneClean.length >= 10 && INDIAN_PHONE_REGEX.test(phoneClean);
  const emailValid = EMAIL_REGEX.test(email);

  if (!name || !phoneValid || !emailValid) {
    const missing: string[] = [];
    if (!name) missing.push('contact person/cell name');
    if (!phoneValid) missing.push('valid Indian helpline phone number');
    if (!emailValid) missing.push('valid consumer care email address');
    return makeViolation(
      rule,
      `Name: "${name || 'MISSING'}", Phone: "${phone || 'MISSING'}", Email: "${email || 'MISSING'}"`,
      'Consumer Care Officer/Cell name + valid Indian helpline + valid email address',
      `Consumer grievance declaration fails Rule 6(1)(n). Issues: ${missing.join(', ')}.`
    );
  }
  return null;
};

export const validateRuleDates: RuleValidator = (ctx, rule) => {
  const mfg = strVal(ctx, 'mfgDate');
  const pkg = strVal(ctx, 'packingDate');
  const exp = strVal(ctx, 'expiryDate');

  const primaryDate = mfg || pkg;
  const issues: string[] = [];

  if (!primaryDate) {
    issues.push('missing manufacturing/packing date');
  } else if (!STANDARD_DATE_REGEX.test(primaryDate)) {
    issues.push(`non-standard mfg/pkg date "${primaryDate}" (use MM/YYYY or DD/MM/YYYY)`);
  }

  if (exp) {
    if (!STANDARD_DATE_REGEX.test(exp)) {
      issues.push(`non-standard expiry/best-before format "${exp}" (use MM/YYYY or DD/MM/YYYY, not shorthand like "12M" or "JAN'26")`);
    }
  } else if (ctx.commodityType === 'FOOD' || ctx.commodityType === 'COSMETIC' || ctx.commodityType === 'SUPPLEMENT') {
    issues.push('missing Expiry / Best Before date');
  }

  if (issues.length > 0) {
    return makeViolation(
      rule,
      `Mfg/Pkg: "${primaryDate || 'MISSING'}", Exp: "${exp || 'MISSING'}"`,
      'Standard MM/YYYY or DD/MM/YYYY dates for Manufacturing/Packing and Expiry/Best Before',
      `Date declaration failed validation: ${issues.join('; ')}.`
    );
  }
  return null;
};

export const validateRuleBatch: RuleValidator = (ctx, rule) => {
  const batch = strVal(ctx, 'batchNumber');
  if (!batch || batch.length < 3) {
    return makeViolation(
      rule,
      batch || '(Missing Batch/Lot Number)',
      'Legible alphanumeric Batch or Lot number (min 3 chars)',
      'Batch/Lot number is missing or illegible on package label.'
    );
  }
  return null;
};

export const validateRuleFssai: RuleValidator = (ctx, rule) => {
  const isFood = ctx.commodityType === 'FOOD' || ctx.commodityType === 'SUPPLEMENT';
  if (!isFood) return null;

  const fssai = strVal(ctx, 'fssaiLicense').replace(/\s+/g, '');
  if (!/^\d{14}$/.test(fssai)) {
    return makeViolation(
      rule,
      fssai || '(Missing FSSAI License)',
      '14-digit numeric FSSAI License Number for food/supplement commodities',
      'Food commodity lacks a valid 14-digit FSSAI license number.'
    );
  }
  return null;
};

export const validateRule9Font: RuleValidator = (ctx, rule) => {
  const height = numVal(ctx, 'fontHeightMm');
  const qty = numVal(ctx, 'netQuantity');
  const unit = strVal(ctx, 'netQuantityUnit').toLowerCase();

  if (qty === null || qty <= 0) return null;
  const normalizedUnit =
    unit === 'kgs' ? 'kg' : unit === 'gms' || unit === 'gm' ? 'g' : unit === 'ltr' || unit === 'ltrs' ? 'l' : unit === 'mls' ? 'ml' : unit;
  const { baseQty, dimension } = convertToBaseGramsOrMl(qty, normalizedUnit);
  if (dimension === 'other') return null;

  let requiredMm = 1;
  if (baseQty > 1000) requiredMm = 6;
  else if (baseQty > 200) requiredMm = 4;
  else if (baseQty > 50) requiredMm = 2;

  if (height === null || height < requiredMm) {
    return makeViolation(
      rule,
      height !== null ? `${height} mm` : '(Font height unmeasured)',
      `Minimum ${requiredMm} mm numeral/letter height for ${qty} ${unit} band (Rule 9 default)`,
      `Estimated numeral/letter height (${height ?? 'N/A'} mm) is below configurable Rule 9 threshold of ${requiredMm} mm.`
    );
  }
  return null;
};

export const VALIDATOR_MAP: Record<string, RuleValidator> = {
  RULE_6_1_A: validateRule61a,
  RULE_6_1_B: validateRule61b,
  RULE_6_1_C: validateRule61c,
  RULE_6_1_D: validateRule61d,
  RULE_6_1_E: validateRule61e,
  RULE_6_1_EA: validateRule61ea,
  RULE_6_1_N: validateRule61n,
  RULE_DATES: validateRuleDates,
  RULE_BATCH: validateRuleBatch,
  RULE_FSSAI: validateRuleFssai,
  RULE_9_FONT: validateRule9Font,
};

export function buildEvaluationContext(
  declarations: ExtractedField[],
  commodityType?: EvaluationContext['commodityType']
): EvaluationContext {
  const fieldsByKey: Partial<Record<DeclarationKey, ExtractedField>> = {};
  for (const field of declarations) {
    fieldsByKey[field.key] = field;
  }
  return { commodityType, fieldsByKey };
}
