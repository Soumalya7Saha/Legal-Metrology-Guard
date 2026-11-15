import type { Inspection } from '@/types';

export interface NoticeLM01Data {
  noticeNumber: string;
  issueDateFormatted: string;
  sectionCited: string;
  statutorySummary: string;
  verificationHash: string;
  qrMatrix: boolean[][];
}

function simpleHash(input: string): string {
  let h1 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h1 ^= input.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return Math.abs(h1 >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

function generateDeterministicQrMatrix(seedText: string, size = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[r0 + r][c0 + c] = border || inner;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let state = 0x9e3779b9;
  for (let i = 0; i < seedText.length; i++) {
    state = Math.imul(state ^ seedText.charCodeAt(i), 0x85ebca6b);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      state = Math.imul(state ^ (r * 31 + c * 17), 0xc2b2ae35);
      matrix[r][c] = ((state >>> 16) & 1) === 1;
    }
  }

  return matrix;
}

export class ReportGenerator {
  static buildNotice(inspection: Inspection): NoticeLM01Data {
    const hash = simpleHash(
      `${inspection.inspectionNumber}|${inspection.productName}|${inspection.result.score}`
    );
    const dateObj = new Date(inspection.updatedAt || inspection.createdAt);
    const issueDateFormatted = dateObj.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const isCompliant = inspection.result.status === 'COMPLIANT';
    const sectionCited = isCompliant
      ? 'Rule 6, Legal Metrology (Packaged Commodities) Rules, 2011 — Inspection Clearance'
      : 'Section 18 & Section 36(1), Legal Metrology Act, 2009 r/w Rule 6, LM(PC) Rules, 2011';

    const statutorySummary = isCompliant
      ? 'All verified declarations conform to mandatory requirements under the Legal Metrology (Packaged Commodities) Rules, 2011.'
      : `${inspection.result.violations.length} statutory non-conformity finding(s) detected. Show cause within 15 days why compounding/prosecution should not be initiated.`;

    const qrPayload = `LM-01|${inspection.inspectionNumber}|${inspection.result.status}|${inspection.result.score}|${hash}`;
    return {
      noticeNumber: `LM-01/${inspection.inspectionNumber}`,
      issueDateFormatted,
      sectionCited,
      statutorySummary,
      verificationHash: `DLM-IN-${hash}`,
      qrMatrix: generateDeterministicQrMatrix(qrPayload),
    };
  }
}
