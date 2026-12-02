'use client'

import React, { useState } from 'react'
import dynamic from 'next/dynamic'
import { Palette, Pause, Play } from 'lucide-react'
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion'

const AuroraBackground = dynamic(() => import('@/components/backgrounds/AuroraBackground'), { ssr: false })
const MatrixBackground = dynamic(() => import('@/components/backgrounds/MatrixBackground'), { ssr: false })
const StarsBackground = dynamic(() => import('@/components/backgrounds/StarsBackground'), { ssr: false })
const ParticlesBackground = dynamic(() => import('@/components/backgrounds/ParticlesBackground'), { ssr: false })
const SnowfallBackground = dynamic(() => import('@/components/backgrounds/SnowfallBackground'), { ssr: false })
const ConfettiBackground = dynamic(() => import('@/components/backgrounds/ConfettiBackground'), { ssr: false })

const SHADERS = [
  { id: 'aurora', name: 'Aurora' },
  { id: 'matrix', name: 'Matrix' },
  { id: 'stars', name: 'Stars' },
  { id: 'particles', name: 'Particles' },
  { id: 'snowfall', name: 'Snowfall' },
  { id: 'confetti', name: 'Confetti' },
] as const

type ShaderId = typeof SHADERS[number]['id']

export function ShaderShowcaseCard() {
  const [activeShader, setActiveShader] = useState<ShaderId>('aurora')
  const [motionOverride, setMotionOverride] = useState<'auto' | 'playing' | 'paused'>('auto')
  const prefersReducedMotion = usePrefersReducedMotion()

  const isPaused =
    motionOverride === 'paused'
      ? true
      : motionOverride === 'playing'
      ? false
      : prefersReducedMotion
  const ignoreReducedMotion = motionOverride === 'playing'

  const toggleMotion = () => {
    setMotionOverride(isPaused ? 'playing' : 'paused')
  }

  return (
    <div className="lg:col-span-7 rounded-2xl bg-zinc-900 border border-white/[0.12] p-6 sm:p-8 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
          <Palette className="w-4 h-4" aria-hidden="true" />
          <span>Animated Backgrounds</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-white font-heading">
          6 Dynamic Canvas Effects Included
        </h3>
        <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
          Choose from interactive backgrounds like aurora, starfields, snow, particles, confetti, or matrix rain.
        </p>

        {/* Effect Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-5 mb-4">
          {SHADERS.map(shader => {
            const isSelected = activeShader === shader.id
            return (
              <button
                key={shader.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveShader(shader.id)}
                className={`min-h-11 px-3 rounded-xl text-sm font-medium border text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-[0.98] ${
                  isSelected
                    ? 'bg-white text-zinc-950 border-white font-bold'
                    : 'bg-zinc-950 border-zinc-500 text-zinc-200 hover:text-white hover:border-zinc-300'
                }`}
              >
                {shader.name}
              </button>
            )
          })}
        </div>

        {/* Live Canvas Viewport */}
        <div className="relative w-full h-56 rounded-xl overflow-hidden bg-black border border-white/[0.15]">
          {activeShader === 'aurora' && (
            <AuroraBackground config={{ theme: 0, speed: 1.2 }} paused={isPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}
          {activeShader === 'matrix' && (
            <MatrixBackground config={{ color: '#10b981', speed: 1.2, fontSize: 13 }} paused={isPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}
          {activeShader === 'stars' && (
            <StarsBackground config={{ starCount: 140, speed: 0.8 }} paused={isPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}
          {activeShader === 'particles' && (
            <ParticlesBackground config={{ density: 4500, linkDistance: 75 }} paused={isPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}
          {activeShader === 'snowfall' && (
            <SnowfallBackground config={{ flakeCount: 70, speed: 1 }} paused={isPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}
          {activeShader === 'confetti' && (
            <ConfettiBackground config={{ confettiCount: 60, speed: 1 }} paused={isPaused} ignoreReducedMotion={ignoreReducedMotion} />
          )}

          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-zinc-950/90 border border-zinc-600 text-xs font-mono text-zinc-200">
            {activeShader.toUpperCase()} • {isPaused ? 'PAUSED' : 'LIVE'}
          </div>

          <button
            type="button"
            aria-pressed={!isPaused}
            onClick={toggleMotion}
            aria-label={isPaused ? 'Play background animation' : 'Pause background animation'}
            className="absolute bottom-2.5 right-2.5 min-h-11 px-3 rounded-lg bg-zinc-950/90 border border-zinc-500 text-xs font-medium text-zinc-100 hover:bg-zinc-900 hover:border-zinc-300 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{isPaused ? 'Play' : 'Pause'}</span>
          </button>
        </div>
      </div>

      <p className="text-sm text-zinc-300 mt-4">
        Background components load dynamically on demand when enabled on a profile.
      </p>
    </div>
  )
}
