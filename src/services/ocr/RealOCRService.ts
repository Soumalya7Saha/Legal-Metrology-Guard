import type { ApiResponse } from '@/types';
import type { IOCRService, OCRInput, OCROutput } from './IOCRService';
import { MockOCRService } from './MockOCRService';

export class RealOCRService implements IOCRService {
  private fallback = new MockOCRService();

  async extract(input: OCRInput): Promise<OCROutput> {
    if (input.demoId) {
      return this.fallback.extract(input);
    }

    try {
      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: input.imageBase64,
          mimeType: input.mimeType,
        }),
      });

      const json = (await res.json()) as ApiResponse<OCROutput>;
      if (!res.ok || !json.ok || !json.data) {
        const fallbackResult = await this.fallback.extract(input);
        return {
          ...fallbackResult,
          note: json.error || 'Vision OCR unavailable; switched to offline OCR fallback.',
        };
      }
      return json.data;
    } catch {
      const fallbackResult = await this.fallback.extract(input);
      return {
        ...fallbackResult,
        note: 'Network or OCR endpoint error; switched to offline OCR fallback.',
      };
    }
  }
}
