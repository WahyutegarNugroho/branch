import { describe, it, expect } from 'vitest'
import {
  updateLinkSchema,
  updateAppearanceSchema,
  updateProfileInfoSchema,
  updateSocialLinksSchema,
  updateSettingsSchema,
  createLinkSchema,
  signupSchema,
  usernameSchema,
  normalizeFontFamily,
  isSafeLinkUrl,
  getSafeHref,
  isSafeHttpUrl,
  getSafeHttpUrl,
  isValidCustomDomain,
  addLinkImageSchema,
  reorderItemsSchema,
  applyStylesSchema,
  isSafeBgColor,
  isSupabaseStorageUrl,
  getSafeCssUrl,
  getSafeHexColor,
  analyticsStatsQuerySchema,
} from '../validations'

describe('updateLinkSchema', () => {
  it('accepts valid input', () => {
    const result = updateLinkSchema.safeParse({
      title: 'My Link',
      url: 'https://example.com',
      is_active: true,
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty title', () => {
    const result = updateLinkSchema.safeParse({
      title: '',
      url: 'https://example.com',
    })
    expect(result.success).toBe(false)
  })

  it('rejects title over 100 chars', () => {
    const result = updateLinkSchema.safeParse({
      title: 'x'.repeat(101),
      url: 'https://example.com',
    })
    expect(result.success).toBe(false)
  })

  it('applies defaults for missing fields', () => {
    const result = updateLinkSchema.safeParse({ title: 'Test', url: 'https://example.com' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.is_active).toBe(true)
      expect(result.data.is_embed).toBe(false)
      expect(result.data.show_icon).toBe(true)
      expect(result.data.is_spotlight).toBe(false)
      expect(result.data.is_sticky_cta).toBe(false)
    }
  })

  it('accepts boolean string values via coerce', () => {
    const result = updateLinkSchema.safeParse({
      title: 'Test',
      url: 'https://example.com',
      is_active: 'on',
    })
    // is_active is z.boolean(), which won't coerce 'on'
    // Only success if 'on' is truthy for z.boolean - it's not
    // z.boolean() only accepts true/false
    expect(result.success).toBe(false)
  })

  it('accepts optional color fields as null', () => {
    const result = updateLinkSchema.safeParse({
      title: 'Test',
      url: 'https://example.com',
      bg_color: null,
      text_color: null,
    })
    expect(result.success).toBe(true)
  })

  it('accepts numeric bg_opacity', () => {
    const result = updateLinkSchema.safeParse({
      title: 'Test',
      url: 'https://example.com',
      bg_opacity: 50,
    })
    expect(result.success).toBe(true)
  })

  it('rejects bg_opacity out of range', () => {
    const result = updateLinkSchema.safeParse({
      title: 'Test',
      url: 'https://example.com',
      bg_opacity: 150,
    })
    expect(result.success).toBe(false)
  })

  it('accepts valid icon_position', () => {
    const result = updateLinkSchema.safeParse({
      title: 'Test',
      url: 'https://example.com',
      icon_position: 'left',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid icon_position', () => {
    const result = updateLinkSchema.safeParse({
      title: 'Test',
      url: 'https://example.com',
      icon_position: 'invalid',
    })
    expect(result.success).toBe(false)
  })
})

describe('updateAppearanceSchema', () => {
  const validInput = {
    bg_type: 'solid',
    bg_color: '#09090b',
    bg_overlay_opacity: 0,
    button_shape: 'rounded-2xl',
    button_style: 'soft',
    font_family: 'font-sans-theme',
    text_color: '#ffffff',
    social_style: 'circle',
    profile_align: 'center',
    avatar_shape: 'circle',
    link_spacing: 'normal',
    avatar_size: 'medium',
    layout_type: 'list',
  }

  it('accepts valid input', () => {
    const result = updateAppearanceSchema.safeParse(validInput)
    expect(result.success).toBe(true)
  })

  it('rejects invalid bg_type', () => {
    const result = updateAppearanceSchema.safeParse({ ...validInput, bg_type: 'invalid' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid button_shape', () => {
    const result = updateAppearanceSchema.safeParse({ ...validInput, button_shape: 'round' })
    expect(result.success).toBe(false)
  })

  it('coerces numeric string values', () => {
    const result = updateAppearanceSchema.safeParse({
      ...validInput,
      bg_overlay_opacity: '50',
      glass_blur: '15',
      glass_opacity: '30',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.bg_overlay_opacity).toBe(50)
      expect(result.data.glass_blur).toBe(15)
      expect(result.data.glass_opacity).toBe(30)
    }
  })

  it('accepts optional config fields', () => {
    const result = updateAppearanceSchema.safeParse({
      ...validInput,
      bg_animation: 'snow',
      bg_animation_config: { speed: 1, flakeCount: 50 },
      avatar_frame: 'none',
      avatar_frame_config: { color1: '#ff0000' },
    })
    expect(result.success).toBe(true)
  })

  it('accepts theme_lock boolean', () => {
    const result = updateAppearanceSchema.safeParse({ ...validInput, theme_lock: true })
    expect(result.success).toBe(true)
  })
})

describe('createLinkSchema', () => {
  it('defaults to link type', () => {
    const result = createLinkSchema.safeParse({})
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.linkType).toBe('link')
    }
  })

  it('accepts header type', () => {
    const result = createLinkSchema.safeParse({ linkType: 'header' })
    expect(result.success).toBe(true)
  })
})

describe('updateProfileInfoSchema', () => {
  it('accepts valid username', () => {
    const result = updateProfileInfoSchema.safeParse({ username: 'johndoe' })
    expect(result.success).toBe(true)
  })

  it('rejects short username', () => {
    const result = updateProfileInfoSchema.safeParse({ username: 'ab' })
    expect(result.success).toBe(false)
  })

  it('rejects username with uppercase', () => {
    const result = updateProfileInfoSchema.safeParse({ username: 'JohnDoe' })
    expect(result.success).toBe(false)
  })

  it('rejects blacklisted username', () => {
    const result = updateProfileInfoSchema.safeParse({ username: 'admin' })
    expect(result.success).toBe(false)
  })

  it('accepts bio up to 500 chars', () => {
    const result = updateProfileInfoSchema.safeParse({ username: 'testuser', bio: 'a'.repeat(500) })
    expect(result.success).toBe(true)
  })

  it('rejects bio over 500 chars', () => {
    const result = updateProfileInfoSchema.safeParse({ username: 'testuser', bio: 'a'.repeat(501) })
    expect(result.success).toBe(false)
  })
})

describe('updateSocialLinksSchema', () => {
  it('accepts record of URL strings', () => {
    const result = updateSocialLinksSchema.safeParse({
      github: 'https://github.com/user',
      twitter: 'https://twitter.com/user',
    })
    expect(result.success).toBe(true)
  })

  it('rejects non-string values', () => {
    const result = updateSocialLinksSchema.safeParse({ github: 123 })
    expect(result.success).toBe(false)
  })
})

describe('updateSettingsSchema', () => {
  it('accepts valid settings', () => {
    const result = updateSettingsSchema.safeParse({
      seo_title: 'My Page',
      seo_description: 'A cool page',
    })
    expect(result.success).toBe(true)
  })

  it('rejects overlong seo_title', () => {
    const result = updateSettingsSchema.safeParse({ seo_title: 'x'.repeat(256) })
    expect(result.success).toBe(false)
  })
})

describe('usernameSchema & signupSchema', () => {
  it('accepts valid username in usernameSchema', () => {
    const result = usernameSchema.safeParse('john_doe-99')
    expect(result.success).toBe(true)
  })

  it('rejects uppercase or invalid characters in usernameSchema', () => {
    const result = usernameSchema.safeParse('John Doe!')
    expect(result.success).toBe(false)
  })

  it('rejects protected usernames in usernameSchema', () => {
    const result = usernameSchema.safeParse('admin')
    expect(result.success).toBe(false)
  })

  it('accepts signup with valid email, password, and claimed username', () => {
    const result = signupSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      username: 'myhandle',
    })
    expect(result.success).toBe(true)
  })

  it('accepts signup without username (optional)', () => {
    const result = signupSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects signup with invalid username', () => {
    const result = signupSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      username: 'ab', // too short
    })
    expect(result.success).toBe(false)
  })
})

describe('normalizeFontFamily', () => {
  it('keeps valid font family values unchanged', () => {
    expect(normalizeFontFamily('font-space')).toBe('font-space')
    expect(normalizeFontFamily(' font-elegant ')).toBe('font-elegant')
  })

  it('maps legacy aliases and invalid values to safe enum defaults', () => {
    expect(normalizeFontFamily('font-sans')).toBe('font-sans-theme')
    expect(normalizeFontFamily('serif')).toBe('font-serif-theme')
    expect(normalizeFontFamily('mono')).toBe('font-mono-theme')
    expect(normalizeFontFamily('')).toBe('font-sans-theme')
    expect(normalizeFontFamily(null)).toBe('font-sans-theme')
    expect(normalizeFontFamily('unknown-font')).toBe('font-sans-theme')
  })

  it('accepts diamond button shape in updateAppearanceSchema', () => {
    const result = updateAppearanceSchema.safeParse({
      bg_type: 'solid',
      button_shape: 'diamond',
      font_family: normalizeFontFamily('font-sans'),
    })
    expect(result.success).toBe(true)
  })
})

describe('security validations (URLs, pixels, domains, link actions)', () => {
  it('blocks unsafe javascript/data/vbscript URL schemes and control-character bypasses', () => {
    expect(isSafeLinkUrl('https://example.com')).toBe(true)
    expect(isSafeLinkUrl('mailto:user@example.com')).toBe(true)
    expect(isSafeLinkUrl('tel:+62812345678')).toBe(true)
    expect(isSafeLinkUrl('/dashboard')).toBe(true)
    expect(isSafeLinkUrl('https://')).toBe(true)

    expect(isSafeLinkUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeLinkUrl('  JaVa\tScRiPt:alert(1)')).toBe(false)
    expect(isSafeLinkUrl('data:text/html,<svg onload=alert(1)>')).toBe(false)
    expect(isSafeLinkUrl('vbscript:msgbox(1)')).toBe(false)
    expect(isSafeLinkUrl('//evil.example/phish')).toBe(false)

    expect(getSafeHref('javascript:alert(1)')).toBe('#')
    expect(getSafeHref('//evil.example/phish')).toBe('#')
    expect(getSafeHref('https://example.com/path')).toBe('https://example.com/path')
  })

  it('restricts asset URLs strictly to HTTP/HTTPS', () => {
    expect(isSafeHttpUrl('https://cdn.example.com/pic.png')).toBe(true)
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeHttpUrl('data:image/png;base64,AAAA')).toBe(false)
    expect(getSafeHttpUrl('javascript:alert(1)')).toBeNull()
    expect(getSafeHttpUrl('https://cdn.example.com/pic.png')).toBe('https://cdn.example.com/pic.png')
  })

  it('rejects script injection payloads in updateSettingsSchema pixel IDs and invalid custom domains', () => {
    expect(
      updateSettingsSchema.safeParse({
        meta_pixel_id: '123456789012345',
        tiktok_pixel_id: 'C52A6F18B3E49',
        ga_measurement_id: 'G-A1B2C3D4E5',
        custom_domain: 'links.example.com',
      }).success
    ).toBe(true)

    expect(updateSettingsSchema.safeParse({ ga_measurement_id: "G-123');alert(1)//" }).success).toBe(false)
    expect(updateSettingsSchema.safeParse({ meta_pixel_id: "123');alert(1)//" }).success).toBe(false)
    expect(updateSettingsSchema.safeParse({ tiktok_pixel_id: "C123');alert(1)//" }).success).toBe(false)
    expect(updateSettingsSchema.safeParse({ custom_domain: 'https://evil.com/path' }).success).toBe(false)
    expect(isValidCustomDomain('localhost')).toBe(false)
    expect(isValidCustomDomain('bio.example.com')).toBe(true)
  })

  it('rejects unsafe link URLs and validates carousel/reorder/style payloads', () => {
    expect(updateLinkSchema.safeParse({ title: 'Bad', url: 'javascript:alert(1)' }).success).toBe(false)
    expect(updateSocialLinksSchema.safeParse({ github: 'javascript:alert(1)' }).success).toBe(false)

    const validUuid = '11111111-1111-4111-8111-111111111111'
    expect(addLinkImageSchema.safeParse({ linkId: validUuid, imageUrl: 'https://example.com/a.png' }).success).toBe(true)
    expect(addLinkImageSchema.safeParse({ linkId: 'not-uuid', imageUrl: 'https://example.com/a.png' }).success).toBe(false)
    expect(addLinkImageSchema.safeParse({ linkId: validUuid, imageUrl: 'javascript:alert(1)' }).success).toBe(false)

    expect(reorderItemsSchema.safeParse([{ id: validUuid, sort_order: 0 }]).success).toBe(true)
    expect(reorderItemsSchema.safeParse([]).success).toBe(false)
    expect(applyStylesSchema.safeParse({ bgColor: '#112233', textColor: '#ffffff', bgOpacity: 80, iconColor: 'text' }).success).toBe(true)
    expect(applyStylesSchema.safeParse({ bgColor: 'red;position:fixed', textColor: null, bgOpacity: 80, iconColor: null }).success).toBe(false)
  })

  it('validates bg_color, text_color, and supabase storage URLs safely', () => {
    expect(isSafeBgColor('#09090b')).toBe(true)
    expect(isSafeBgColor('linear-gradient(90deg, rgba(255, 0, 0, 1) 0%, rgba(0, 0, 255, 0.5) 100%)')).toBe(true)
    expect(isSafeBgColor('url(https://tracker.example/pixel.png)')).toBe(false)
    expect(isSafeBgColor('#fff; background-image: url(https://evil.test)')).toBe(false)

    expect(updateAppearanceSchema.safeParse({ bg_type: 'solid', bg_color: 'url(https://evil.test)' }).success).toBe(false)
    expect(updateAppearanceSchema.safeParse({ bg_type: 'solid', text_color: 'red;color:blue' }).success).toBe(false)
    expect(updateAppearanceSchema.safeParse({ bg_type: 'solid', bg_animation_config: '__invalid_json__' as never }).success).toBe(false)

    expect(isSupabaseStorageUrl('https://gbrwieaddzkpzfpjcxcz.supabase.co/storage/v1/object/public/avatars/a.png')).toBe(true)
    expect(isSupabaseStorageUrl('https://evil.example.com/a.png')).toBe(false)
    expect(isSupabaseStorageUrl('http://gbrwieaddzkpzfpjcxcz.supabase.co/a.png')).toBe(false)
  })

  it('prevents CSS delimiter escapes in bg_image_url, hex colors, avatar_frame_config, and bg_animation_config divisors', () => {
    expect(getSafeCssUrl('https://cdn.example.com/bg.png);position:fixed;')).toBe(
      'https://cdn.example.com/bg.png%29%3Bposition:fixed%3B'
    )
    expect(getSafeHexColor('#ff00aa', '#ffffff')).toBe('#ff00aa')
    expect(getSafeHexColor('#fff;background:url(//x)', '#ffffff')).toBe('#ffffff')

    expect(
      updateAppearanceSchema.safeParse({
        bg_type: 'solid',
        avatar_frame_config: { color1: 'red);url(//evil.test', color2: '#00ff00' },
      }).success
    ).toBe(false)

    expect(
      updateAppearanceSchema.safeParse({
        bg_type: 'solid',
        avatar_frame_config: { color1: '#ec4899', color2: '#f97316' },
      }).success
    ).toBe(true)

    expect(
      updateAppearanceSchema.safeParse({
        bg_type: 'solid',
        bg_animation_config: { density: 0.0001 },
      }).success
    ).toBe(false)

    expect(
      updateAppearanceSchema.safeParse({
        bg_type: 'solid',
        bg_animation_config: { fontSize: 0.001 },
      }).success
    ).toBe(false)

    expect(
      updateAppearanceSchema.safeParse({
        bg_type: 'solid',
        bg_animation_config: { density: 10000, speed: 1.5 },
      }).success
    ).toBe(true)
  })

  it('validates real calendar dates and enforces 366-day max span in analyticsStatsQuerySchema', () => {
    expect(analyticsStatsQuerySchema.safeParse({ startDate: '2026-01-01', endDate: '2026-01-31' }).success).toBe(true)
    expect(analyticsStatsQuerySchema.safeParse({ startDate: '2025-99-99', endDate: '2025-99-99' }).success).toBe(false)
    expect(analyticsStatsQuerySchema.safeParse({ startDate: '2026-02-30', endDate: '2026-03-01' }).success).toBe(false)
    expect(analyticsStatsQuerySchema.safeParse({ startDate: '2026-02-10', endDate: '2026-02-01' }).success).toBe(false)
    expect(analyticsStatsQuerySchema.safeParse({ startDate: '0001-01-01', endDate: '9999-12-31' }).success).toBe(false)
  })
})

