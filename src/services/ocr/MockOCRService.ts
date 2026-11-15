import { DEMO_PRODUCTS } from '../../data/mockProducts.ts';
import { DECLARATION_FIELDS_META } from '../../lib/constants.ts';
import type { ExtractedField } from '../../types/index.ts';
import type { IOCRService, OCRInput, OCROutput } from './IOCRService.ts';

export function buildGenericMockFields(): ExtractedField[] {
  return DECLARATION_FIELDS_META.map((meta, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const defaultValues: Record<string, string | boolean | number> = {
      productName: 'Uploaded Commodity Sample',
      commodityName: 'Pre-Packaged Consumer Commodity',
      netQuantity: '500',
      netQuantityUnit: 'g',
      mrp: '₹180.00',
      mrpTaxClause: true,
      unitSalePrice: '₹0.36/g',
      manufacturerName: 'Standard Consumer Goods Pvt. Ltd.',
      manufacturerAddress: 'Plot 12, Industrial Area Phase I, Chandigarh',
      pincode: '160002',
      isImported: false,
      countryOfOrigin: 'India',
      packerImporterName: '',
      importerRegistration: '',
      customerCareName: 'Consumer Care Cell',
      customerCarePhone: '1800-110-2200',
      customerCareEmail: 'care@standardgoods.in',
      mfgDate: '02/2026',
      packingDate: '02/2026',
      expiryDate: '01/2027',
      batchNumber: 'SCG-26B-108',
      fssaiLicense: '10018012000491',
      fontHeightMm: 4,
    };

    return {
      key: meta.key,
      label: meta.label,
      value: defaultValues[meta.key] ?? '',
      confidence: meta.key === 'fontHeightMm' ? 0.56 : 0.84,
      boundingBox: {
        x: 6 + col * 46,
        y: 12 + row * 7,
        w: 40,
        h: 5.5,
      },
      source: 'ocr',
    };
  });
}

export class MockOCRService implements IOCRService {
  async extract(input: OCRInput): Promise<OCROutput> {
    if (input.demoId) {
      const demo = DEMO_PRODUCTS.find((p) => p.id === input.demoId);
      if (demo) {
        return {
          fields: demo.declarations.map((f) => ({ ...f, boundingBox: { ...f.boundingBox } })),
          source: 'mock-fallback',
          note: `Offline Demo Mode extraction loaded for ${demo.productName}.`,
        };
      }
    }

    return {
      fields: buildGenericMockFields(),
      source: 'mock-fallback',
      note: 'OpenRouter vision API key not configured or unavailable — loaded offline OCR template for inspector verification.',
    };
  }
}
