import type { DeclarationKey } from '../types/index.ts';

export const MAX_IMAGE_BYTES = 12 * 1024 * 1024; // 12 MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const PIPELINE_STAGES = [
  { id: 1, label: 'Preprocessing', detail: 'Normalizing orientation, contrast & DPI scale' },
  { id: 2, label: 'Edge Detection', detail: 'Locating Principal Display Panel boundaries' },
  { id: 3, label: 'OCR Extraction', detail: 'Reading label declarations & bounding coordinates' },
  { id: 4, label: 'Field Classification', detail: 'Mapping text spans to 23 statutory keys' },
  { id: 5, label: 'Rule Engine', detail: 'Evaluating LM(PC) Rules 2011 deterministically' },
  { id: 6, label: 'Risk Scoring', detail: 'Computing weighted compliance index (0–100)' },
  { id: 7, label: 'Notice Ready', detail: 'Compiling Form LM-01 & Advisory Briefing' },
] as const;

export interface DeclarationFieldMeta {
  key: DeclarationKey;
  label: string;
  inputType: 'text' | 'number' | 'boolean';
  placeholder: string;
  section: 'commodity' | 'pricing' | 'manufacturer' | 'grievance' | 'traceability';
}

export const DECLARATION_FIELDS_META: DeclarationFieldMeta[] = [
  {
    key: 'productName',
    label: 'Brand / Product Title',
    inputType: 'text',
    placeholder: 'e.g. Shree Annapurna Basmati Rice',
    section: 'commodity',
  },
  {
    key: 'commodityName',
    label: 'Generic Commodity Name (Rule 6(1)(c))',
    inputType: 'text',
    placeholder: 'e.g. Basmati Rice',
    section: 'commodity',
  },
  {
    key: 'netQuantity',
    label: 'Net Quantity Value',
    inputType: 'text',
    placeholder: 'e.g. 5',
    section: 'commodity',
  },
  {
    key: 'netQuantityUnit',
    label: 'Net Quantity SI Unit (g, kg, ml, l, nos)',
    inputType: 'text',
    placeholder: 'e.g. kg',
    section: 'commodity',
  },
  {
    key: 'fontHeightMm',
    label: 'Estimated Numeral Height (mm, Rule 9)',
    inputType: 'number',
    placeholder: 'e.g. 4',
    section: 'commodity',
  },
  {
    key: 'mrp',
    label: 'Maximum Retail Price (MRP)',
    inputType: 'text',
    placeholder: 'e.g. ₹625.00',
    section: 'pricing',
  },
  {
    key: 'mrpTaxClause',
    label: '"Inclusive of all taxes" Clause Present',
    inputType: 'boolean',
    placeholder: '',
    section: 'pricing',
  },
  {
    key: 'unitSalePrice',
    label: 'Unit Sale Price (Rule 6(1)(ea))',
    inputType: 'text',
    placeholder: 'e.g. ₹125.00/kg',
    section: 'pricing',
  },
  {
    key: 'manufacturerName',
    label: 'Manufacturer / Packer Name',
    inputType: 'text',
    placeholder: 'Legal entity name',
    section: 'manufacturer',
  },
  {
    key: 'manufacturerAddress',
    label: 'Manufacturer / Packer Premises Address',
    inputType: 'text',
    placeholder: 'Plot/Street, Locality, City, State',
    section: 'manufacturer',
  },
  {
    key: 'pincode',
    label: '6-Digit Indian PIN Code',
    inputType: 'text',
    placeholder: 'e.g. 132001',
    section: 'manufacturer',
  },
  {
    key: 'isImported',
    label: 'Imported Commodity',
    inputType: 'boolean',
    placeholder: '',
    section: 'manufacturer',
  },
  {
    key: 'countryOfOrigin',
    label: 'Country of Origin (Rule 6(1)(b))',
    inputType: 'text',
    placeholder: 'e.g. India / South Korea',
    section: 'manufacturer',
  },
  {
    key: 'packerImporterName',
    label: 'Indian Importer Name & Premises Address',
    inputType: 'text',
    placeholder: 'Registered Indian Importer details',
    section: 'manufacturer',
  },
  {
    key: 'importerRegistration',
    label: 'Importer Registration / IEC Number',
    inputType: 'text',
    placeholder: 'e.g. IEC-0519082241',
    section: 'manufacturer',
  },
  {
    key: 'customerCareName',
    label: 'Consumer Care Officer / Cell',
    inputType: 'text',
    placeholder: 'e.g. Consumer Care Manager',
    section: 'grievance',
  },
  {
    key: 'customerCarePhone',
    label: 'Consumer Helpline Phone',
    inputType: 'text',
    placeholder: 'e.g. 1800-112-4500',
    section: 'grievance',
  },
  {
    key: 'customerCareEmail',
    label: 'Consumer Care Email',
    inputType: 'text',
    placeholder: 'e.g. care@brand.in',
    section: 'grievance',
  },
  {
    key: 'mfgDate',
    label: 'Manufacturing Date (MM/YYYY)',
    inputType: 'text',
    placeholder: 'e.g. 01/2026',
    section: 'traceability',
  },
  {
    key: 'packingDate',
    label: 'Packing Date (MM/YYYY)',
    inputType: 'text',
    placeholder: 'e.g. 01/2026',
    section: 'traceability',
  },
  {
    key: 'expiryDate',
    label: 'Expiry / Best Before Date (MM/YYYY)',
    inputType: 'text',
    placeholder: 'e.g. 12/2027',
    section: 'traceability',
  },
  {
    key: 'batchNumber',
    label: 'Batch / Lot Number',
    inputType: 'text',
    placeholder: 'e.g. BN-26A041',
    section: 'traceability',
  },
  {
    key: 'fssaiLicense',
    label: '14-Digit FSSAI License Number',
    inputType: 'text',
    placeholder: 'e.g. 10014011001892',
    section: 'traceability',
  },
];
