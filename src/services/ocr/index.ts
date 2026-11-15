import type { IOCRService } from './IOCRService';
import { MockOCRService } from './MockOCRService';
import { RealOCRService } from './RealOCRService';

export type { IOCRService, OCRInput, OCROutput } from './IOCRService';
export { MockOCRService } from './MockOCRService';
export { RealOCRService } from './RealOCRService';

export function getOCRService(useMock = false): IOCRService {
  return useMock ? new MockOCRService() : new RealOCRService();
}
