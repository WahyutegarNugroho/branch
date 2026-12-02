'use client'

import React, { useState } from 'react'
import dynamic from 'next/dynamic'
import {
  ExternalLink,
  Play,
  Pause,
  CheckCircle2,
  Globe,
  Sliders,
  Music,
  Compass,
  Terminal,
  Disc3
} from 'lucide-react'
import {
  FaInstagram,
  FaGithub,
  FaYoutube,
  FaSpotify,
  FaXTwitter
} from 'react-icons/fa6'
import { ARCHETYPES, type Archetype } from './hero-archetypes'
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion'

const AuroraBackground = dynamic(() => import('@/components/backgrounds/AuroraBackground'), { ssr: false })
const MatrixBackground = dynamic(() => import('@/components/backgrounds/MatrixBackground'), { ssr: false })
const StarsBackground = dynamic(() => import('@/components/backgrounds/StarsBackground'), { ssr: false })

function NowPlayingIcon({ type }: { type: NonNullable<Archetype['nowPlaying']>['icon'] }) {
  switch (type) {
    case 'music':
      return <Music className="w-4 h-4 text-emerald-400" aria-hidden="true" />
    case 'compass':
      return <Compass className="w-4 h-4 text-emerald-400" aria-hidden="true" />
    case 'terminal':
      return <Terminal className="w-4 h-4 text-emerald-400" aria-hidden="true" />
    case 'disc':
      return <Disc3 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
  }
}

const SOCIAL_ITEMS = [
  { id: 'x', label: 'Preview X profile', Icon: FaXTwitter },
  { id: 'instagram', label: 'Preview Instagram profile', Icon: FaInstagram },
  { id: 'github', label: 'Preview GitHub profile', Icon: FaGithub },
  { id: 'spotify', label: 'Preview Spotify profile', Icon: FaSpotify },
  { id: 'youtube', label: 'Preview YouTube profile', Icon: FaYoutube },
] as const

export function HeroLivePreview() {
  const [activeId, setActiveId] = useState('ben')
  const [isPlaying, setIsPlaying] = useState(false)
  const [motionOverride, setMotionOverride] = useState<'auto' | 'playing' | 'paused'>('auto')
  const [activeLinkClicks, setActiveLinkClicks] = useState<Record<string, number>>({})
  const [socialNotice, setSocialNotice] = useState<string | null>(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  const bgPaused =
    motionOverride === 'paused'
      ? true
      : motionOverride === 'playing'
      ? false
      : prefersReducedMotion
  const ignoreReducedMotion = motionOverride === 'playing'

  const toggleBgMotion = () => {
    setMotionOverride(bgPaused ? 'playing' : 'paused')
  }

  const current = ARCHETYPES.find(a => a.id === activeId) ?? ARCHETYPES[0]

  const handleLinkClick = (title: string) => {
    setActiveLinkClicks(prev => ({
      ...prev,
      [title]: (prev[title] || 0) + 1
    }))
  }

  return (
    <div className="w-full flex flex-col items-center">
      {/* Preset Archetype Switcher Bar */}
      <div
        role="group"
        aria-label="Preview profile themes"
        className="w-full flex items-center justify-start sm:justify-center gap-2 p-1.5 mb-6 overflow-x-auto no-scrollbar rounded-xl bg-zinc-900 border border-zinc-700 max-w-lg"
      >
        {ARCHETYPES.map(theme => {
          const isActive = theme.id === activeId
          return (
            <button
              key={theme.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setActiveId(theme.id)
                setSocialNotice(null)
              }}
              className={`flex items-center gap-2 min-h-11 px-3.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer select-none active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                isActive
                  ? 'bg-white text-zinc-950 font-semibold'
                  : 'text-zinc-200 hover:text-white hover:bg-zinc-800 border border-transparent hover:border-zinc-500'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 rounded-full ${
                  theme.bgType === 'aurora' || theme.bgType === 'matrix'
                    ? 'bg-emerald-400'
                    : theme.bgType === 'stars'
                    ? 'bg-zinc-200'
                    : 'bg-zinc-400'
                }`}
              />
              {theme.label}
            </button>
          )
        })}
      </div>

      {/* Smartphone Device Frame (40px outer - 12px padding = 28px inner) */}
      <div className="relative w-full max-w-[340px] sm:max-w-[360px] min-h-[640px] rounded-[2.5rem] p-3 bg-zinc-900 border border-zinc-700 shadow-[0_25px_70px_rgba(0,0,0,0.8)]">
        <div
          className={`relative w-full min-h-[616px] rounded-[1.75rem] overflow-hidden flex flex-col justify-between p-5 transition-colors duration-300 ${current.bgClass} ${current.fontClass}`}
          style={current.bgStyle}
        >
          {/* Dynamic Canvas/Gradient Background */}
          {current.bgType === 'aurora' && (
            <AuroraBackground config={{ theme: 0, speed: 1.2 }} paused={bgPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}
          {current.bgType === 'matrix' && (
            <MatrixBackground config={{ color: '#10b981', speed: 1, fontSize: 13 }} paused={bgPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}
          {current.bgType === 'stars' && (
            <StarsBackground config={{ starCount: 160, speed: 0.8 }} paused={bgPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}

          {/* Scrim for guaranteed AA contrast over dynamic backgrounds */}
          {current.bgType !== 'solid' && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/80 pointer-events-none z-[1]"
            />
          )}

          {/* Phone Top Bar */}
          <div className="relative z-20 flex items-center justify-between px-2 pt-1 pb-2 text-xs text-zinc-300">
            <span className="font-semibold text-white">9:41</span>
            {current.bgType !== 'solid' ? (
              <button
                type="button"
                onClick={toggleBgMotion}
                aria-pressed={!bgPaused}
                className="px-3 min-h-8 rounded-full bg-zinc-950/90 border border-zinc-600 text-[11px] font-mono text-zinc-200 hover:text-white hover:border-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              >
                {bgPaused ? 'Play bg' : 'Pause bg'}
              </button>
            ) : (
              <div className="w-20 h-4 bg-zinc-950 rounded-full border border-zinc-700" aria-hidden="true" />
            )}
            <div className="flex items-center gap-1 text-xs" aria-hidden="true">
              <span>5G</span>
              <div className="w-4 h-2 border border-zinc-400 rounded-xs flex items-center p-0.5">
                <div className="w-full h-full bg-zinc-200 rounded-2xs" />
              </div>
            </div>
          </div>

          {/* Profile Header & Bio */}
          <div className="relative z-10 flex flex-col items-center text-center mt-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-950/90 border border-zinc-600 text-xs text-zinc-200 mb-3">
              <Globe className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span className="font-mono">{current.domain}</span>
            </div>

            <div className="relative mb-3">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold ${current.avatarBg}`}>
                {current.avatarInitials}
              </div>
              {current.verified && (
                <div className="absolute -bottom-0.5 -right-0.5 p-0.5 bg-zinc-950 rounded-full">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-zinc-950" aria-label="Verified profile" />
                </div>
              )}
            </div>

            <p className="text-lg font-bold text-white tracking-tight">
              {current.name}
            </p>
            <p className="text-xs text-zinc-200 max-w-[250px] mt-1 leading-relaxed">
              {current.bio}
            </p>

            {/* Social Icons Dock (44px touch targets) */}
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {SOCIAL_ITEMS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-label={label}
                  onClick={() => setSocialNotice(`${current.handle} • ${id} tapped`)}
                  className="w-11 h-11 rounded-full flex items-center justify-center text-zinc-200 hover:bg-white/15 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </button>
              ))}
            </div>
            {socialNotice && (
              <p role="status" className="text-xs font-mono text-emerald-300 mt-1">
                {socialNotice}
              </p>
            )}
          </div>

          {/* Links List */}
          <div className="relative z-10 flex flex-col gap-2.5 my-4">
            {current.links.map((link) => {
              const clickCount = activeLinkClicks[link.title] || 0
              return (
                <button
                  key={link.title}
                  type="button"
                  onClick={() => handleLinkClick(link.title)}
                  className={`group relative w-full min-h-12 px-3.5 py-2.5 text-left flex items-center justify-between transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${current.buttonClass} ${current.buttonShape}`}
                >
                  {link.isSpotlight && (
                    <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded bg-zinc-900 border border-amber-400/60 text-[10px] font-mono font-semibold text-amber-300">
                      Spotlight
                    </span>
                  )}

                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-semibold leading-snug truncate">
                      {link.title}
                    </p>
                    {link.sub && (
                      <p className="text-[11px] text-zinc-300 leading-tight truncate mt-0.5">
                        {link.sub}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    {clickCount > 0 && (
                      <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 tabular-nums">
                        +{clickCount}
                      </span>
                    )}
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-300 group-hover:text-white transition-colors" aria-hidden="true" />
                  </div>
                </button>
              )
            })}

            {/* Rich Media Embed Preview: Audio Player */}
            {current.nowPlaying && (
              <div className="w-full p-2.5 rounded-xl bg-zinc-950/90 border border-zinc-600 flex items-center justify-between gap-2 text-white">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/15 flex items-center justify-center shrink-0 border border-emerald-500/40">
                    <NowPlayingIcon type={current.nowPlaying.icon} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate leading-tight">
                      {isPlaying ? `Playing: ${current.nowPlaying.title}` : current.nowPlaying.title}
                    </p>
                    <p className="text-[11px] text-zinc-300 truncate">
                      {current.nowPlaying.artist}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-pressed={isPlaying}
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-11 h-11 rounded-full bg-white text-zinc-950 flex items-center justify-center hover:bg-zinc-200 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                  aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
              </div>
            )}
          </div>

          {/* Phone Bottom Footer Branding */}
          <div className="relative z-10 pt-2 pb-1 text-center">
            <div className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300">
              <span>powered by</span>
              <span className="font-bold text-white tracking-wider uppercase text-[11px]">branch</span>
            </div>
            <div className="w-28 h-1 bg-white/30 rounded-full mx-auto mt-2" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Micro instructions under phone */}
      <p className="text-sm text-zinc-300 mt-4 flex items-center gap-2 text-center">
        <Sliders className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
        <span>Select a preset above to preview themes and button styles</span>
      </p>
    </div>
  )
}
