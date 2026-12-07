import { z } from 'zod'

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
export const hexColor = z.string().regex(HEX_COLOR_REGEX, 'Invalid hex color').nullable().optional()

const SAFE_LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'] as const
const SAFE_HTTP_PROTOCOLS = ['http:', 'https:'] as const

const META_PIXEL_REGEX = /^\d{5,30}$/
const TIKTOK_PIXEL_REGEX = /^[A-Za-z0-9_-]{5,50}$/
const GA_MEASUREMENT_REGEX = /^(G|UA|AW|DC)-[A-Za-z0-9-]{4,40}$/
const CUSTOM_DOMAIN_REGEX = /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/

function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]/g, '').trim()
}

function extractNormalizedScheme(value: string): string | null {
  const noWhitespace = value.replace(/[\u0000-\u0020\u007f]+/g, '')
  const match = noWhitespace.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/)
  return match ? `${match[1].toLowerCase()}:` : null
}

/** Check whether a value is a strict 3- or 6-digit hex color string. */
export function isSafeHexColor(value?: string | null): value is string {
  return typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim())
}

/** Return trimmed hex color when valid, or the provided safe fallback. */
export function getSafeHexColor(value: string | null | undefined, fallback: string): string {
  return isSafeHexColor(value) ? value.trim() : fallback
}

/** Validate a link destination URL, rejecting unsafe schemes and protocol-relative // URLs. */
export function isSafeLinkUrl(raw: string): boolean {
  const cleaned = stripControlChars(raw)
  if (!cleaned) return true
  if (cleaned === 'https://' || cleaned === 'http://') return true
  if (cleaned.startsWith('//')) return false
  if (cleaned.startsWith('#') || cleaned.startsWith('/')) return true

  const scheme = extractNormalizedScheme(cleaned)
  if (!scheme) return true
  if (!SAFE_LINK_PROTOCOLS.includes(scheme as (typeof SAFE_LINK_PROTOCOLS)[number])) return false

  if (scheme === 'http:' || scheme === 'https:') {
    try {
      const parsed = new URL(cleaned)
      return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
      return false
    }
  }
  return true
}

/** Return a safe href string for rendering anchors, falling back to '#' for unsafe schemes. */
export function getSafeHref(raw?: string | null): string {
  if (!raw) return '#'
  const cleaned = stripControlChars(raw)
  if (!cleaned || !isSafeLinkUrl(cleaned)) return '#'
  return cleaned
}

/** Validate an HTTP(S) asset/media URL (avatars, backgrounds, banners, carousel images). */
export function isSafeHttpUrl(raw: string): boolean {
  const cleaned = stripControlChars(raw)
  if (!cleaned) return false
  try {
    const parsed = new URL(cleaned)
    return SAFE_HTTP_PROTOCOLS.includes(parsed.protocol as (typeof SAFE_HTTP_PROTOCOLS)[number])
  } catch {
    return false
  }
}

/** Return a safe HTTP(S) URL or null when invalid/unsafe. */
export function getSafeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null
  const cleaned = stripControlChars(raw)
  return isSafeHttpUrl(cleaned) ? cleaned : null
}

/** Canonicalize an HTTP(S) URL and percent-encode CSS delimiter characters for safe CSS url("...") interpolation. */
export function getSafeCssUrl(raw?: string | null): string | null {
  const safe = getSafeHttpUrl(raw)
  if (!safe) return null
  try {
    const parsed = new URL(safe)
    return parsed.href.replace(
      /["'()\\;<>\s]/g,
      (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`
    )
  } catch {
    return null
  }
}

export function isValidMetaPixelId(value?: string | null): value is string {
  return Boolean(value && META_PIXEL_REGEX.test(value.trim()))
}

export function isValidTiktokPixelId(value?: string | null): value is string {
  return Boolean(value && TIKTOK_PIXEL_REGEX.test(value.trim()))
}

export function isValidGaMeasurementId(value?: string | null): value is string {
  return Boolean(value && GA_MEASUREMENT_REGEX.test(value.trim()))
}

export function isValidCustomDomain(value?: string | null): value is string {
  if (!value) return false
  const normalized = value.toLowerCase().trim()
  if (normalized.length > 253) return false
  return CUSTOM_DOMAIN_REGEX.test(normalized)
}

const HEX_OR_RGB_REGEX =
  /^(#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/
const SAFE_GRADIENT_REGEX =
  /^(linear|radial|conic)-gradient\([a-zA-Z0-9#(),.% -]+\)$/

/** Validate solid color or CSS gradient strings while blocking url(), var(), expression(), or CSS syntax escapes. */
export function isSafeBgColor(value?: string | null): boolean {
  if (!value) return false
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > 500) return false
  if (/url\s*\(|expression\s*\(|var\s*\(|;|[{}<>\\]|\/\*/i.test(trimmed)) {
    return false
  }
  return HEX_OR_RGB_REGEX.test(trimmed) || SAFE_GRADIENT_REGEX.test(trimmed)
}

/** Check whether an image URL points to configured/single-tenant Supabase Storage HTTPS host. */
export function isSupabaseStorageUrl(raw?: string | null): boolean {
  if (!raw) return false
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== 'https:') return false
    const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (configuredUrl) {
      const configuredHost = new URL(configuredUrl).hostname.toLowerCase()
      return parsed.hostname.toLowerCase() === configuredHost
    }
    return /^[a-z0-9-]+\.supabase\.co$/i.test(parsed.hostname)
  } catch {
    return false
  }
}

const optionalSafeHttpUrl = z
  .string()
  .max(2048)
  .refine((val) => !val.trim() || isSafeHttpUrl(val), 'Invalid image or media URL (HTTP/HTTPS only)')
  .nullable()
  .optional()

export const bgTypeEnum = z.enum(['solid', 'gradient', 'image', 'video'])

export const buttonShapeEnum = z.enum(['rounded-none', 'rounded-lg', 'rounded-xl', 'rounded-3xl', 'rounded-full', 'rounded-2xl', 'cut-corners', 'leaf', 'hexagon', 'diamond'])

export const buttonStyleEnum = z.enum(['fill', 'outline', 'soft', 'shadow', 'flat', 'neumorphism', 'glassmorphism', 'neon', 'brutalism', 'claymorphism'])

export const fontFamilyEnum = z.enum(['font-sans-theme', 'font-display-theme', 'font-serif-theme', 'font-mono-theme', 'font-handwriting', 'font-comic', 'font-elegant', 'font-pixel', 'font-space', 'font-oswald', 'font-righteous', 'font-dancing'])

const FONT_FAMILY_ALIASES: Record<string, z.infer<typeof fontFamilyEnum>> = {
  'font-sans': 'font-sans-theme',
  sans: 'font-sans-theme',
  'sans-serif': 'font-sans-theme',
  inter: 'font-sans-theme',
  'font-display': 'font-display-theme',
  display: 'font-display-theme',
  jakarta: 'font-display-theme',
  'font-serif': 'font-serif-theme',
  serif: 'font-serif-theme',
  georgia: 'font-serif-theme',
  'font-mono': 'font-mono-theme',
  mono: 'font-mono-theme',
  monospace: 'font-mono-theme',
}

/** Normalize legacy or empty DB font_family values into a valid fontFamilyEnum value. */
export function normalizeFontFamily(value?: string | null): z.infer<typeof fontFamilyEnum> {
  if (!value) return 'font-sans-theme'
  const cleaned = value.trim()
  if (!cleaned) return 'font-sans-theme'

  const validSet = fontFamilyEnum.options as readonly string[]
  if (validSet.includes(cleaned)) {
    return cleaned as z.infer<typeof fontFamilyEnum>
  }

  const lower = cleaned.toLowerCase()
  if (validSet.includes(lower)) {
    return lower as z.infer<typeof fontFamilyEnum>
  }

  return FONT_FAMILY_ALIASES[lower] ?? 'font-sans-theme'
}

export const iconPositionEnum = z.enum(['left', 'left_far', 'right', 'right_far', 'left_near', 'right_near'])

export const socialStyleEnum = z.enum(['circle', 'outline', 'square', 'minimal'])

export const profileAlignEnum = z.enum(['center', 'left', 'right'])

export const avatarShapeEnum = z.enum(['circle', 'rounded', 'hexagon'])

export const linkSpacingEnum = z.enum(['compact', 'normal', 'relaxed'])

export const avatarSizeEnum = z.enum(['small', 'medium', 'large'])

export const layoutTypeEnum = z.enum(['list', 'grid'])

export const linkTypeEnum = z.enum(['link', 'header', 'carousel'])

export const uploadCropTypeEnum = z.enum(['avatar', 'banner', 'bg'])

export const animationEnum = z.enum(['none', 'pulse', 'bounce', 'shake', 'wobble', 'glow'])

const usernameRegex = /^[a-z0-9_-]+$/
export const usernameBlacklist = ['admin', 'api', 'dashboard', 'login', 'register', 'auth', 'settings', 'appearance', 'analytics', 'static', 'assets', 'cdn', 'www', 'support', 'help', 'test']

export const usernameSchema = z.string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username too long (max 30)')
  .regex(usernameRegex, 'Only lowercase letters, numbers, underscores, and hyphens allowed')
  .refine(u => !usernameBlacklist.includes(u.toLowerCase()), 'This username is protected')

export const signupSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  username: usernameSchema.optional(),
})

export const createLinkSchema = z.object({
  linkType: z.enum(['link', 'header', 'carousel']).default('link'),
})

// Schema for /api/analytics
export const analyticsPayloadSchema = z.object({
  profile_id: z.string().uuid('Invalid profile_id'),
  link_id: z.string().uuid('Invalid link_id').nullable().optional(),
  referrer: z.string().max(2048).nullable().optional(),
  utm_source: z.string().max(255).nullable().optional(),
  utm_medium: z.string().max(255).nullable().optional(),
  utm_campaign: z.string().max(255).nullable().optional(),
})

// Schema for third-party geo IP response
export const ipGeoResponseSchema = z.object({
  status: z.string(),
  country: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
})

// Schema for /api/verify-domain
export const verifyDomainPayloadSchema = z.object({
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Domain is required')
    .max(253)
    .refine(isValidCustomDomain, 'Invalid domain name (e.g. links.example.com)'),
})

// Schema for Cloudflare DoH response
export const dnsAnswerSchema = z.object({
  name: z.string(),
  type: z.number(),
  TTL: z.number(),
  data: z.string(),
})

export const cloudflareDnsResponseSchema = z.object({
  Status: z.number(),
  TC: z.boolean(),
  RD: z.boolean(),
  RA: z.boolean(),
  AD: z.boolean(),
  CD: z.boolean(),
  Question: z.array(z.object({
    name: z.string(),
    type: z.number(),
  })).optional(),
  Answer: z.array(dnsAnswerSchema).optional(),
})

function parseUtcDateStrict(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null
  const [y, m, d] = dateStr.split('-').map(Number)
  const parsed = new Date(Date.UTC(y, m - 1, d))
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() !== m - 1 ||
    parsed.getUTCDate() !== d
  ) {
    return null
  }
  return parsed
}

// Schema for getAnalyticsStats query params (validates calendar dates and bounds custom range <= 366 days)
export const analyticsStatsQuerySchema = z.object({
  days: z.number().int().min(1).max(365).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid startDate format').optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid endDate format').optional(),
}).refine(
  data => {
    if (data.startDate || data.endDate) {
      return !!data.startDate && !!data.endDate
    }
    return true
  },
  { message: 'Both startDate and endDate must be provided together' }
).refine(
  data => {
    if (!data.startDate || !data.endDate) return true
    const s = parseUtcDateStrict(data.startDate)
    const e = parseUtcDateStrict(data.endDate)
    if (!s || !e) return false
    const spanDays = Math.floor((e.getTime() - s.getTime()) / 86_400_000)
    return spanDays >= 0 && spanDays <= 366
  },
  { message: 'Date range must contain valid calendar dates and span at most 366 days' }
)

export const updateLinkSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  url: z
    .string()
    .max(2048, 'URL too long')
    .default('')
    .refine(isSafeLinkUrl, 'Unsafe or invalid URL scheme (only HTTP, HTTPS, mailto, or tel allowed)'),
  is_active: z.boolean().default(true),
  icon_position: iconPositionEnum.default('left_far'),
  is_embed: z.boolean().default(false),
  show_icon: z.boolean().default(true),
  bg_color: hexColor,
  text_color: hexColor,
  bg_opacity: z.number().int().min(0).max(100).nullable().optional(),
  icon_color: z
    .string()
    .max(50)
    .refine(
      (v) => v === 'text' || v === 'original' || HEX_COLOR_REGEX.test(v),
      'Invalid icon color'
    )
    .nullable()
    .optional(),
  thumbnail_url: optionalSafeHttpUrl,
  link_type: linkTypeEnum.optional(),
  embed_type: z.string().max(50).nullable().optional(),
  is_spotlight: z.boolean().default(false),
  spotlight_color: hexColor,
  animation: animationEnum.nullable().optional(),
  valid_from: z.string().datetime({ offset: true }).nullable().optional(),
  valid_until: z.string().datetime({ offset: true }).nullable().optional(),
  is_sticky_cta: z.boolean().default(false),
})

export const bgAnimationConfigSchema = z
  .object({
    speed: z.number().finite().min(0.1).max(10).optional(),
    theme: z.number().finite().min(0).max(20).optional(),
    flakeCount: z.number().int().min(1).max(500).optional(),
    wind: z.enum(['left', 'right', 'none']).optional(),
    density: z.number().finite().min(2000).max(50000).optional(),
    linkDistance: z.number().finite().min(20).max(400).optional(),
    starCount: z.number().int().min(1).max(1000).optional(),
    color: hexColor,
    fontSize: z.number().finite().min(8).max(64).optional(),
    confettiCount: z.number().int().min(1).max(500).optional(),
  })
  .strict()
  .nullable()
  .optional()

export const avatarFrameConfigSchema = z
  .object({
    color1: hexColor,
    color2: hexColor,
  })
  .strict()
  .nullable()
  .optional()

export const updateAppearanceSchema = z.object({
  bg_type: bgTypeEnum,
  bg_color: z
    .string()
    .min(1)
    .max(500)
    .default('#09090b')
    .refine(isSafeBgColor, 'Invalid background color or gradient format'),
  bg_image_url: optionalSafeHttpUrl,
  bg_overlay_opacity: z.coerce.number().int().min(0).max(100).default(0),
  button_shape: buttonShapeEnum.default('rounded-2xl'),
  button_style: buttonStyleEnum.default('soft'),
  font_family: fontFamilyEnum.default('font-sans-theme'),
  text_color: z
    .string()
    .regex(HEX_COLOR_REGEX, 'Invalid hex color')
    .default('#ffffff'),
  social_style: socialStyleEnum.default('circle'),
  profile_align: profileAlignEnum.default('center'),
  avatar_shape: avatarShapeEnum.default('circle'),
  banner_url: optionalSafeHttpUrl,
  link_spacing: linkSpacingEnum.default('normal'),
  avatar_size: avatarSizeEnum.default('medium'),
  bg_video_url: optionalSafeHttpUrl,
  layout_type: layoutTypeEnum.default('list'),
  theme_style: z.string().max(40).nullable().optional(),
  button_hover_effect: z.string().max(40).nullable().optional(),
  social_placement: z.enum(['top', 'bottom']).nullable().optional(),
  theme_lock: z.boolean().default(false).optional(),
  glass_blur: z.coerce.number().int().min(0).max(50).default(10).optional(),
  glass_opacity: z.coerce.number().int().min(0).max(100).default(20).optional(),
  bg_animation: z.string().max(40).nullable().optional(),
  bg_animation_config: bgAnimationConfigSchema,
  avatar_frame: z.string().max(40).nullable().optional(),
  avatar_frame_config: avatarFrameConfigSchema,
})

export const updateProfileInfoSchema = z.object({
  full_name: z.string().max(100, 'Name too long').nullable().optional(),
  bio: z.string().max(500, 'Bio too long').nullable().optional(),
  avatar_url: optionalSafeHttpUrl,
  username: usernameSchema,
})

export const updateSocialLinksSchema = z
  .record(
    z.string().max(50),
    z
      .string()
      .max(2048)
      .refine(isSafeLinkUrl, 'Unsafe or invalid social URL')
  )
  .refine((rec) => Object.keys(rec).length <= 30, 'Too many social links')

export const updateSettingsSchema = z.object({
  seo_title: z.string().max(255).nullable().optional(),
  seo_description: z.string().max(500).nullable().optional(),
  meta_pixel_id: z
    .string()
    .max(100)
    .refine((v) => !v.trim() || isValidMetaPixelId(v), 'Meta Pixel ID must contain 5 to 30 digits')
    .nullable()
    .optional(),
  tiktok_pixel_id: z
    .string()
    .max(100)
    .refine((v) => !v.trim() || isValidTiktokPixelId(v), 'TikTok Pixel ID contains invalid characters')
    .nullable()
    .optional(),
  ga_measurement_id: z
    .string()
    .max(100)
    .refine((v) => !v.trim() || isValidGaMeasurementId(v), 'Google Analytics ID must match format like G-XXXXXXXXXX')
    .nullable()
    .optional(),
  custom_domain: z
    .string()
    .max(255)
    .refine((v) => !v.trim() || isValidCustomDomain(v), 'Invalid custom domain format (e.g. links.example.com)')
    .nullable()
    .optional(),
})

export const addLinkImageSchema = z.object({
  linkId: z.string().uuid('Invalid link ID'),
  imageUrl: z
    .string()
    .trim()
    .max(2048)
    .refine(isSafeHttpUrl, 'Image URL must use HTTP or HTTPS'),
})

export const reorderItemsSchema = z
  .array(
    z.object({
      id: z.string().uuid('Invalid item ID'),
      sort_order: z.number().int().min(0).max(10_000),
    })
  )
  .min(1, 'At least one item is required')
  .max(200, 'Too many items to reorder')

export const applyStylesSchema = z.object({
  bgColor: hexColor,
  textColor: hexColor,
  bgOpacity: z.number().int().min(0).max(100).nullable(),
  iconColor: z
    .string()
    .max(50)
    .refine(
      (v) => v === 'text' || v === 'original' || HEX_COLOR_REGEX.test(v),
      'Invalid icon color'
    )
    .nullable(),
})
