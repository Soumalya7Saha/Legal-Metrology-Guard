import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from './constants.ts';

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
  sizeBytes?: number;
}

export function validateImageFile(file: File): ImageValidationResult {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      valid: false,
      error: `Unsupported image format "${file.type || 'unknown'}". Please upload JPG, PNG, or WEBP.`,
    };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `Image size (${mb} MB) exceeds the 12 MB statutory upload limit.`,
    };
  }
  return { valid: true, sizeBytes: file.size };
}

export function validateBase64Image(
  imageBase64: string,
  mimeType: string
): ImageValidationResult {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      valid: false,
      error: `Invalid MIME type "${mimeType}". Allowed: image/jpeg, image/png, image/webp.`,
    };
  }

  const stripped = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
  if (!stripped) {
    return { valid: false, error: 'Image payload is empty.' };
  }

  // Approximate decoded byte length from base64 length
  const padding = stripped.endsWith('==') ? 2 : stripped.endsWith('=') ? 1 : 0;
  const approxBytes = Math.floor((stripped.length * 3) / 4) - padding;

  if (approxBytes > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: `Image payload (${(approxBytes / (1024 * 1024)).toFixed(2)} MB) exceeds 12 MB limit.`,
    };
  }

  return { valid: true, sizeBytes: approxBytes };
}
