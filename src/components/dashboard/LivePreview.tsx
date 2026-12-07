'use client'

import Image from 'next/image'
import dynamic from 'next/dynamic'
import { memo, useEffect, useState } from 'react'
import { Pause, Play, Zap } from 'lucide-react'
import type { Profile, Link } from '@/types'
import { usePreviewStore } from '@/lib/preview-store'
import { LivePreviewSocialRow, LivePreviewLinkItem } from './LivePreviewParts'
import { getSafeCssUrl, getSafeHexColor, getSafeHttpUrl, isSafeBgColor, isSupabaseStorageUrl } from '@/lib/validations'

const AuroraBackground = dynamic(() => import('@/components/backgrounds/AuroraBackground'), { ssr: false })
const SnowfallBackground = dynamic(() => import('@/components/backgrounds/SnowfallBackground'), { ssr: false })
const MatrixBackground = dynamic(() => import('@/components/backgrounds/MatrixBackground'), { ssr: false })
const StarsBackground = dynamic(() => import('@/components/backgrounds/StarsBackground'), { ssr: false })
const ConfettiBackground = dynamic(() => import('@/components/backgrounds/ConfettiBackground'), { ssr: false })
const ParticlesBackground = dynamic(() => import('@/components/backgrounds/ParticlesBackground'), { ssr: false })

export const LivePreview = memo(function LivePreview({
  profile: initialProfile,
  links,
}: {
  profile?: Profile | null
  links?: Link[]
}) {
  const profile = usePreviewStore((s) => s.profile)
  const localLinks = usePreviewStore((s) => s.links)
  const setProfile = usePreviewStore((s) => s.setProfile)
  const setLinks = usePreviewStore((s) => s.setLinks)
  const [isPreviewPaused, setIsPreviewPaused] = useState(false)

  useEffect(() => {
    if (initialProfile) setProfile(initialProfile)
  }, [initialProfile, setProfile])

  useEffect(() => {
    if (links) setLinks(links)
  }, [links, setLinks])

  const bgStyle: React.CSSProperties = {}
  let bgClass = 'flex-1 w-full relative overflow-hidden flex flex-col'

  const safeBgColor = isSafeBgColor(profile?.bg_color) ? profile?.bg_color : null
  const safeBgImageUrl = getSafeCssUrl(profile?.bg_image_url)

  if (profile?.bg_type === 'solid') {
    bgStyle.backgroundColor = safeBgColor || '#09090b'
  } else if (profile?.bg_type === 'gradient') {
    bgStyle.background = safeBgColor || 'linear-gradient(to bottom, #ec4899, #f97316)'
  } else if (profile?.bg_type === 'image' && safeBgImageUrl) {
    bgStyle.backgroundImage = `url("${safeBgImageUrl}")`
    bgStyle.backgroundSize = 'cover'
    bgStyle.backgroundPosition = 'center'
    bgStyle.backgroundRepeat = 'no-repeat'
    bgClass += ' bg-cover bg-center bg-no-repeat'
  } else {
    bgStyle.backgroundColor = '#09090b'
  }

  const now = new Date()
  const activeLinks = (localLinks || []).filter((link) => {
    if (!link.is_active) return false
    if (link.valid_from && now < new Date(link.valid_from)) return false
    if (link.valid_until && now > new Date(link.valid_until)) return false
    return true
  })

  const normalLinks = activeLinks.filter((l) => !(l.is_sticky_cta && l.link_type === 'link'))
  const stickyLinks = activeLinks.filter((l) => l.is_sticky_cta && l.link_type === 'link')

  const avatarShapeClass =
    profile?.avatar_shape === 'rounded'
      ? 'rounded-2xl'
      : profile?.avatar_shape === 'hexagon'
      ? ''
      : 'rounded-full'
  const avatarClipPath =
    profile?.avatar_shape === 'hexagon'
      ? 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)'
      : undefined
  const defaultFrameColor1 = profile?.avatar_frame === 'gradient-ring' ? '#ec4899' : '#22d3ee'
  const frameColor1 = getSafeHexColor(profile?.avatar_frame_config?.color1 as string | undefined, defaultFrameColor1)
  const frameColor2 = getSafeHexColor(profile?.avatar_frame_config?.color2 as string | undefined, '#f97316')

  let frameClass = ''
  const frameStyle: React.CSSProperties = { clipPath: avatarClipPath }
  if (profile?.avatar_frame === 'gradient-ring') {
    frameClass = 'p-1'
    frameStyle.background = `linear-gradient(to top right, ${frameColor1}, ${frameColor2})`
    frameStyle.boxShadow = `0 0 15px ${frameColor1}80`
  } else if (profile?.avatar_frame === 'neon-glow') {
    frameClass = 'p-0.5'
    frameStyle.backgroundColor = frameColor1
    frameStyle.boxShadow = `0 0 20px ${frameColor1}cc`
  }

  const avatarSizeClass =
    profile?.avatar_size === 'small'
      ? 'w-16 h-16'
      : profile?.avatar_size === 'large'
      ? 'w-28 h-28'
      : 'w-24 h-24'

  const hasAnimation = Boolean(profile?.bg_animation && profile.bg_animation !== 'none')

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] items-center justify-center gap-3 p-4 lg:p-6 sticky top-16">
      {/* Smartphone Mockup (neutral dark frame, no off-palette violet glow) */}
      <div className="relative h-[640px] w-[330px] rounded-[2.5rem] border-[10px] border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden flex flex-col">
        <div className="absolute top-2 inset-x-0 h-5 flex justify-center z-50 pointer-events-none" aria-hidden="true">
          <div className="w-24 h-5 bg-black rounded-full border border-zinc-800" />
        </div>

        <div className={bgClass} style={bgStyle}>
          {(() => {
            const safeBgVideoUrl = getSafeHttpUrl(profile?.bg_video_url)
            if (profile?.bg_type !== 'video' || !safeBgVideoUrl) return null
            return (
              <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <video
                  src={safeBgVideoUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
            )
          })()}

          {profile?.bg_animation === 'aurora' && (
            <AuroraBackground
              config={profile?.bg_animation_config}
              paused={isPreviewPaused}
              ignoreReducedMotion={!isPreviewPaused}
            />
          )}
          {profile?.bg_animation === 'particles' && (
            <ParticlesBackground
              config={profile?.bg_animation_config}
              paused={isPreviewPaused}
              ignoreReducedMotion={!isPreviewPaused}
            />
          )}
          {profile?.bg_animation === 'snowfall' && (
            <SnowfallBackground
              config={profile?.bg_animation_config}
              paused={isPreviewPaused}
              ignoreReducedMotion={!isPreviewPaused}
            />
          )}
          {profile?.bg_animation === 'stars' && (
            <StarsBackground
              config={profile?.bg_animation_config}
              paused={isPreviewPaused}
              ignoreReducedMotion={!isPreviewPaused}
            />
          )}
          {profile?.bg_animation === 'matrix' && (
            <MatrixBackground
              config={profile?.bg_animation_config}
              paused={isPreviewPaused}
              ignoreReducedMotion={!isPreviewPaused}
            />
          )}
          {profile?.bg_animation === 'confetti' && (
            <ConfettiBackground
              config={profile?.bg_animation_config}
              paused={isPreviewPaused}
              ignoreReducedMotion={!isPreviewPaused}
            />
          )}
          {profile?.bg_animation === 'bokeh' && (
            <div
              className="absolute inset-0 z-0 opacity-40 mix-blend-screen blur-[8px] pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 30%, rgba(236,72,153,0.4) 0%, transparent 40%), radial-gradient(circle at 80% 60%, rgba(249,115,22,0.4) 0%, transparent 40%)',
                animation: 'pulseSlow 5s infinite alternate, bgMove 20s ease-in-out infinite',
                animationPlayState: isPreviewPaused ? 'paused' : 'running',
              }}
            />
          )}

          {(() => {
            const safeBannerUrl = getSafeHttpUrl(profile?.banner_url)
            if (!safeBannerUrl) return null
            return (
              <div className="absolute top-0 inset-x-0 h-24 w-full overflow-hidden border-b border-white/10 z-0">
                <Image
                  src={safeBannerUrl}
                  alt="Banner"
                  fill
                  className="object-cover"
                  sizes="330px"
                  unoptimized={!isSupabaseStorageUrl(safeBannerUrl)}
                />
              </div>
            )
          })()}

          {(profile?.bg_overlay_opacity ?? 0) > 0 && (
            <div
              className="absolute inset-0 bg-black pointer-events-none z-0"
              style={{ opacity: (profile?.bg_overlay_opacity ?? 0) / 100 }}
            />
          )}

          <div className="relative z-10 flex-1 w-full overflow-y-auto no-scrollbar pt-16 px-4 flex flex-col items-center">

          <div
            className={`relative z-10 w-full flex flex-col ${
              profile?.profile_align === 'left'
                ? 'items-start text-left'
                : profile?.profile_align === 'right'
                ? 'items-end text-right'
                : 'items-center text-center'
            } ${
              profile?.theme_style === 'glass'
                ? 'm-4 p-6 rounded-2xl border border-white/20 shadow-2xl w-[calc(100%-2rem)] shrink-0'
                : 'h-full p-5'
            } ${profile?.font_family || 'font-sans-theme'} ${profile?.banner_url && profile?.theme_style !== 'glass' ? 'pt-8' : ''}`}
            style={{
              color: profile?.text_color || '#ffffff',
              ...(profile?.theme_style === 'glass'
                ? {
                    backdropFilter: `blur(${profile?.glass_blur ?? 10}px)`,
                    backgroundColor: `rgba(255,255,255,${(profile?.glass_opacity ?? 20) / 100})`,
                  }
                : {}),
            }}
          >
            <div
              className={`relative flex items-center justify-center ${frameClass} mb-4 ${
                profile?.banner_url ? 'mt-4 border-4 border-zinc-950 bg-zinc-950' : ''
              } ${avatarShapeClass}`}
              style={frameStyle}
            >
              {(() => {
                const safeAvatarUrl = getSafeHttpUrl(profile?.avatar_url)
                if (safeAvatarUrl) {
                  return (
                    <div className={`relative border-2 border-white/25 ${avatarSizeClass} overflow-hidden ${avatarShapeClass}`} style={{ clipPath: avatarClipPath }}>
                      <Image
                        src={safeAvatarUrl}
                        alt="Avatar"
                        fill
                        className="object-cover"
                        sizes="112px"
                        unoptimized={!isSupabaseStorageUrl(safeAvatarUrl)}
                      />
                    </div>
                  )
                }
                return (
                  <div
                    className={`bg-zinc-800 flex items-center justify-center text-white text-3xl font-bold border-2 border-white/25 ${avatarSizeClass} ${avatarShapeClass}`}
                    style={{ clipPath: avatarClipPath }}
                  >
                    {profile?.username?.charAt(0).toUpperCase() || 'B'}
                  </div>
                )
              })()}
            </div>

            <p style={{ color: profile?.text_color || '#ffffff' }} className="font-bold text-lg mb-1 text-center">
              {profile?.full_name || `@${profile?.username || 'username'}`}
            </p>
            <p style={{ color: (profile?.text_color || '#ffffff') + 'dd' }} className="text-sm text-center mb-5 max-w-[250px]">
              {profile?.bio || 'No bio yet.'}
            </p>

            {(!profile?.social_placement || profile?.social_placement === 'top') && (
              <LivePreviewSocialRow profile={profile} className="mb-5" />
            )}

            <div
              className={`w-full pb-20 ${
                profile?.layout_type === 'grid'
                  ? 'grid grid-cols-2 gap-3'
                  : profile?.link_spacing === 'compact'
                  ? 'space-y-2'
                  : profile?.link_spacing === 'relaxed'
                  ? 'space-y-4'
                  : 'space-y-3'
              }`}
            >
              {normalLinks.map((link) => (
                <LivePreviewLinkItem key={link.id} link={link} profile={profile} />
              ))}

              {stickyLinks.length > 0 && (
                <div className="absolute bottom-6 left-0 right-0 px-4 z-50 flex flex-col gap-2">
                  {stickyLinks.map((link) => (
                    <LivePreviewLinkItem key={link.id} link={link} profile={profile} />
                  ))}
                </div>
              )}
            </div>

            {profile?.social_placement === 'bottom' && (
              <LivePreviewSocialRow profile={profile} className="mt-6 mb-4 w-full" />
            )}

            {profile?.show_branding !== false && (
              <div className="mt-4 mb-6 flex justify-center w-full z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-white/15 text-zinc-200 text-xs font-semibold">
                  <span>Powered by</span>
                  <span className="w-4 h-4 rounded bg-white flex items-center justify-center" aria-hidden="true">
                    <Zap className="w-2.5 h-2.5 text-zinc-950" />
                  </span>
                  <span className="font-bold text-white">Branch</span>
                </div>
              </div>
            )}
          </div>
          </div>
        </div>
      </div>

      {hasAnimation && (
        <button
          type="button"
          onClick={() => setIsPreviewPaused((prev) => !prev)}
          aria-pressed={isPreviewPaused}
          className="h-11 px-4 rounded-xl bg-zinc-900 border border-zinc-500 text-zinc-100 hover:bg-zinc-800 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {isPreviewPaused ? (
            <>
              <Play className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              Resume background preview
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              Pause background preview
            </>
          )}
        </button>
      )}
    </div>
  )
})
