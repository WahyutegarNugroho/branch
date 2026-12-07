'use server'

import { requireAuth } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import {
  updateAppearanceSchema,
  updateProfileInfoSchema,
  updateSocialLinksSchema,
  updateSettingsSchema,
  normalizeFontFamily,
  usernameSchema,
} from '@/lib/validations'
import { checkRateLimit } from '@/lib/rate-limiter'
import { formDataToObject } from '@/lib/formdata-utils'
import type { Theme } from '@/types'

export async function getProfile() {
  const { supabase, user } = await requireAuth()
  if (!user) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) {
    console.error('Error fetching profile:', error)
    return null
  }

  return data
}

const INVALID_JSON_SENTINEL = '__invalid_json__'

function getFormString(formData: FormData, key: string): string {
  const val = formData.get(key)
  return typeof val === 'string' ? val : ''
}

function safeParseJsonConfig(value: string): unknown {
  if (!value) return null
  try {
    return JSON.parse(value)
  } catch {
    return INVALID_JSON_SENTINEL
  }
}

export async function updateAppearance(formData: FormData) {
  const { supabase, user } = await requireAuth()
  if (!user) return { error: 'Unauthorized' }

  const raw = formDataToObject(formData, {
    theme_lock: v => v === 'true',
    bg_animation_config: v => safeParseJsonConfig(v),
    avatar_frame_config: v => safeParseJsonConfig(v),
    font_family: v => normalizeFontFamily(v),
    bg_image_url: v => v || null,
    banner_url: v => v || null,
    bg_video_url: v => v || null,
    social_placement: v => v || null,
    theme_style: v => v || null,
    button_hover_effect: v => v || null,
    bg_animation: v => v || null,
    avatar_frame: v => v || null,
  })

  const validated = updateAppearanceSchema.safeParse(raw)
  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      ...validated.data,
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/[username]', 'page')
  return { success: true }
}

export async function updateProfileInfo(formData: FormData) {
  const { supabase, user } = await requireAuth()
  if (!user) return { error: 'Unauthorized' }

  const username = getFormString(formData, 'username').toLowerCase().trim()

  const validated = updateProfileInfoSchema.safeParse({
    full_name: getFormString(formData, 'full_name') || null,
    bio: getFormString(formData, 'bio') || null,
    avatar_url: getFormString(formData, 'avatar_url') || null,
    username,
  })

  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  const { full_name, bio, avatar_url } = validated.data

  if (username) {
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .not('id', 'eq', user.id)
      .maybeSingle()

    if (existingUser) {
      return { error: 'Username is already taken by someone else.' }
    }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name,
      bio,
      avatar_url,
      ...(username ? { username } : {}),
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/[username]', 'page')
  return { success: true }
}

export async function updateSocialLinks(socialLinks: Record<string, string>) {
  const { supabase, user } = await requireAuth()
  if (!user) return { error: 'Unauthorized' }

  const validated = updateSocialLinksSchema.safeParse(socialLinks)
  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  const cleanedSocials: Record<string, string> = {}
  Object.keys(validated.data).forEach(key => {
    if (validated.data[key]?.trim()) {
      cleanedSocials[key] = validated.data[key].trim()
    }
  })

  const { error } = await supabase
    .from('profiles')
    .update({
      social_links: cleanedSocials,
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/[username]', 'page')
  return { success: true }
}

export async function updateBranding(showBranding: boolean) {
  const parsedBranding = z.boolean().safeParse(showBranding)
  if (!parsedBranding.success) return { error: 'Invalid branding value' }

  const { supabase, user } = await requireAuth()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('profiles')
    .update({
      show_branding: parsedBranding.data,
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/[username]', 'page')
  return { success: true }
}

export async function updateSettings(formData: FormData) {
  const { supabase, user } = await requireAuth()
  if (!user) return { error: 'Unauthorized' }

  let custom_domain = getFormString(formData, 'custom_domain').toLowerCase().trim()
  if (custom_domain) {
    custom_domain = custom_domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
  }
  const normalizedDomain = custom_domain || null

  const raw = {
    seo_title: getFormString(formData, 'seo_title').trim() || null,
    seo_description: getFormString(formData, 'seo_description').trim() || null,
    meta_pixel_id: getFormString(formData, 'meta_pixel_id').trim() || null,
    tiktok_pixel_id: getFormString(formData, 'tiktok_pixel_id').trim() || null,
    ga_measurement_id: getFormString(formData, 'ga_measurement_id').trim() || null,
    custom_domain: normalizedDomain,
  }

  const validated = updateSettingsSchema.safeParse(raw)
  if (!validated.success) {
    return { error: validated.error.issues[0].message }
  }

  if (normalizedDomain) {
    let appHost: string | null = null
    try {
      if (process.env.NEXT_PUBLIC_SITE_URL) {
        appHost = new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname.toLowerCase()
      }
    } catch {
      appHost = null
    }
    if (appHost && normalizedDomain === appHost) {
      return { error: 'This domain is reserved by the platform.' }
    }

    const { data: claimed } = await supabase
      .from('profiles')
      .select('id')
      .eq('custom_domain', normalizedDomain)
      .eq('domain_verified', true)
      .neq('id', user.id)
      .maybeSingle()

    if (claimed) {
      return { error: 'This domain is already verified by another account.' }
    }
  }

  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('custom_domain')
    .eq('id', user.id)
    .single()

  const domainChanged = (existingProfile?.custom_domain?.toLowerCase() ?? null) !== normalizedDomain

  const { error } = await supabase
    .from('profiles')
    .update({
      ...validated.data,
      ...(domainChanged || !normalizedDomain ? { domain_verified: false } : {}),
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/[username]', 'page')
  return { success: true }
}

export async function checkUsernameAvailability(rawUsername: string): Promise<{
  status: 'available' | 'taken' | 'invalid' | 'error'
}> {
  const { supabase, user } = await requireAuth()
  if (!user) return { status: 'error' }

  const limit = checkRateLimit(`username-check:${user.id}`, {
    maxRequests: 30,
    windowMs: 60_000,
  })
  if (!limit.allowed) {
    return { status: 'error' }
  }

  if (typeof rawUsername !== 'string') {
    return { status: 'invalid' }
  }
  const candidate = rawUsername.trim().toLowerCase()
  const parsed = usernameSchema.safeParse(candidate)
  if (!parsed.success) {
    return { status: 'invalid' }
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', parsed.data)
    .neq('id', user.id)
    .maybeSingle()

  if (error) {
    console.error('Error checking username availability:', error)
    return { status: 'error' }
  }

  return { status: data ? 'taken' : 'available' }
}

export async function getThemes(): Promise<{ data: Theme[]; error?: string }> {
  const { supabase, user } = await requireAuth()
  if (!user) return { data: [], error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('themes')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching themes:', error)
    return { data: [], error: 'Failed to load themes gallery.' }
  }

  return { data: (data ?? []) as Theme[] }
}
