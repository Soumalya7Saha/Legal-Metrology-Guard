import type { ExtractedField } from '../../types/index.ts';

export interface OCRInput {
  imageBase64: string;
  mimeType: string;
  demoId?: string;
}

export interface OCROutput {
  fields: ExtractedField[];
  source: 'gemini' | 'openrouter' | 'mock-fallback';
  note?: string;
}

export interface IOCRService {
  extract(input: OCRInput): Promise<OCROutput>;
}
