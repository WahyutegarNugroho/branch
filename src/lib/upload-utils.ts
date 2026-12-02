export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB

export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number]

export interface DetectedImageFormat {
  mime: AllowedImageMime
  ext: 'jpg' | 'png' | 'webp'
}

/** Detect actual image format from buffer magic bytes rather than trusting file extension or client header. */
export function detectImageFormat(bytes: Uint8Array): DetectedImageFormat | null {
  if (bytes.length < 12) return null

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' }
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' }
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' }
  }

  return null
}

export function validateUploadImage(
  fileMeta: { size: number; type: string },
  bytes: Uint8Array
):
  | { ok: true; mime: AllowedImageMime; ext: 'jpg' | 'png' | 'webp' }
  | { ok: false; status: 400 | 413; error: string } {
  if (fileMeta.size <= 0 || bytes.length === 0) {
    return { ok: false, status: 400, error: 'Uploaded file is empty.' }
  }

  if (fileMeta.size > MAX_UPLOAD_BYTES || bytes.length > MAX_UPLOAD_BYTES) {
    return { ok: false, status: 413, error: 'Image size exceeds the 5 MB limit.' }
  }

  if (fileMeta.type && !(ALLOWED_IMAGE_MIMES as readonly string[]).includes(fileMeta.type)) {
    return { ok: false, status: 400, error: 'Unsupported image format. Use JPEG, PNG, or WebP.' }
  }

  const detected = detectImageFormat(bytes)
  if (!detected) {
    return { ok: false, status: 400, error: 'Invalid or corrupted image file.' }
  }

  return { ok: true, mime: detected.mime, ext: detected.ext }
}
