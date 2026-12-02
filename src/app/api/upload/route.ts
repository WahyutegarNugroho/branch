import { NextResponse } from 'next/server'
import { requireAuth } from '@/utils/supabase/server'
import { checkRateLimit } from '@/lib/rate-limiter'
import { uploadCropTypeEnum } from '@/lib/validations'
import { validateUploadImage } from '@/lib/upload-utils'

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
    const fileName = `${user.id}/${prefix}_${Date.now()}.${validation.ext}`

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
