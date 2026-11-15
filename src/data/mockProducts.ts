import type { CommodityCategory, ExtractedField } from '../types/index.ts';

export interface DemoProduct {
  id: string;
  shortTitle: string;
  productName: string;
  commodityType: CommodityCategory;
  expectedStatus: 'COMPLIANT' | 'NEEDS_REVIEW' | 'NON_COMPLIANT';
  expectedScore: number;
  testFocus: string;
  imageUrl: string;
  declarations: ExtractedField[];
}

function encodeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const RICE_SVG = encodeSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540" width="800" height="540">
  <rect width="800" height="540" fill="#F6F3EC"/>
  <rect x="28" y="24" width="744" height="492" rx="16" fill="#FFFDF8" stroke="#1B4332" stroke-width="3"/>
  <rect x="28" y="24" width="744" height="86" rx="14" fill="#1B4332"/>
  <text x="56" y="64" font-family="sans-serif" font-size="26" font-weight="700" fill="#FFFFFF">SHREE ANNAPURNA</text>
  <text x="56" y="92" font-family="sans-serif" font-size="16" font-weight="500" fill="#D8F3DC">AGED EXTRA LONG GRAIN BASMATI RICE</text>
  <rect x="708" y="42" width="38" height="38" rx="4" fill="#FFFFFF"/>
  <rect x="714" y="48" width="26" height="26" fill="none" stroke="#138808" stroke-width="2.5"/>
  <circle cx="727" cy="61" r="7" fill="#138808"/>

  <!-- Left Panel: Principal Display Panel Declarations -->
  <rect x="48" y="132" width="340" height="190" rx="8" fill="#F0F7F4" stroke="#B7E4C7"/>
  <text x="64" y="160" font-family="sans-serif" font-size="13" font-weight="700" fill="#1B4332">GENERIC NAME: Basmati Rice</text>
  <text x="64" y="198" font-family="sans-serif" font-size="26" font-weight="700" fill="#0B2545">NET QUANTITY: 5 kg</text>
  <text x="64" y="232" font-family="sans-serif" font-size="18" font-weight="700" fill="#0B2545">MRP ₹625.00</text>
  <text x="64" y="254" font-family="sans-serif" font-size="12" fill="#334155">(Inclusive of all taxes)</text>
  <text x="64" y="286" font-family="sans-serif" font-size="15" font-weight="700" fill="#134074">Unit Sale Price: ₹125.00/kg</text>
  <text x="64" y="308" font-family="sans-serif" font-size="11" fill="#64748B">Numeral Print Height: 6.0 mm</text>

  <!-- Right Panel: Statutory Manufacturer & Traceability -->
  <rect x="410" y="132" width="340" height="360" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="428" y="160" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">MFD &amp; PACKED BY:</text>
  <text x="428" y="180" font-family="sans-serif" font-size="13" font-weight="600" fill="#1E293B">Annapurna Agro Mills Pvt. Ltd.</text>
  <text x="428" y="200" font-family="sans-serif" font-size="12" fill="#475569">Plot 42, Sector 3, Taraori Industrial Area,</text>
  <text x="428" y="218" font-family="sans-serif" font-size="12" fill="#475569">Karnal, Haryana - 132116 | Country of Origin: India</text>

  <line x1="428" y1="234" x2="732" y2="234" stroke="#E2E8F0"/>
  <text x="428" y="256" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">CONSUMER CARE CELL:</text>
  <text x="428" y="276" font-family="sans-serif" font-size="12" fill="#334155">Consumer Grievance Officer</text>
  <text x="428" y="294" font-family="sans-serif" font-size="12" fill="#334155">Toll-Free: 1800-112-4500</text>
  <text x="428" y="312" font-family="sans-serif" font-size="12" fill="#0066CC">Email: care@annapurnarice.in</text>

  <line x1="428" y1="330" x2="732" y2="330" stroke="#E2E8F0"/>
  <text x="428" y="352" font-family="monospace" font-size="13" fill="#0F172A">PKD: 01/2026 | BEST BEFORE: 12/2027</text>
  <text x="428" y="376" font-family="monospace" font-size="13" fill="#0F172A">BATCH NO: ANP-26A-0419</text>
  <rect x="428" y="396" width="304" height="36" rx="4" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="440" y="419" font-family="monospace" font-size="13" font-weight="700" fill="#0B2545">FSSAI Lic. No. 10014064000412</text>

  <!-- Barcode -->
  <rect x="48" y="348" width="340" height="144" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <g fill="#0F172A">
    <rect x="86" y="370" width="4" height="84"/>
    <rect x="94" y="370" width="2" height="84"/>
    <rect x="102" y="370" width="6" height="84"/>
    <rect x="114" y="370" width="3" height="84"/>
    <rect x="122" y="370" width="5" height="84"/>
    <rect x="134" y="370" width="2" height="84"/>
    <rect x="142" y="370" width="6" height="84"/>
    <rect x="154" y="370" width="3" height="84"/>
    <rect x="164" y="370" width="4" height="84"/>
    <rect x="174" y="370" width="2" height="84"/>
    <rect x="182" y="370" width="6" height="84"/>
    <rect x="194" y="370" width="3" height="84"/>
    <rect x="204" y="370" width="5" height="84"/>
    <rect x="216" y="370" width="2" height="84"/>
    <rect x="224" y="370" width="4" height="84"/>
    <rect x="234" y="370" width="6" height="84"/>
    <rect x="248" y="370" width="2" height="84"/>
    <rect x="256" y="370" width="4" height="84"/>
    <rect x="266" y="370" width="5" height="84"/>
    <rect x="278" y="370" width="3" height="84"/>
    <rect x="288" y="370" width="6" height="84"/>
    <rect x="300" y="370" width="2" height="84"/>
    <rect x="310" y="370" width="4" height="84"/>
    <rect x="322" y="370" width="5" height="84"/>
  </g>
  <text x="142" y="476" font-family="monospace" font-size="13" fill="#334155">8 901425 005128</text>
</svg>
`);

const MUSTARD_OIL_SVG = encodeSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540" width="800" height="540">
  <rect width="800" height="540" fill="#FEFCE8"/>
  <rect x="28" y="24" width="744" height="492" rx="16" fill="#FFFFFF" stroke="#CA8A04" stroke-width="3"/>
  <rect x="28" y="24" width="744" height="84" rx="14" fill="#854D0E"/>
  <text x="56" y="64" font-family="sans-serif" font-size="26" font-weight="700" fill="#FEF08A">FRESHHARVEST KACHI GHANI</text>
  <text x="56" y="90" font-family="sans-serif" font-size="15" fill="#FEF9C3">COLD PRESSED MUSTARD OIL (SARSO TEL)</text>

  <rect x="48" y="132" width="340" height="210" rx="8" fill="#FFFBEB" stroke="#FDE047"/>
  <text x="64" y="160" font-family="sans-serif" font-size="13" font-weight="700" fill="#713F12">COMMODITY: Mustard Oil</text>
  <text x="64" y="198" font-family="sans-serif" font-size="26" font-weight="700" fill="#0B2545">NET QTY: 1 l</text>
  <text x="64" y="232" font-family="sans-serif" font-size="18" font-weight="700" fill="#0B2545">MRP ₹210.00</text>
  <text x="64" y="254" font-family="sans-serif" font-size="12" fill="#475569">(inclusive of all taxes)</text>
  <text x="64" y="286" font-family="sans-serif" font-size="15" font-weight="700" fill="#134074">USP: ₹210.00/l</text>
  <text x="64" y="314" font-family="sans-serif" font-size="11" fill="#64748B">Numeral Height: 4.5 mm</text>

  <rect x="410" y="132" width="340" height="360" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="428" y="160" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">PACKED &amp; MARKETED BY:</text>
  <text x="428" y="180" font-family="sans-serif" font-size="13" font-weight="600" fill="#1E293B">FreshHarvest Oil Mills Ltd.</text>
  <text x="428" y="200" font-family="sans-serif" font-size="12" fill="#475569">E-18, Matsya Industrial Area, Alwar,</text>
  <text x="428" y="218" font-family="sans-serif" font-size="12" fill="#475569">Rajasthan - 301030 | Origin: India</text>

  <line x1="428" y1="234" x2="732" y2="234" stroke="#E2E8F0"/>
  <text x="428" y="256" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">CONSUMER CARE:</text>
  <text x="428" y="276" font-family="sans-serif" font-size="12" fill="#334155">Quality Desk · +91-144-2884510</text>
  <!-- Shrink sleeve glare / blur effect on email -->
  <rect x="426" y="288" width="286" height="26" rx="4" fill="#FEF3C7" stroke="#F59E0B" stroke-dasharray="4 3"/>
  <text x="434" y="305" font-family="sans-serif" font-size="12" fill="#92400E" opacity="0.65">care@freshharvest.in (Shrink-sleeve glare)</text>

  <line x1="428" y1="328" x2="732" y2="328" stroke="#E2E8F0"/>
  <rect x="426" y="340" width="306" height="30" rx="4" fill="#FEF2F2" stroke="#FCA5A5"/>
  <text x="434" y="360" font-family="monospace" font-size="12" font-weight="700" fill="#B91C1C">PKD: JAN'26  |  EXP: 12M</text>
  <text x="428" y="394" font-family="monospace" font-size="13" fill="#0F172A">BATCH: FH-MO-9021</text>
  <rect x="428" y="414" width="304" height="34" rx="4" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="440" y="436" font-family="monospace" font-size="13" font-weight="700" fill="#0B2545">FSSAI Lic. No. 12218026000845</text>

  <rect x="48" y="364" width="340" height="128" rx="8" fill="#FFFBEB" stroke="#FDE68A"/>
  <text x="64" y="392" font-family="sans-serif" font-size="12" font-weight="700" fill="#92400E">SHRINK SLEEVE DISTORTION ZONE</text>
  <text x="64" y="416" font-family="sans-serif" font-size="12" fill="#78350F">OCR flagged email confidence at 44%</text>
  <text x="64" y="436" font-family="sans-serif" font-size="12" fill="#78350F">Non-standard date notation detected: JAN'26 / 12M</text>
</svg>
`);

const CHIPS_SVG = encodeSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540" width="800" height="540">
  <rect width="800" height="540" fill="#FFF1F2"/>
  <rect x="28" y="24" width="744" height="492" rx="16" fill="#FFFFFF" stroke="#BE123C" stroke-width="3"/>
  <rect x="28" y="24" width="744" height="86" rx="14" fill="#9F1239"/>
  <text x="56" y="64" font-family="sans-serif" font-size="28" font-weight="700" fill="#FFFFFF">CRISPYBITE MASALA</text>
  <text x="56" y="92" font-family="sans-serif" font-size="14" fill="#FFE4E6">SPICY CRUNCH SNACK PACK (GENERIC NAME OMITTED)</text>

  <rect x="48" y="132" width="340" height="216" rx="8" fill="#FFF1F2" stroke="#FDA4AF"/>
  <text x="64" y="160" font-family="sans-serif" font-size="12" font-weight="700" fill="#9F1239">GENERIC NAME: [NOT PRINTED ON PDP]</text>
  <text x="64" y="198" font-family="sans-serif" font-size="26" font-weight="700" fill="#0B2545">NET WEIGHT: 150 g</text>
  <text x="64" y="232" font-family="sans-serif" font-size="18" font-weight="700" fill="#0B2545">MRP ₹45.00</text>
  <text x="64" y="254" font-family="sans-serif" font-size="12" fill="#475569">(Inclusive of all taxes)</text>
  <rect x="64" y="274" width="304" height="32" rx="4" fill="#FEE2E2" stroke="#EF4444" stroke-dasharray="4 3"/>
  <text x="74" y="294" font-family="sans-serif" font-size="12" font-weight="700" fill="#B91C1C">USP MISSING (&gt;100 g REQUIRES ₹/g)</text>
  <text x="64" y="330" font-family="sans-serif" font-size="11" fill="#64748B">Numeral Print Height: 2.5 mm</text>

  <rect x="410" y="132" width="340" height="360" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="428" y="160" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">MANUFACTURED BY:</text>
  <text x="428" y="180" font-family="sans-serif" font-size="13" font-weight="600" fill="#1E293B">CrispyBite Snacks India Pvt. Ltd.</text>
  <text x="428" y="200" font-family="sans-serif" font-size="12" fill="#475569">Survey 88, Sanand GIDC Phase II,</text>
  <text x="428" y="218" font-family="sans-serif" font-size="12" fill="#475569">Ahmedabad, Gujarat - 382110 | India</text>

  <line x1="428" y1="236" x2="732" y2="236" stroke="#E2E8F0"/>
  <text x="428" y="258" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">CUSTOMER FEEDBACK:</text>
  <text x="428" y="278" font-family="sans-serif" font-size="12" fill="#334155">Customer Care Desk · 1800-209-8811</text>
  <rect x="426" y="290" width="296" height="24" rx="4" fill="#FEE2E2" stroke="#EF4444"/>
  <text x="434" y="306" font-family="sans-serif" font-size="12" font-weight="700" fill="#B91C1C">EMAIL ADDRESS NOT DECLARED</text>

  <line x1="428" y1="330" x2="732" y2="330" stroke="#E2E8F0"/>
  <text x="428" y="352" font-family="monospace" font-size="13" fill="#0F172A">PKD: 02/2026 | BEST BEFORE: 08/2026</text>
  <text x="428" y="376" font-family="monospace" font-size="13" fill="#0F172A">LOT NO: CB26-M14</text>
  <rect x="428" y="396" width="304" height="34" rx="4" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="440" y="418" font-family="monospace" font-size="13" font-weight="700" fill="#0B2545">FSSAI Lic. No. 10720026000511</text>
</svg>
`);

const FACEWASH_SVG = encodeSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540" width="800" height="540">
  <rect width="800" height="540" fill="#EFF6FF"/>
  <rect x="28" y="24" width="744" height="492" rx="16" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="3"/>
  <rect x="28" y="24" width="744" height="86" rx="14" fill="#1E3A8A"/>
  <text x="56" y="64" font-family="sans-serif" font-size="26" font-weight="700" fill="#FFFFFF">GLOWSKIN KOREAN FACE WASH</text>
  <text x="56" y="92" font-family="sans-serif" font-size="14" fill="#DBEAFE">IMPORTED COSMETIC CLEANSER (NO INDIAN IMPORTER STICKER)</text>

  <rect x="48" y="132" width="340" height="216" rx="8" fill="#EFF6FF" stroke="#93C5FD"/>
  <text x="64" y="160" font-family="sans-serif" font-size="13" font-weight="700" fill="#1E3A8A">COMMODITY: Foaming Face Wash</text>
  <text x="64" y="198" font-family="sans-serif" font-size="26" font-weight="700" fill="#0B2545">NET VOL: 100 ml</text>
  <rect x="64" y="214" width="304" height="46" rx="4" fill="#FEE2E2" stroke="#EF4444"/>
  <text x="74" y="234" font-family="sans-serif" font-size="15" font-weight="700" fill="#B91C1C">PRICE: ₹999.00</text>
  <text x="74" y="252" font-family="sans-serif" font-size="11" fill="#991B1B">Missing "Inclusive of all taxes" clause</text>
  <text x="64" y="286" font-family="sans-serif" font-size="12" fill="#475569">USP not mandatory (Net Vol ≤ 100 ml)</text>
  <text x="64" y="314" font-family="sans-serif" font-size="11" fill="#64748B">Numeral Print Height: 2.5 mm</text>

  <rect x="410" y="132" width="340" height="360" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="428" y="160" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">MANUFACTURER (FOREIGN):</text>
  <text x="428" y="180" font-family="sans-serif" font-size="13" font-weight="600" fill="#1E293B">K-Beauty Labs Co., Ltd.</text>
  <text x="428" y="200" font-family="sans-serif" font-size="12" fill="#B91C1C">412 Teheran-ro, Gangnam-gu, Seoul (No PIN)</text>

  <rect x="426" y="218" width="308" height="72" rx="6" fill="#FEE2E2" stroke="#EF4444" stroke-dasharray="5 3"/>
  <text x="438" y="242" font-family="sans-serif" font-size="12" font-weight="700" fill="#B91C1C">RULE 6(1)(b) VIOLATION:</text>
  <text x="438" y="262" font-family="sans-serif" font-size="12" fill="#991B1B">Country of Origin: MISSING</text>
  <text x="438" y="280" font-family="sans-serif" font-size="12" fill="#991B1B">Indian Importer Name &amp; IEC: MISSING</text>

  <line x1="428" y1="306" x2="732" y2="306" stroke="#E2E8F0"/>
  <text x="428" y="328" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">CONSUMER CARE:</text>
  <text x="428" y="348" font-family="sans-serif" font-size="12" fill="#334155">GlowSkin Care Desk · +91-22-40981122</text>
  <text x="428" y="366" font-family="sans-serif" font-size="12" fill="#0066CC">support@glowskincare.in</text>

  <line x1="428" y1="384" x2="732" y2="384" stroke="#E2E8F0"/>
  <text x="428" y="406" font-family="monospace" font-size="13" fill="#0F172A">MFG: 11/2025 | EXP: 10/2028</text>
  <text x="428" y="430" font-family="monospace" font-size="13" fill="#0F172A">BATCH: KR-GS-8821</text>
</svg>
`);

const PROTEIN_BAR_SVG = encodeSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540" width="800" height="540">
  <rect width="800" height="540" fill="#F8FAFC"/>
  <rect x="28" y="24" width="744" height="492" rx="16" fill="#FFFFFF" stroke="#0F172A" stroke-width="3"/>
  <rect x="28" y="24" width="744" height="86" rx="14" fill="#0F172A"/>
  <text x="56" y="64" font-family="sans-serif" font-size="26" font-weight="700" fill="#F59E0B">POWERMAX PRO PROTEIN BAR</text>
  <text x="56" y="92" font-family="sans-serif" font-size="14" fill="#E2E8F0">HIGH PROTEIN NUTRITION BAR (CHOCOLATE FUDGE)</text>

  <rect x="48" y="132" width="340" height="216" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
  <text x="64" y="160" font-family="sans-serif" font-size="13" font-weight="700" fill="#0B2545">COMMODITY: Protein Nutrition Bar</text>
  <rect x="64" y="174" width="304" height="38" rx="4" fill="#FEE2E2" stroke="#EF4444"/>
  <text x="74" y="200" font-family="sans-serif" font-size="22" font-weight="700" fill="#B91C1C">NET WT: 60 gms (ILLEGAL UNIT)</text>
  <rect x="64" y="222" width="304" height="44" rx="4" fill="#FEE2E2" stroke="#EF4444"/>
  <text x="74" y="242" font-family="sans-serif" font-size="16" font-weight="700" fill="#B91C1C">MRP Rs. 99</text>
  <text x="74" y="258" font-family="sans-serif" font-size="11" fill="#991B1B">No "inclusive of all taxes" clause</text>
  <text x="64" y="294" font-family="sans-serif" font-size="12" fill="#475569">Numeral Height: 2.2 mm (Rule 9 OK)</text>

  <rect x="410" y="132" width="340" height="360" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="428" y="160" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">MANUFACTURED BY:</text>
  <text x="428" y="180" font-family="sans-serif" font-size="13" font-weight="600" fill="#1E293B">PowerMax Nutrition Pvt. Ltd.</text>
  <rect x="426" y="190" width="304" height="28" rx="4" fill="#FEE2E2" stroke="#EF4444"/>
  <text x="434" y="209" font-family="sans-serif" font-size="12" font-weight="700" fill="#B91C1C">MIDC Industrial Area, Pune (NO PIN)</text>

  <line x1="428" y1="234" x2="732" y2="234" stroke="#E2E8F0"/>
  <text x="428" y="256" font-family="sans-serif" font-size="12" font-weight="700" fill="#0B2545">CONSUMER HELPLINE:</text>
  <text x="428" y="276" font-family="sans-serif" font-size="12" fill="#334155">Nutrition Support · 1800-266-9100</text>
  <text x="428" y="294" font-family="sans-serif" font-size="12" fill="#0066CC">care@powermaxnutrition.in</text>

  <line x1="428" y1="312" x2="732" y2="312" stroke="#E2E8F0"/>
  <text x="428" y="336" font-family="monospace" font-size="13" fill="#0F172A">MFG: 01/2026 | EXP: 12/2026</text>
  <rect x="426" y="348" width="304" height="28" rx="4" fill="#FEE2E2" stroke="#EF4444"/>
  <text x="434" y="366" font-family="monospace" font-size="12" font-weight="700" fill="#B91C1C">BATCH NO: [MISSING / UNPRINTED]</text>
  <rect x="428" y="392" width="304" height="34" rx="4" fill="#F8FAFC" stroke="#94A3B8"/>
  <text x="440" y="414" font-family="monospace" font-size="13" font-weight="700" fill="#0B2545">FSSAI Lic. No. 11521036000284</text>
</svg>
`);

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: 'demo-annapurna-rice',
    shortTitle: 'Annapurna Rice (5 kg)',
    productName: 'Shree Annapurna Basmati Rice (5 kg)',
    commodityType: 'FOOD',
    expectedStatus: 'COMPLIANT',
    expectedScore: 98,
    testFocus: 'Full address + PIN, SI units (5 kg), valid USP (₹125/kg), dual customer care contacts',
    imageUrl: RICE_SVG,
    declarations: [
      { key: 'productName', label: 'Brand / Product Title', value: 'Shree Annapurna Basmati Rice', confidence: 0.98, boundingBox: { x: 6, y: 6, w: 46, h: 10 }, source: 'ocr' },
      { key: 'commodityName', label: 'Generic Commodity Name', value: 'Basmati Rice', confidence: 0.97, boundingBox: { x: 7, y: 26, w: 32, h: 6 }, source: 'ocr' },
      { key: 'netQuantity', label: 'Net Quantity Value', value: '5', confidence: 0.99, boundingBox: { x: 7, y: 32, w: 28, h: 8 }, source: 'ocr' },
      { key: 'netQuantityUnit', label: 'Net Quantity SI Unit', value: 'kg', confidence: 0.99, boundingBox: { x: 30, y: 32, w: 9, h: 8 }, source: 'ocr' },
      { key: 'mrp', label: 'MRP', value: '₹625.00', confidence: 0.99, boundingBox: { x: 7, y: 39, w: 25, h: 7 }, source: 'ocr' },
      { key: 'mrpTaxClause', label: 'Inclusive of All Taxes Clause', value: true, confidence: 0.96, boundingBox: { x: 7, y: 45, w: 26, h: 5 }, source: 'ocr' },
      { key: 'unitSalePrice', label: 'Unit Sale Price', value: '₹125.00/kg', confidence: 0.98, boundingBox: { x: 7, y: 50, w: 34, h: 6 }, source: 'ocr' },
      { key: 'fontHeightMm', label: 'Numeral Height (mm)', value: 6, confidence: 0.55, boundingBox: { x: 7, y: 55, w: 26, h: 5 }, source: 'ocr' },
      { key: 'manufacturerName', label: 'Manufacturer / Packer Name', value: 'Annapurna Agro Mills Pvt. Ltd.', confidence: 0.97, boundingBox: { x: 52, y: 30, w: 36, h: 6 }, source: 'ocr' },
      { key: 'manufacturerAddress', label: 'Premises Address', value: 'Plot 42, Sector 3, Taraori Industrial Area, Karnal, Haryana', confidence: 0.95, boundingBox: { x: 52, y: 35, w: 40, h: 9 }, source: 'ocr' },
      { key: 'pincode', label: '6-Digit PIN Code', value: '132116', confidence: 0.98, boundingBox: { x: 64, y: 38, w: 12, h: 5 }, source: 'ocr' },
      { key: 'isImported', label: 'Imported Commodity', value: false, confidence: 0.99, boundingBox: { x: 74, y: 38, w: 18, h: 5 }, source: 'ocr' },
      { key: 'countryOfOrigin', label: 'Country of Origin', value: 'India', confidence: 0.99, boundingBox: { x: 74, y: 38, w: 18, h: 5 }, source: 'ocr' },
      { key: 'packerImporterName', label: 'Indian Importer Details', value: '', confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'importerRegistration', label: 'Importer Registration', value: '', confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'customerCareName', label: 'Consumer Care Officer', value: 'Consumer Grievance Officer', confidence: 0.94, boundingBox: { x: 52, y: 48, w: 34, h: 5 }, source: 'ocr' },
      { key: 'customerCarePhone', label: 'Consumer Helpline Phone', value: '1800-112-4500', confidence: 0.96, boundingBox: { x: 52, y: 52, w: 30, h: 4 }, source: 'ocr' },
      { key: 'customerCareEmail', label: 'Consumer Care Email', value: 'care@annapurnarice.in', confidence: 0.96, boundingBox: { x: 52, y: 56, w: 34, h: 4 }, source: 'ocr' },
      { key: 'mfgDate', label: 'Manufacturing Date', value: '01/2026', confidence: 0.97, boundingBox: { x: 52, y: 63, w: 18, h: 4 }, source: 'ocr' },
      { key: 'packingDate', label: 'Packing Date', value: '01/2026', confidence: 0.97, boundingBox: { x: 52, y: 63, w: 18, h: 4 }, source: 'ocr' },
      { key: 'expiryDate', label: 'Expiry / Best Before Date', value: '12/2027', confidence: 0.97, boundingBox: { x: 70, y: 63, w: 22, h: 4 }, source: 'ocr' },
      { key: 'batchNumber', label: 'Batch / Lot Number', value: 'ANP-26A-0419', confidence: 0.98, boundingBox: { x: 52, y: 67, w: 30, h: 4 }, source: 'ocr' },
      { key: 'fssaiLicense', label: '14-Digit FSSAI License', value: '10014064000412', confidence: 0.99, boundingBox: { x: 52, y: 73, w: 38, h: 7 }, source: 'ocr' },
    ],
  },
  {
    id: 'demo-freshharvest-oil',
    shortTitle: 'FreshHarvest Oil (1 L)',
    productName: 'FreshHarvest Mustard Oil (1 L)',
    commodityType: 'FOOD',
    expectedStatus: 'NEEDS_REVIEW',
    expectedScore: 82,
    testFocus: 'Customer care email low confidence (blurred on shrink sleeve), non-standard date abbreviation',
    imageUrl: MUSTARD_OIL_SVG,
    declarations: [
      { key: 'productName', label: 'Brand / Product Title', value: 'FreshHarvest Kachi Ghani Mustard Oil', confidence: 0.97, boundingBox: { x: 6, y: 6, w: 50, h: 10 }, source: 'ocr' },
      { key: 'commodityName', label: 'Generic Commodity Name', value: 'Mustard Oil', confidence: 0.96, boundingBox: { x: 7, y: 26, w: 30, h: 6 }, source: 'ocr' },
      { key: 'netQuantity', label: 'Net Quantity Value', value: '1', confidence: 0.98, boundingBox: { x: 7, y: 32, w: 24, h: 8 }, source: 'ocr' },
      { key: 'netQuantityUnit', label: 'Net Quantity SI Unit', value: 'l', confidence: 0.96, boundingBox: { x: 26, y: 32, w: 8, h: 8 }, source: 'ocr' },
      { key: 'mrp', label: 'MRP', value: '₹210.00', confidence: 0.98, boundingBox: { x: 7, y: 39, w: 25, h: 7 }, source: 'ocr' },
      { key: 'mrpTaxClause', label: 'Inclusive of All Taxes Clause', value: true, confidence: 0.95, boundingBox: { x: 7, y: 45, w: 26, h: 5 }, source: 'ocr' },
      { key: 'unitSalePrice', label: 'Unit Sale Price', value: '₹210.00/l', confidence: 0.96, boundingBox: { x: 7, y: 50, w: 28, h: 6 }, source: 'ocr' },
      { key: 'fontHeightMm', label: 'Numeral Height (mm)', value: 4.5, confidence: 0.92, boundingBox: { x: 7, y: 55, w: 25, h: 5 }, source: 'ocr' },
      { key: 'manufacturerName', label: 'Manufacturer / Packer Name', value: 'FreshHarvest Oil Mills Ltd.', confidence: 0.95, boundingBox: { x: 52, y: 30, w: 34, h: 6 }, source: 'ocr' },
      { key: 'manufacturerAddress', label: 'Premises Address', value: 'E-18, Matsya Industrial Area, Alwar, Rajasthan', confidence: 0.94, boundingBox: { x: 52, y: 35, w: 38, h: 8 }, source: 'ocr' },
      { key: 'pincode', label: '6-Digit PIN Code', value: '301030', confidence: 0.96, boundingBox: { x: 60, y: 38, w: 12, h: 5 }, source: 'ocr' },
      { key: 'isImported', label: 'Imported Commodity', value: false, confidence: 0.99, boundingBox: { x: 72, y: 38, w: 16, h: 5 }, source: 'ocr' },
      { key: 'countryOfOrigin', label: 'Country of Origin', value: 'India', confidence: 0.98, boundingBox: { x: 72, y: 38, w: 16, h: 5 }, source: 'ocr' },
      { key: 'packerImporterName', label: 'Indian Importer Details', value: '', confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'importerRegistration', label: 'Importer Registration', value: '', confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'customerCareName', label: 'Consumer Care Officer', value: 'Quality Desk', confidence: 0.9, boundingBox: { x: 52, y: 48, w: 22, h: 4 }, source: 'ocr' },
      { key: 'customerCarePhone', label: 'Consumer Helpline Phone', value: '+91-144-2884510', confidence: 0.89, boundingBox: { x: 66, y: 48, w: 24, h: 4 }, source: 'ocr' },
      { key: 'customerCareEmail', label: 'Consumer Care Email', value: 'care@freshharvest.in', confidence: 0.44, boundingBox: { x: 53, y: 53, w: 36, h: 6 }, source: 'ocr' },
      { key: 'mfgDate', label: 'Manufacturing Date', value: "JAN'26", confidence: 0.93, boundingBox: { x: 53, y: 63, w: 18, h: 6 }, source: 'ocr' },
      { key: 'packingDate', label: 'Packing Date', value: "JAN'26", confidence: 0.93, boundingBox: { x: 53, y: 63, w: 18, h: 6 }, source: 'ocr' },
      { key: 'expiryDate', label: 'Expiry / Best Before Date', value: '12M', confidence: 0.91, boundingBox: { x: 71, y: 63, w: 18, h: 6 }, source: 'ocr' },
      { key: 'batchNumber', label: 'Batch / Lot Number', value: 'FH-MO-9021', confidence: 0.95, boundingBox: { x: 52, y: 70, w: 28, h: 5 }, source: 'ocr' },
      { key: 'fssaiLicense', label: '14-Digit FSSAI License', value: '12218026000845', confidence: 0.98, boundingBox: { x: 52, y: 76, w: 38, h: 7 }, source: 'ocr' },
    ],
  },
  {
    id: 'demo-crispybite-chips',
    shortTitle: 'CrispyBite Chips (150 g)',
    productName: 'CrispyBite Masala Potato Chips (150 g)',
    commodityType: 'FOOD',
    expectedStatus: 'NON_COMPLIANT',
    expectedScore: 56,
    testFocus: 'Missing USP on pack > 100 g, missing consumer care email, generic commodity name omitted on PDP',
    imageUrl: CHIPS_SVG,
    declarations: [
      { key: 'productName', label: 'Brand / Product Title', value: 'CrispyBite Masala', confidence: 0.97, boundingBox: { x: 6, y: 6, w: 42, h: 10 }, source: 'ocr' },
      { key: 'commodityName', label: 'Generic Commodity Name', value: '', confidence: 0.91, boundingBox: { x: 7, y: 26, w: 36, h: 6 }, source: 'ocr' },
      { key: 'netQuantity', label: 'Net Quantity Value', value: '150', confidence: 0.98, boundingBox: { x: 7, y: 32, w: 26, h: 8 }, source: 'ocr' },
      { key: 'netQuantityUnit', label: 'Net Quantity SI Unit', value: 'g', confidence: 0.98, boundingBox: { x: 28, y: 32, w: 8, h: 8 }, source: 'ocr' },
      { key: 'mrp', label: 'MRP', value: '₹45.00', confidence: 0.99, boundingBox: { x: 7, y: 39, w: 24, h: 7 }, source: 'ocr' },
      { key: 'mrpTaxClause', label: 'Inclusive of All Taxes Clause', value: true, confidence: 0.95, boundingBox: { x: 7, y: 45, w: 26, h: 5 }, source: 'ocr' },
      { key: 'unitSalePrice', label: 'Unit Sale Price', value: '', confidence: 0.95, boundingBox: { x: 8, y: 50, w: 38, h: 7 }, source: 'ocr' },
      { key: 'fontHeightMm', label: 'Numeral Height (mm)', value: 2.5, confidence: 0.91, boundingBox: { x: 7, y: 58, w: 26, h: 5 }, source: 'ocr' },
      { key: 'manufacturerName', label: 'Manufacturer / Packer Name', value: 'CrispyBite Snacks India Pvt. Ltd.', confidence: 0.96, boundingBox: { x: 52, y: 30, w: 38, h: 6 }, source: 'ocr' },
      { key: 'manufacturerAddress', label: 'Premises Address', value: 'Survey 88, Sanand GIDC Phase II, Ahmedabad, Gujarat', confidence: 0.95, boundingBox: { x: 52, y: 35, w: 38, h: 8 }, source: 'ocr' },
      { key: 'pincode', label: '6-Digit PIN Code', value: '382110', confidence: 0.97, boundingBox: { x: 64, y: 38, w: 12, h: 5 }, source: 'ocr' },
      { key: 'isImported', label: 'Imported Commodity', value: false, confidence: 0.99, boundingBox: { x: 74, y: 38, w: 16, h: 5 }, source: 'ocr' },
      { key: 'countryOfOrigin', label: 'Country of Origin', value: 'India', confidence: 0.99, boundingBox: { x: 74, y: 38, w: 16, h: 5 }, source: 'ocr' },
      { key: 'packerImporterName', label: 'Indian Importer Details', value: '', confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'importerRegistration', label: 'Importer Registration', value: '', confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'customerCareName', label: 'Consumer Care Officer', value: 'Customer Care Desk', confidence: 0.93, boundingBox: { x: 52, y: 48, w: 26, h: 4 }, source: 'ocr' },
      { key: 'customerCarePhone', label: 'Consumer Helpline Phone', value: '1800-209-8811', confidence: 0.95, boundingBox: { x: 66, y: 48, w: 24, h: 4 }, source: 'ocr' },
      { key: 'customerCareEmail', label: 'Consumer Care Email', value: '', confidence: 0.94, boundingBox: { x: 53, y: 53, w: 37, h: 5 }, source: 'ocr' },
      { key: 'mfgDate', label: 'Manufacturing Date', value: '02/2026', confidence: 0.96, boundingBox: { x: 52, y: 63, w: 18, h: 4 }, source: 'ocr' },
      { key: 'packingDate', label: 'Packing Date', value: '02/2026', confidence: 0.96, boundingBox: { x: 52, y: 63, w: 18, h: 4 }, source: 'ocr' },
      { key: 'expiryDate', label: 'Expiry / Best Before Date', value: '08/2026', confidence: 0.96, boundingBox: { x: 70, y: 63, w: 22, h: 4 }, source: 'ocr' },
      { key: 'batchNumber', label: 'Batch / Lot Number', value: 'CB26-M14', confidence: 0.95, boundingBox: { x: 52, y: 67, w: 26, h: 4 }, source: 'ocr' },
      { key: 'fssaiLicense', label: '14-Digit FSSAI License', value: '10720026000511', confidence: 0.98, boundingBox: { x: 52, y: 73, w: 38, h: 7 }, source: 'ocr' },
    ],
  },
  {
    id: 'demo-glowskin-facewash',
    shortTitle: 'GlowSkin Face Wash (100 ml)',
    productName: 'GlowSkin Korean Face Wash (100 ml)',
    commodityType: 'COSMETIC',
    expectedStatus: 'NON_COMPLIANT',
    expectedScore: 42,
    testFocus: 'Imported: missing Indian importer details and missing Country of Origin (Rule 6(1)(b))',
    imageUrl: FACEWASH_SVG,
    declarations: [
      { key: 'productName', label: 'Brand / Product Title', value: 'GlowSkin Korean Face Wash', confidence: 0.98, boundingBox: { x: 6, y: 6, w: 46, h: 10 }, source: 'ocr' },
      { key: 'commodityName', label: 'Generic Commodity Name', value: 'Foaming Face Wash', confidence: 0.96, boundingBox: { x: 7, y: 26, w: 32, h: 6 }, source: 'ocr' },
      { key: 'netQuantity', label: 'Net Quantity Value', value: '100', confidence: 0.98, boundingBox: { x: 7, y: 32, w: 26, h: 8 }, source: 'ocr' },
      { key: 'netQuantityUnit', label: 'Net Quantity SI Unit', value: 'ml', confidence: 0.98, boundingBox: { x: 28, y: 32, w: 8, h: 8 }, source: 'ocr' },
      { key: 'mrp', label: 'MRP', value: '₹999.00', confidence: 0.97, boundingBox: { x: 8, y: 40, w: 26, h: 6 }, source: 'ocr' },
      { key: 'mrpTaxClause', label: 'Inclusive of All Taxes Clause', value: false, confidence: 0.95, boundingBox: { x: 8, y: 44, w: 36, h: 5 }, source: 'ocr' },
      { key: 'unitSalePrice', label: 'Unit Sale Price', value: '', confidence: 0.95, boundingBox: { x: 7, y: 51, w: 28, h: 4 }, source: 'ocr' },
      { key: 'fontHeightMm', label: 'Numeral Height (mm)', value: 2.5, confidence: 0.93, boundingBox: { x: 7, y: 55, w: 25, h: 5 }, source: 'ocr' },
      { key: 'manufacturerName', label: 'Manufacturer / Packer Name', value: 'K-Beauty Labs Co., Ltd.', confidence: 0.95, boundingBox: { x: 52, y: 30, w: 34, h: 6 }, source: 'ocr' },
      { key: 'manufacturerAddress', label: 'Premises Address', value: '412 Teheran-ro, Gangnam-gu, Seoul', confidence: 0.93, boundingBox: { x: 52, y: 35, w: 39, h: 6 }, source: 'ocr' },
      { key: 'pincode', label: '6-Digit PIN Code', value: '', confidence: 0.92, boundingBox: { x: 76, y: 35, w: 14, h: 5 }, source: 'ocr' },
      { key: 'isImported', label: 'Imported Commodity', value: true, confidence: 0.99, boundingBox: { x: 53, y: 41, w: 38, h: 12 }, source: 'ocr' },
      { key: 'countryOfOrigin', label: 'Country of Origin', value: '', confidence: 0.96, boundingBox: { x: 53, y: 44, w: 34, h: 5 }, source: 'ocr' },
      { key: 'packerImporterName', label: 'Indian Importer Details', value: '', confidence: 0.96, boundingBox: { x: 53, y: 48, w: 36, h: 5 }, source: 'ocr' },
      { key: 'importerRegistration', label: 'Importer Registration', value: '', confidence: 0.96, boundingBox: { x: 53, y: 48, w: 36, h: 5 }, source: 'ocr' },
      { key: 'customerCareName', label: 'Consumer Care Officer', value: 'GlowSkin Care Desk', confidence: 0.94, boundingBox: { x: 52, y: 62, w: 26, h: 4 }, source: 'ocr' },
      { key: 'customerCarePhone', label: 'Consumer Helpline Phone', value: '+91-22-40981122', confidence: 0.94, boundingBox: { x: 66, y: 62, w: 24, h: 4 }, source: 'ocr' },
      { key: 'customerCareEmail', label: 'Consumer Care Email', value: 'support@glowskincare.in', confidence: 0.95, boundingBox: { x: 52, y: 66, w: 34, h: 4 }, source: 'ocr' },
      { key: 'mfgDate', label: 'Manufacturing Date', value: '11/2025', confidence: 0.96, boundingBox: { x: 52, y: 73, w: 18, h: 4 }, source: 'ocr' },
      { key: 'packingDate', label: 'Packing Date', value: '11/2025', confidence: 0.96, boundingBox: { x: 52, y: 73, w: 18, h: 4 }, source: 'ocr' },
      { key: 'expiryDate', label: 'Expiry / Best Before Date', value: '10/2028', confidence: 0.96, boundingBox: { x: 70, y: 73, w: 18, h: 4 }, source: 'ocr' },
      { key: 'batchNumber', label: 'Batch / Lot Number', value: 'KR-GS-8821', confidence: 0.96, boundingBox: { x: 52, y: 77, w: 26, h: 4 }, source: 'ocr' },
      { key: 'fssaiLicense', label: '14-Digit FSSAI License', value: '', confidence: 0.99, boundingBox: { x: 52, y: 77, w: 10, h: 4 }, source: 'ocr' },
    ],
  },
  {
    id: 'demo-powermax-protein',
    shortTitle: 'PowerMax Protein Bar (60 g)',
    productName: 'PowerMax Pro Protein Bar (60 g)',
    commodityType: 'SUPPLEMENT',
    expectedStatus: 'NON_COMPLIANT',
    expectedScore: 32,
    testFocus: 'Illegal unit "60 gms", incomplete manufacturer address, missing batch number',
    imageUrl: PROTEIN_BAR_SVG,
    declarations: [
      { key: 'productName', label: 'Brand / Product Title', value: 'PowerMax Pro Protein Bar', confidence: 0.98, boundingBox: { x: 6, y: 6, w: 46, h: 10 }, source: 'ocr' },
      { key: 'commodityName', label: 'Generic Commodity Name', value: 'Protein Nutrition Bar', confidence: 0.96, boundingBox: { x: 7, y: 26, w: 34, h: 6 }, source: 'ocr' },
      { key: 'netQuantity', label: 'Net Quantity Value', value: '60', confidence: 0.98, boundingBox: { x: 8, y: 32, w: 18, h: 7 }, source: 'ocr' },
      { key: 'netQuantityUnit', label: 'Net Quantity SI Unit', value: 'gms', confidence: 0.97, boundingBox: { x: 20, y: 32, w: 25, h: 7 }, source: 'ocr' },
      { key: 'mrp', label: 'MRP', value: 'Rs. 99', confidence: 0.97, boundingBox: { x: 8, y: 41, w: 24, h: 6 }, source: 'ocr' },
      { key: 'mrpTaxClause', label: 'Inclusive of All Taxes Clause', value: false, confidence: 0.96, boundingBox: { x: 8, y: 45, w: 34, h: 5 }, source: 'ocr' },
      { key: 'unitSalePrice', label: 'Unit Sale Price', value: '', confidence: 0.96, boundingBox: { x: 8, y: 50, w: 20, h: 4 }, source: 'ocr' },
      { key: 'fontHeightMm', label: 'Numeral Height (mm)', value: 2.2, confidence: 0.92, boundingBox: { x: 7, y: 53, w: 26, h: 5 }, source: 'ocr' },
      { key: 'manufacturerName', label: 'Manufacturer / Packer Name', value: 'PowerMax Nutrition Pvt. Ltd.', confidence: 0.96, boundingBox: { x: 52, y: 30, w: 35, h: 5 }, source: 'ocr' },
      { key: 'manufacturerAddress', label: 'Premises Address', value: 'MIDC Industrial Area, Pune', confidence: 0.94, boundingBox: { x: 53, y: 35, w: 38, h: 6 }, source: 'ocr' },
      { key: 'pincode', label: '6-Digit PIN Code', value: '', confidence: 0.94, boundingBox: { x: 76, y: 35, w: 14, h: 5 }, source: 'ocr' },
      { key: 'isImported', label: 'Imported Commodity', value: false, confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'countryOfOrigin', label: 'Country of Origin', value: 'India', confidence: 0.97, boundingBox: { x: 52, y: 35, w: 12, h: 4 }, source: 'ocr' },
      { key: 'packerImporterName', label: 'Indian Importer Details', value: '', confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'importerRegistration', label: 'Importer Registration', value: '', confidence: 0.99, boundingBox: { x: 52, y: 30, w: 10, h: 4 }, source: 'ocr' },
      { key: 'customerCareName', label: 'Consumer Care Officer', value: 'Nutrition Support', confidence: 0.94, boundingBox: { x: 52, y: 48, w: 24, h: 4 }, source: 'ocr' },
      { key: 'customerCarePhone', label: 'Consumer Helpline Phone', value: '1800-266-9100', confidence: 0.95, boundingBox: { x: 66, y: 48, w: 24, h: 4 }, source: 'ocr' },
      { key: 'customerCareEmail', label: 'Consumer Care Email', value: 'care@powermaxnutrition.in', confidence: 0.95, boundingBox: { x: 52, y: 52, w: 32, h: 4 }, source: 'ocr' },
      { key: 'mfgDate', label: 'Manufacturing Date', value: '01/2026', confidence: 0.96, boundingBox: { x: 52, y: 60, w: 18, h: 4 }, source: 'ocr' },
      { key: 'packingDate', label: 'Packing Date', value: '01/2026', confidence: 0.96, boundingBox: { x: 52, y: 60, w: 18, h: 4 }, source: 'ocr' },
      { key: 'expiryDate', label: 'Expiry / Best Before Date', value: '12/2026', confidence: 0.96, boundingBox: { x: 70, y: 60, w: 18, h: 4 }, source: 'ocr' },
      { key: 'batchNumber', label: 'Batch / Lot Number', value: '', confidence: 0.94, boundingBox: { x: 53, y: 64, w: 38, h: 6 }, source: 'ocr' },
      { key: 'fssaiLicense', label: '14-Digit FSSAI License', value: '11521036000284', confidence: 0.98, boundingBox: { x: 52, y: 72, w: 38, h: 7 }, source: 'ocr' },
    ],
  },
];
