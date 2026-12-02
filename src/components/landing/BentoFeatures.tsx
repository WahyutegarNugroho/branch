'use client'

import React, { useState } from 'react'
import {
  Calendar,
  Globe,
  QrCode,
  Check,
  Volume2,
  Play,
  Pause
} from 'lucide-react'
import { AnalyticsShowcaseCard } from './AnalyticsShowcaseCard'
import { ShaderShowcaseCard } from './ShaderShowcaseCard'

const WAVEFORM_BARS = [40, 65, 85, 30, 75, 95, 60, 45, 80, 100, 70, 50, 90, 65, 40, 85, 95, 35, 50, 75]

export function BentoFeatures() {
  const [mediaPlaying, setMediaPlaying] = useState(false)

  return (
    <section id="features" aria-labelledby="features-heading" className="scroll-mt-20 py-12 md:py-20 lg:py-28 px-4 sm:px-6 relative">
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="max-w-3xl mb-10 md:mb-14">
          <h2 id="features-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-none mb-8 font-heading text-balance">
            Everything you need to share your work.
          </h2>
          <p className="text-base lg:text-lg text-zinc-300 leading-relaxed max-w-2xl">
            From interactive embeds to privacy-friendly analytics, Branch gives you complete control over your bio page without bloat.
          </p>
        </div>

        <div className="space-y-8">
          {/* Block 1: First-Party Analytics */}
          <AnalyticsShowcaseCard />

          {/* Block 2: Asymmetric Split (Canvas Effects vs Operations Suite) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <ShaderShowcaseCard />

            {/* Right Column (5 cols): Media & Scheduling */}
            <div className="lg:col-span-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6">
              {/* Card A: Media & Embeds */}
              <div className="rounded-2xl bg-zinc-900 border border-white/[0.12] p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    <span>Media Embeds</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white font-heading">
                    Spotify, YouTube, TikTok & GitHub
                  </h3>
                  <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                    Play songs, podcast episodes, and videos directly on your page without sending visitors away.
                  </p>
                </div>

                {/* Interactive Embed Preview Box */}
                <div className="mt-5 p-3.5 rounded-xl bg-zinc-950 border border-white/[0.1] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        aria-pressed={mediaPlaying}
                        onClick={() => setMediaPlaying(p => !p)}
                        aria-label={mediaPlaying ? 'Pause inline player preview' : 'Play inline player preview'}
                        className="w-11 h-11 rounded-lg bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center text-emerald-300 hover:bg-emerald-500/30 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                      >
                        {mediaPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {mediaPlaying ? 'Playing Preview Track' : 'Spotify In-Line Player'}
                        </p>
                        <p className="text-xs text-zinc-300 truncate">
                          {mediaPlaying ? 'In-page playback active' : 'No external app redirect'}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono px-2.5 py-1 rounded bg-zinc-800 text-zinc-200 shrink-0">
                      Native
                    </span>
                  </div>

                  {/* Audio waveform */}
                  <div className="h-5 flex items-center justify-between gap-1 px-1" aria-hidden="true">
                    {WAVEFORM_BARS.map((h, i) => (
                      <span
                        key={i}
                        className={`w-1 rounded-full transition-colors ${mediaPlaying && i % 2 === 0 ? 'bg-emerald-300' : 'bg-emerald-400/60'
                          }`}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Card B: Link Scheduling & Custom Domain */}
              <div className="rounded-2xl bg-zinc-900 border border-white/[0.12] p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
                    <Globe className="w-4 h-4" aria-hidden="true" />
                    <span>Domain & Scheduling</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white font-heading">
                    Custom Domain & Timed Links
                  </h3>
                  <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                    Connect your personal domain (links.yourname.com) and set links to auto-publish or expire on specific dates.
                  </p>
                </div>

                <div>
                  <div className="mt-5 space-y-2.5">
                    <div className="p-3 rounded-xl bg-zinc-950 border border-white/[0.1] flex items-center justify-between gap-2">
                      <span className="text-sm font-mono text-zinc-200 truncate">links.yourbrand.com</span>
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded border border-emerald-500/30 shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>SSL ACTIVE</span>
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-950 border border-white/[0.1] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Calendar className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span className="text-sm font-medium text-zinc-200 truncate">Album Release Launch</span>
                      </div>
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30 shrink-0">
                        SCHEDULED
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/[0.1] flex items-center justify-between text-sm text-zinc-300">
                    <span>Vector QR code generation included</span>
                    <QrCode className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
