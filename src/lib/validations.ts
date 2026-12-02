import { z } from 'zod'

export const hexColor = z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Invalid hex color').nullable().optional()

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
  domain: z.string().min(1, 'Domain is required').max(255),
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

// Schema for getAnalyticsStats query params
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
)

export const updateLinkSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  url: z.string().max(2048, 'URL too long').default(''),
  is_active: z.boolean().default(true),
  icon_position: iconPositionEnum.default('left_far'),
  is_embed: z.boolean().default(false),
  show_icon: z.boolean().default(true),
  bg_color: z.string().nullable().optional(),
  text_color: z.string().nullable().optional(),
  bg_opacity: z.number().int().min(0).max(100).nullable().optional(),
  icon_color: z.string().max(50).nullable().optional(),
  thumbnail_url: z.string().max(2048).nullable().optional(),
  link_type: linkTypeEnum.optional(),
  embed_type: z.string().max(50).nullable().optional(),
  is_spotlight: z.boolean().default(false),
  spotlight_color: z.string().nullable().optional(),
  animation: z.string().nullable().optional(),
  valid_from: z.string().nullable().optional(),
  valid_until: z.string().nullable().optional(),
  is_sticky_cta: z.boolean().default(false),
})

export const updateAppearanceSchema = z.object({
  bg_type: bgTypeEnum,
  bg_color: z.string().min(1).max(500).default('#09090b'),
  bg_image_url: z.string().max(2048).nullable().optional(),
  bg_overlay_opacity: z.coerce.number().int().min(0).max(100).default(0),
  button_shape: buttonShapeEnum.default('rounded-2xl'),
  button_style: buttonStyleEnum.default('soft'),
  font_family: fontFamilyEnum.default('font-sans-theme'),
  text_color: z.string().default('#ffffff'),
  social_style: socialStyleEnum.default('circle'),
  profile_align: profileAlignEnum.default('center'),
  avatar_shape: avatarShapeEnum.default('circle'),
  banner_url: z.string().max(2048).nullable().optional(),
  link_spacing: linkSpacingEnum.default('normal'),
  avatar_size: avatarSizeEnum.default('medium'),
  bg_video_url: z.string().max(2048).nullable().optional(),
  layout_type: layoutTypeEnum.default('list'),
  theme_style: z.string().nullable().optional(),
  button_hover_effect: z.string().nullable().optional(),
  social_placement: z.string().nullable().optional(),
  theme_lock: z.boolean().default(false).optional(),
  glass_blur: z.coerce.number().int().min(0).max(50).default(10).optional(),
  glass_opacity: z.coerce.number().int().min(0).max(100).default(20).optional(),
  bg_animation: z.string().nullable().optional(),
  bg_animation_config: z.record(z.string(), z.unknown()).nullable().optional(),
  avatar_frame: z.string().nullable().optional(),
  avatar_frame_config: z.record(z.string(), z.unknown()).nullable().optional(),
})

export const updateProfileInfoSchema = z.object({
  full_name: z.string().max(100, 'Name too long').nullable().optional(),
  bio: z.string().max(500, 'Bio too long').nullable().optional(),
  avatar_url: z.string().max(2048).nullable().optional(),
  username: usernameSchema,
})

export const updateSocialLinksSchema = z.record(z.string(), z.string().max(2048))

export const updateSettingsSchema = z.object({
  seo_title: z.string().max(255).nullable().optional(),
  seo_description: z.string().max(500).nullable().optional(),
  meta_pixel_id: z.string().max(100).nullable().optional(),
  tiktok_pixel_id: z.string().max(100).nullable().optional(),
  ga_measurement_id: z.string().max(100).nullable().optional(),
  custom_domain: z.string().max(255).nullable().optional(),
})
