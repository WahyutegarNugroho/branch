import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { requireAuth } from '@/utils/supabase/server'
import { checkRateLimit } from '@/lib/rate-limiter'
import { uploadCropTypeEnum } from '@/lib/validations'
import { MAX_UPLOAD_BYTES, validateUploadImage } from '@/lib/upload-utils'

const MAX_MULTIPART_CONTENT_LENGTH = MAX_UPLOAD_BYTES + 256 * 1024
const MAX_OBJECTS_PER_BUCKET = 30

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuth()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const limit = checkRateLimit(`upload:${user.id}`, {
      maxRequests: 20,
      windowMs: 60_000,
    })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many uploads. Please wait a moment and try again.' },
        { status: 429 }
      )
    }

    // Reject oversized payloads before parsing multipart FormData into memory
    const contentLengthHeader = request.headers.get('content-length')
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader)
      if (Number.isFinite(contentLength) && contentLength > MAX_MULTIPART_CONTENT_LENGTH) {
        return NextResponse.json({ error: 'Image size must be 5 MB or less.' }, { status: 413 })
      }
    }

    const formData = await request.formData()
    const rawCropType = formData.get('cropType')
    const parsedCropType = uploadCropTypeEnum.safeParse(rawCropType)
    if (!parsedCropType.success) {
      return NextResponse.json({ error: 'Invalid upload target.' }, { status: 400 })
    }

    const fileEntry = formData.get('file')
    if (!(fileEntry instanceof File)) {
      return NextResponse.json({ error: 'Image file is required.' }, { status: 400 })
    }

    // Check File size and empty guard BEFORE reading arrayBuffer()
    if (fileEntry.size === 0) {
      return NextResponse.json({ error: 'Uploaded file is empty.' }, { status: 400 })
    }
    if (fileEntry.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'Image size must be 5 MB or less.' }, { status: 413 })
    }

    const buffer = await fileEntry.arrayBuffer()
    const bytes = new Uint8Array(buffer)
    const validation = validateUploadImage(
      { size: fileEntry.size, type: fileEntry.type },
      bytes
    )

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: validation.status })
    }

    const cropType = parsedCropType.data
    const bucketName = cropType === 'avatar' ? 'avatars' : 'backgrounds'
    const prefix = cropType === 'avatar' ? 'avatar' : cropType === 'banner' ? 'banner' : 'bg'

    // Enforce bounded per-user object count per bucket and prune oldest excess assets of same prefix
    const { data: existingObjects, error: listError } = await supabase.storage
      .from(bucketName)
      .list(user.id, { limit: MAX_OBJECTS_PER_BUCKET + 10, sortBy: { column: 'created_at', order: 'desc' } })

    if (!listError && existingObjects && existingObjects.length >= MAX_OBJECTS_PER_BUCKET) {
      const stalePaths = existingObjects
        .slice(MAX_OBJECTS_PER_BUCKET - 1)
        .map((obj) => `${user.id}/${obj.name}`)
      if (stalePaths.length > 0) {
        const { error: removeError } = await supabase.storage.from(bucketName).remove(stalePaths)
        if (removeError) {
          return NextResponse.json(
            { error: 'Storage quota reached. Remove older images before uploading.' },
            { status: 429 }
          )
        }
      }
    }

    const fileName = `${user.id}/${prefix}_${Date.now()}_${randomUUID().slice(0, 8)}.${validation.ext}`

    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(fileName, bytes, {
        contentType: validation.mime,
        upsert: false,
      })

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
      return NextResponse.json({ error: 'Failed to upload image.' }, { status: 500 })
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucketName).getPublicUrl(fileName)

    return NextResponse.json({ publicUrl }, { status: 201 })
  } catch (err) {
    console.error('Upload route error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
