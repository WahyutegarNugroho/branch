'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'
import { hexToRgba, hexToRgb } from '@/lib/color-utils'
import { getSafeHexColor, getSafeHref, getSafeHttpUrl, isSafeHexColor, isSupabaseStorageUrl } from '@/lib/validations'
import { getPlatformByName } from '@/utils/platforms'
import { LinkHeader } from './LinkHeader'
import { LinkCarousel } from './LinkCarousel'
import { LinkEmbed } from './LinkEmbed'
import {
  ClippedShapeBorder,
  ClippedShapeInsetGlow,
  ClippedShapeShadow,
  type ClippedBevelVariant,
  type ClippedShapeType,
} from './ClippedShapeBorder'

import type { Profile, Link } from '@/types'

interface CSSWithCustomVars extends React.CSSProperties {
  '--neon-glow-color'?: string
  '--spotlight-color'?: string
  '--spotlight-color-rgba'?: string
  '--spotlight-drop-shadow'?: string
}

const hoverEffectClasses: Record<string, string> = {
  scale: 'hover:scale-[1.03] transition-transform',
  lift: 'hover:-translate-y-1 hover:drop-shadow-xl transition-all',
  glow: 'hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-shadow',
  wobble: 'hover-wobble-effect',
  pulse: 'hover-pulse-effect',
  shine: 'hover-shine-effect',
  glitch: 'hover-glitch-effect',
}

const animationMap: Record<string, string> = {
  pulse: 'pulseSlow 2.5s infinite ease-in-out',
  bounce: 'bounceSlow 2s infinite ease-in-out',
  shake: 'shakeQuick 2.5s infinite ease-in-out',
  wobble: 'wobbleQuick 2.5s infinite ease-in-out',
  glow: 'glowPulse 2s infinite ease-in-out',
}

interface ButtonClasses {
  wrapper: string
  baseBtn: string
  btnHover: string
  clippedShadowFilter?: string
  clippedShadowHoverFilter?: string
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function buildButtonClasses(profile: Profile | undefined, _link: Link): ButtonClasses {
  const shapeClass = profile?.button_shape || 'rounded-2xl'
  const isClippedShape = ['cut-corners', 'hexagon', 'diamond'].includes(shapeClass)
  const resolvedShape = ['cut-corners', 'leaf', 'hexagon', 'diamond'].includes(shapeClass)
    ? `shape-${shapeClass} rounded-none`
    : shapeClass

  const styleVal = profile?.button_style || 'soft'
  const hoverEffect = profile?.button_hover_effect || 'none'

  const baseHover = hoverEffectClasses[hoverEffect] || ''
  const wrapperHoverClass = ['shine', 'glitch'].includes(hoverEffect) ? '' : baseHover
  const btnHoverClass = ['shine', 'glitch'].includes(hoverEffect) ? baseHover : ''

  const wrapperClass = cn(
    'group w-full relative block transition-all',
    isClippedShape && 'pointer-events-none',
    wrapperHoverClass
  )

  let paddingClass = 'py-4 px-6'
  if (profile?.button_shape === 'hexagon') paddingClass = 'py-4 px-10'
  if (profile?.button_shape === 'diamond') paddingClass = 'py-6 px-16'

  const notClipped = !isClippedShape

  let baseBtnClass = cn(
    'relative z-10 flex items-center justify-center w-full text-white font-semibold transition-all',
    notClipped && 'overflow-hidden',
    isClippedShape && 'pointer-events-auto',
    resolvedShape,
    paddingClass,
  )

  const styleConfigs: Record<string, { classes: string[]; clippedShadow?: string; clippedHoverShadow?: string }> = {
    fill: {
      classes: ['bg-white/10 hover:bg-white/20', notClipped ? 'border border-white/10 hover:border-white/20' : 'border-0'],
    },
    outline: {
      classes: [notClipped ? 'bg-transparent border border-white/20 hover:border-white/40' : 'bg-transparent border-0 hover:bg-white/5'],
    },
    soft: {
      classes: ['bg-white/5 hover:bg-white/10', notClipped ? 'backdrop-blur-md border border-white/10 hover:border-white/20 shadow-sm' : 'border-0'],
    },
    shadow: {
      classes: ['bg-white/10 hover:bg-white/20', notClipped ? 'border border-white/15 shadow-[0_8px_30px_rgba(0,0,0,0.3)] hover:shadow-[0_0_25px_rgba(255,255,255,0.15)]' : 'border-0'],
      clippedShadow: 'drop-shadow(0 8px 30px rgba(0,0,0,0.3))',
      clippedHoverShadow: 'drop-shadow(0 0 25px rgba(255,255,255,0.15))',
    },
    neumorphism: {
      classes: [
        notClipped
          ? 'bg-white/10 shadow-[inset_2px_2px_5px_rgba(255,255,255,0.2),inset_-3px_-3px_7px_rgba(0,0,0,0.5),3px_3px_6px_rgba(0,0,0,0.4)] hover:shadow-[inset_1px_1px_3px_rgba(255,255,255,0.2),inset_-2px_-2px_5px_rgba(0,0,0,0.5),1px_1px_3px_rgba(0,0,0,0.4)] border border-transparent'
          : 'bg-white/10 hover:bg-white/15 border-0',
      ],
      clippedShadow: 'drop-shadow(3px 3px 6px rgba(0,0,0,0.4))',
      clippedHoverShadow: 'drop-shadow(1px 1px 3px rgba(0,0,0,0.4))',
    },
    glassmorphism: {
      classes: ['bg-white/5 hover:bg-white/10', notClipped ? 'backdrop-blur-2xl border-t border-l border-white/20 border-r border-b border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.1)]' : 'border-0'],
    },
    neon: {
      classes: [notClipped ? 'bg-transparent hover:bg-white/5 shadow-[inset_0_0_10px_currentColor] border-2 border-[currentColor] shadow-[0_0_10px_currentColor,inset_0_0_10px_currentColor] hover:shadow-[0_0_20px_currentColor,inset_0_0_20px_currentColor]' : 'bg-transparent border-0 hover:bg-white/5'],
    },
    brutalism: {
      classes: ['bg-zinc-900 transition-all', notClipped ? 'border-2 border-white/80 shadow-[4px_4px_0px_rgba(255,255,255,0.8)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_rgba(255,255,255,0.8)]' : 'border-0 hover:translate-y-[2px] hover:translate-x-[2px]'],
    },
    claymorphism: {
      classes: [
        notClipped
          ? 'bg-white/10 shadow-[inset_-4px_-4px_10px_rgba(0,0,0,0.5),inset_4px_4px_10px_rgba(255,255,255,0.3),8px_8px_16px_rgba(0,0,0,0.4)] border border-transparent rounded-3xl'
          : 'bg-white/10 hover:bg-white/15 border-0',
      ],
      clippedShadow: 'drop-shadow(8px 8px 16px rgba(0,0,0,0.4))',
    },
  }

  const config = styleConfigs[styleVal]
  let clippedShadowFilter: string | undefined
  let clippedShadowHoverFilter: string | undefined
  if (config) {
    baseBtnClass = cn(baseBtnClass, ...config.classes)
    if (config.clippedShadow && !notClipped) {
      clippedShadowFilter = config.clippedShadow
      clippedShadowHoverFilter = config.clippedHoverShadow
    }
  }

  return {
    wrapper: wrapperClass,
    baseBtn: baseBtnClass,
    btnHover: btnHoverClass,
    clippedShadowFilter,
    clippedShadowHoverFilter,
  }
}

export function LinkButton({ link, profileId, profile, isPreview = false }: { link: Link, profileId: string, profile?: Profile, isPreview?: boolean }) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPreview) {
      e.preventDefault()
      return
    }
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profile_id: profileId,
        link_id: link.id,
        utm_source: params?.get('utm_source') || null,
        utm_medium: params?.get('utm_medium') || null,
        utm_campaign: params?.get('utm_campaign') || null,
      }),
    }).catch(err => console.error('Analytics error:', err))
  }

  if (link.link_type === 'header') {
    return <LinkHeader title={link.title} textColor={link.text_color} />
  }

  if (link.link_type === 'carousel') {
    return <LinkCarousel title={link.title} images={link.link_images || []} />
  }

  if (link.is_embed) {
    return <LinkEmbed url={link.url} />
  }

  const {
    wrapper,
    baseBtn,
    btnHover,
    clippedShadowFilter,
    clippedShadowHoverFilter,
  } = buildButtonClasses(profile, link)

  const buttonStyle: CSSWithCustomVars = {}
  if (link.bg_color) {
    const opacity = typeof link.bg_opacity === 'number' ? link.bg_opacity : 100
    buttonStyle.backgroundColor = hexToRgba(link.bg_color, opacity)
  } else if (typeof link.bg_opacity === 'number') {
    buttonStyle.backgroundColor = `rgba(255, 255, 255, ${link.bg_opacity / 100})`
  }

  const safeLinkTextColor = isSafeHexColor(link.text_color) ? link.text_color.trim() : null
  const safeProfileTextColor = isSafeHexColor(profile?.text_color) ? profile.text_color.trim() : null
  const textClr = safeLinkTextColor || safeProfileTextColor || '#ffffff'
  buttonStyle.color = textClr

  const isClippedButton = ['cut-corners', 'hexagon', 'diamond'].includes(profile?.button_shape || '')
  let customClippedBorderColor: string | undefined
  if (safeLinkTextColor) {
    if (isClippedButton) customClippedBorderColor = `${safeLinkTextColor}33`
    else buttonStyle.borderColor = `${safeLinkTextColor}33`
  } else if (safeProfileTextColor) {
    if (isClippedButton) customClippedBorderColor = `${safeProfileTextColor}33`
    else buttonStyle.borderColor = `${safeProfileTextColor}33`
  }

  const matchedPlatform = getPlatformByName(link.title)
  const showIcon = link.show_icon !== false

  let finalIconColor = getSafeHexColor(matchedPlatform?.color, '#ffffff')
  if (link.icon_color) {
    if (link.icon_color === 'text') {
      finalIconColor = textClr
    } else if (isSafeHexColor(link.icon_color)) {
      finalIconColor = link.icon_color.trim()
    } else {
      finalIconColor = getSafeHexColor(matchedPlatform?.color, '#ffffff')
    }
  } else {
    finalIconColor = textClr
  }

  const safeThumbnailUrl = getSafeHttpUrl(link.thumbnail_url)
  const ThumbnailImg = safeThumbnailUrl ? (
    <div className="w-7 h-7 rounded-full overflow-hidden border border-white/20 shadow-inner flex items-center justify-center shrink-0 z-10 group-hover:scale-105 transition-transform relative">
      <Image
        src={safeThumbnailUrl}
        alt=""
        fill
        className="object-cover"
        sizes="28px"
        loading="lazy"
        unoptimized={!isSupabaseStorageUrl(safeThumbnailUrl)}
      />
    </div>
  ) : null

  const PlatformIconEl = (showIcon && matchedPlatform?.icon)
    ? <matchedPlatform.icon size={24} color={finalIconColor} className="group-hover:scale-110 transition-transform drop-shadow-sm z-10 shrink-0" />
    : null

  const iconEl = ThumbnailImg || PlatformIconEl
  const hasGraphic = !!iconEl
  const pos = link.icon_position || 'left_far'
  const isRightFar = pos === 'right' || pos === 'right_far'
  const isLeftFar = pos === 'left' || pos === 'left_far'
  const isLeftNear = pos === 'left_near'
  const isRightNear = pos === 'right_near'

  const isNeon = profile?.button_style === 'neon'
  const clippedShape = (['cut-corners', 'hexagon', 'diamond'].includes(profile?.button_shape || '')
    ? profile?.button_shape
    : null) as ClippedShapeType | null
  const isClippedShape = Boolean(clippedShape)

  let spotlightClass = ''
  const wrapperStyle: CSSWithCustomVars = {}
  const effectiveClippedShadowFilter =
    isNeon && isClippedShape ? `drop-shadow(0 0 12px ${textClr})` : clippedShadowFilter
  const effectiveClippedShadowHoverFilter =
    isNeon && isClippedShape ? `drop-shadow(0 0 22px ${textClr})` : clippedShadowHoverFilter
  if (link.is_spotlight) {
    const spotClr = getSafeHexColor(link.spotlight_color, '#ffffff')
    const rgb = hexToRgb(spotClr)
    buttonStyle['--spotlight-color'] = spotClr
    buttonStyle['--spotlight-color-rgba'] = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.5)`
    buttonStyle['--spotlight-drop-shadow'] = `drop-shadow(0 0 15px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8))`
    if (!isClippedShape) {
      spotlightClass = 'spotlight-active'
    }
  }

  if (link.animation && link.animation !== 'none' && animationMap[link.animation]) {
    wrapperStyle.animation = animationMap[link.animation]
  }

  const finalBtnClass = cn(baseBtn, spotlightClass, btnHover)

  const hasNear = isLeftNear || isRightNear
  const hasFar = isLeftFar || isRightFar

  const btnLayoutClass = !hasGraphic
    ? 'justify-center w-full'
    : hasNear
      ? 'justify-center gap-2.5 w-full'
      : 'justify-between w-full'

  const btnStyleVal = profile?.button_style || 'soft'
  let clippedStrokeColor: string | null = null
  let clippedStrokeColorEnd: string | undefined
  let clippedStrokeWidth = 1
  const clippedBevel: ClippedBevelVariant | undefined =
    btnStyleVal === 'neumorphism' || btnStyleVal === 'claymorphism' ? btnStyleVal : undefined

  const isBrutalism = btnStyleVal === 'brutalism'

  if (clippedShape) {
    if (isBrutalism) {
      clippedStrokeColor = customClippedBorderColor || 'rgba(255, 255, 255, 0.8)'
      clippedStrokeWidth = 2
    } else if (btnStyleVal === 'neon') {
      clippedStrokeColor = customClippedBorderColor || textClr
      clippedStrokeWidth = 2
    } else if (btnStyleVal === 'neumorphism' || btnStyleVal === 'claymorphism') {
      clippedStrokeColor = customClippedBorderColor || 'rgba(255, 255, 255, 0.16)'
    } else if (btnStyleVal === 'outline') {
      clippedStrokeColor = customClippedBorderColor || 'rgba(255, 255, 255, 0.25)'
    } else if (btnStyleVal === 'glassmorphism') {
      clippedStrokeColor = customClippedBorderColor || 'rgba(255, 255, 255, 0.2)'
      if (!customClippedBorderColor) {
        clippedStrokeColorEnd = 'rgba(255, 255, 255, 0.05)'
      }
    } else if (btnStyleVal === 'shadow') {
      clippedStrokeColor = customClippedBorderColor || 'rgba(255, 255, 255, 0.15)'
    } else if (btnStyleVal === 'fill' || btnStyleVal === 'soft') {
      clippedStrokeColor = customClippedBorderColor || 'rgba(255, 255, 255, 0.12)'
    }
  }

  const safeHref = getSafeHref(link.url)

  const linkEl = (
    <a
      href={safeHref}
      onClick={handleClick}
      target="_blank"
      rel="noopener noreferrer"
      style={buttonStyle}
      className={cn(finalBtnClass, btnLayoutClass)}
    >
      {clippedShape && isNeon && (
        <ClippedShapeInsetGlow shape={clippedShape} color={textClr} />
      )}
      {clippedShape && clippedStrokeColor && (
        <ClippedShapeBorder
          shape={clippedShape}
          strokeColor={clippedStrokeColor}
          strokeColorEnd={clippedStrokeColorEnd}
          strokeWidth={clippedStrokeWidth}
          bevel={clippedBevel}
          className="transition-opacity group-hover:opacity-100 opacity-90"
        />
      )}
      {hasGraphic && (
        <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity"
          style={{ backgroundColor: matchedPlatform?.color || '#ffffff' }}
        />
      )}

      {isLeftFar && (
        <div className="w-10 flex items-center shrink-0 z-10 justify-start">
          {iconEl}
        </div>
      )}

      {isLeftNear && iconEl}

      <span className={cn(
        'z-10',
        hasFar ? 'flex-1 text-center' : 'text-center'
      )}>
        {link.title}
      </span>

      {isRightNear && iconEl}

      {isRightFar && (
        <div className="w-10 flex items-center shrink-0 z-10 justify-end">
          {iconEl}
        </div>
      )}
    </a>
  )

  const spotlightFilter: React.CSSProperties = link.is_spotlight && buttonStyle['--spotlight-drop-shadow']
    ? { filter: buttonStyle['--spotlight-drop-shadow'] }
    : {}

  const spotlightWrap = link.is_spotlight
    ? (children: React.ReactNode) => <div className="w-full relative block" style={spotlightFilter}>{children}</div>
    : (children: React.ReactNode) => <>{children}</>

  return spotlightWrap(
    <div className={wrapper} style={wrapperStyle}>
      {clippedShape && (effectiveClippedShadowFilter || isBrutalism) && (
        <ClippedShapeShadow
          shape={clippedShape}
          filter={effectiveClippedShadowFilter}
          hoverFilter={effectiveClippedShadowHoverFilter}
          casterColor={isNeon ? textClr : undefined}
          solidOffset={isBrutalism ? { x: 4, y: 4, color: 'rgba(255, 255, 255, 0.8)' } : undefined}
        />
      )}
      {linkEl}
    </div>
  )
}
