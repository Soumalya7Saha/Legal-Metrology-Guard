export type DeclarationKey =
  | 'productName'
  | 'commodityName'
  | 'netQuantity'
  | 'netQuantityUnit'
  | 'mrp'
  | 'mrpTaxClause'
  | 'unitSalePrice'
  | 'manufacturerName'
  | 'manufacturerAddress'
  | 'pincode'
  | 'packerImporterName'
  | 'importerRegistration'
  | 'countryOfOrigin'
  | 'isImported'
  | 'customerCareName'
  | 'customerCareEmail'
  | 'customerCarePhone'
  | 'mfgDate'
  | 'packingDate'
  | 'expiryDate'
  | 'batchNumber'
  | 'fssaiLicense'
  | 'fontHeightMm';

export type CommodityCategory = 'FOOD' | 'COSMETIC' | 'HOUSEHOLD' | 'SUPPLEMENT' | 'OTHER';

export interface BoundingBox {
  x: number; // % of image width (0-100)
  y: number; // % of image height (0-100)
  w: number; // % width
  h: number; // % height
}

export interface ExtractedField {
  key: DeclarationKey;
  label: string;
  value: string | boolean | number | null;
  confidence: number; // 0 to 1
  boundingBox: BoundingBox;
  source: 'ocr' | 'manual';
}

export type RuleSeverity = 'CRITICAL' | 'MAJOR' | 'MINOR';

export interface Rule {
  id: string;
  ruleRef: string;
  title: string;
  description: string;
  severity: RuleSeverity;
  weight: number;
  enabled: boolean;
  legalBasis: string;
  recommendedAction: string;
}

export interface Violation {
  ruleId: string;
  ruleRef: string;
  title: string;
  severity: RuleSeverity;
  detected: string;
  expected: string;
  explanation: string;
  recommendedAction: string;
  penaltyDeduction: number;
  isLowConfidenceReview?: boolean;
}

export type ComplianceStatus = 'COMPLIANT' | 'NEEDS_REVIEW' | 'NON_COMPLIANT';

export interface ComplianceResult {
  score: number;
  status: ComplianceStatus;
  violations: Violation[];
  passedRules: string[];
  evaluatedAt: string;
}

export interface OfficerBriefing {
  plainSummary: string;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  inspectorNextSteps: string[];
  promptUsed: string;
  rawResponse?: string;
  advisoryNotice: string;
  generatedAt: string;
  source: 'gemini' | 'openrouter' | 'mock-fallback';
}

export type Role = 'ADMIN' | 'INSPECTOR' | 'VIEWER';

export interface Inspection {
  id: string;
  inspectionNumber: string;
  productName: string;
  commodityType: CommodityCategory;
  imageUrl: string;
  declarations: ExtractedField[];
  result: ComplianceResult;
  aiSummary: OfficerBriefing;
  inspectorRole: Role;
  isDemo?: boolean;
  demoId?: string;
  createdAt: string;
  updatedAt: string;
}

export type AuditAction =
  | 'SCAN'
  | 'FIELD_EDIT'
  | 'RULE_CHANGE'
  | 'NOTICE_DOWNLOAD'
  | 'DELETE';

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: Role;
  action: AuditAction;
  target: string;
  details: string;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
  meta?: Record<string, unknown>;
}
