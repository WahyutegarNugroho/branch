import { describe, it, expect } from 'vitest'
import {
  detectImageFormat,
  validateUploadImage,
  MAX_UPLOAD_BYTES,
} from '../upload-utils'

describe('upload-utils', () => {
  const jpegHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])
  const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
  const webpHeader = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
  ])

  it('detects valid JPEG, PNG, and WebP magic bytes', () => {
    expect(detectImageFormat(jpegHeader)).toEqual({ mime: 'image/jpeg', ext: 'jpg' })
    expect(detectImageFormat(pngHeader)).toEqual({ mime: 'image/png', ext: 'png' })
    expect(detectImageFormat(webpHeader)).toEqual({ mime: 'image/webp', ext: 'webp' })
  })

  it('rejects empty or non-image buffers', () => {
    expect(detectImageFormat(new Uint8Array([1, 2, 3]))).toBeNull()
    expect(
      detectImageFormat(new Uint8Array([0x3c, 0x73, 0x76, 0x67, 0, 0, 0, 0, 0, 0, 0, 0]))
    ).toBeNull()
  })

  it('validates clean image uploads', () => {
    const res = validateUploadImage({ size: jpegHeader.length, type: 'image/jpeg' }, jpegHeader)
    expect(res).toEqual({ ok: true, mime: 'image/jpeg', ext: 'jpg' })
  })

  it('rejects oversized uploads (> 5 MB)', () => {
    const res = validateUploadImage(
      { size: MAX_UPLOAD_BYTES + 1, type: 'image/jpeg' },
      jpegHeader
    )
    expect(res).toEqual({
      ok: false,
      status: 413,
      error: 'Image size exceeds the 5 MB limit.',
    })
  })

  it('rejects unsupported MIME types such as SVG', () => {
    const res = validateUploadImage({ size: 20, type: 'image/svg+xml' }, jpegHeader)
    expect(res).toEqual({
      ok: false,
      status: 400,
      error: 'Unsupported image format. Use JPEG, PNG, or WebP.',
    })
  })

  it('rejects files whose content magic bytes do not match an allowed image', () => {
    const fakeBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0, 0, 0, 0, 0, 0, 0, 0]) // %PDF
    const res = validateUploadImage({ size: fakeBytes.length, type: 'image/jpeg' }, fakeBytes)
    expect(res).toEqual({
      ok: false,
      status: 400,
      error: 'Invalid or corrupted image file.',
    })
  })
})
