'use client'

import { ChevronDown } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import type { AnimationConfig } from '@/types'

const ANIMATIONS = [
  { val: 'none', label: 'None' },
  { val: 'aurora', label: 'Aurora Waves' },
  { val: 'particles', label: 'Particles' },
  { val: 'snowfall', label: 'Snowfall' },
  { val: 'stars', label: 'Stars' },
  { val: 'matrix', label: 'Matrix' },
  { val: 'confetti', label: 'Confetti' },
  { val: 'bokeh', label: 'Bokeh' },
]

const MATRIX_COLORS = [
  { hex: '#0F0', label: 'Green' },
  { hex: '#F00', label: 'Red' },
  { hex: '#00F', label: 'Blue' },
  { hex: '#F0F', label: 'Magenta' },
  { hex: '#0FF', label: 'Cyan' },
]

export function AnimationConfigSection({
  bgAnimation,
  setBgAnimation,
  bgAnimationConfig,
  updateBgConfig,
}: {
  bgAnimation: string
  setBgAnimation: (val: string) => void
  bgAnimationConfig: AnimationConfig
  updateBgConfig: (key: string, value: unknown) => void
}) {
  return (
    <div className="space-y-4 pt-4 border-t border-white/[0.1]">
      <fieldset className="space-y-2.5">
        <legend className="text-zinc-200 font-semibold text-sm">Background Animation</legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ANIMATIONS.map((anim) => {
            const isSelected = bgAnimation === anim.val
            return (
              <button
                key={anim.val}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setBgAnimation(anim.val)}
                className={`min-h-12 px-2 flex items-center justify-center rounded-xl border-2 cursor-pointer transition-colors text-xs sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isSelected
                    ? 'border-white bg-zinc-800 text-white font-semibold'
                    : 'border-zinc-500 bg-zinc-900 text-zinc-200 hover:border-zinc-300 hover:text-white'
                }`}
              >
                {anim.label}
              </button>
            )
          })}
          <input type="hidden" name="bg_animation" value={bgAnimation} />
        </div>
      </fieldset>

      {bgAnimation !== 'none' && bgAnimation !== 'bokeh' && (
        <div className="space-y-4 pt-2">
          <p className="text-zinc-200 font-semibold text-xs uppercase tracking-wider">
            Customize {bgAnimation}
          </p>

          {bgAnimation === 'aurora' && (
            <div className="space-y-4 p-4 rounded-xl border border-zinc-600 bg-zinc-900">
              <div className="space-y-1.5">
                <Label htmlFor="aurora-theme-select" className="text-zinc-200 text-xs font-semibold">
                  Color Theme
                </Label>
                <div className="relative">
                  <select
                    id="aurora-theme-select"
                    value={String(bgAnimationConfig.theme ?? '0')}
                    onChange={(e) => updateBgConfig('theme', parseInt(e.target.value, 10))}
                    className="w-full appearance-none [color-scheme:dark] bg-zinc-950 border border-zinc-500 rounded-xl h-11 pl-3 pr-10 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                  >
                    <option value="0">Emerald / Cyan / Indigo</option>
                    <option value="1">Purple / Cyan / Mint</option>
                    <option value="2">Emerald / Violet / Amber</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-zinc-300 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Speed ({bgAnimationConfig.speed ?? 1}x)
                </Label>
                <Slider
                  aria-label="Aurora speed"
                  value={[bgAnimationConfig.speed ?? 1]}
                  onValueChange={(v) => updateBgConfig('speed', Array.isArray(v) ? v[0] : v)}
                  min={0.1} max={3} step={0.1}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
            </div>
          )}

          {bgAnimation === 'snowfall' && (
            <div className="space-y-4 p-4 rounded-xl border border-zinc-600 bg-zinc-900">
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Flake Count ({bgAnimationConfig.flakeCount ?? 100})
                </Label>
                <Slider
                  aria-label="Snowfall flake count"
                  value={[bgAnimationConfig.flakeCount ?? 100]}
                  onValueChange={(v) => updateBgConfig('flakeCount', Array.isArray(v) ? v[0] : v)}
                  min={10} max={300} step={10}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Fall Speed ({bgAnimationConfig.speed ?? 1}x)
                </Label>
                <Slider
                  aria-label="Snowfall speed"
                  value={[bgAnimationConfig.speed ?? 1]}
                  onValueChange={(v) => updateBgConfig('speed', Array.isArray(v) ? v[0] : v)}
                  min={0.1} max={5} step={0.1}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="snow-wind-select" className="text-zinc-200 text-xs font-semibold">
                  Wind Direction
                </Label>
                <div className="relative">
                  <select
                    id="snow-wind-select"
                    value={bgAnimationConfig.wind ?? 'right'}
                    onChange={(e) => updateBgConfig('wind', e.target.value)}
                    className="w-full appearance-none [color-scheme:dark] bg-zinc-950 border border-zinc-500 rounded-xl h-11 pl-3 pr-10 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                  >
                    <option value="left">Left</option>
                    <option value="none">Straight Down</option>
                    <option value="right">Right</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-zinc-300 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                </div>
              </div>
            </div>
          )}

          {bgAnimation === 'matrix' && (
            <div className="space-y-4 p-4 rounded-xl border border-zinc-600 bg-zinc-900">
              <fieldset className="space-y-2">
                <legend className="text-zinc-200 text-xs font-semibold">Text Color</legend>
                <div className="flex flex-wrap gap-2">
                  {MATRIX_COLORS.map(({ hex, label }) => {
                    const isSelected = bgAnimationConfig.color === hex || (!bgAnimationConfig.color && hex === '#0F0')
                    return (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Matrix color ${label}`}
                        aria-pressed={isSelected}
                        onClick={() => updateBgConfig('color', hex)}
                        className={`w-11 h-11 rounded-full border-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                          isSelected ? 'border-white ring-2 ring-emerald-400' : 'border-zinc-500'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    )
                  })}
                </div>
              </fieldset>
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Font Size ({bgAnimationConfig.fontSize ?? 14}px)
                </Label>
                <Slider
                  aria-label="Matrix font size"
                  value={[bgAnimationConfig.fontSize ?? 14]}
                  onValueChange={(v) => updateBgConfig('fontSize', Array.isArray(v) ? v[0] : v)}
                  min={8} max={32} step={2}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Fall Speed ({bgAnimationConfig.speed ?? 1}x)
                </Label>
                <Slider
                  aria-label="Matrix fall speed"
                  value={[bgAnimationConfig.speed ?? 1]}
                  onValueChange={(v) => updateBgConfig('speed', Array.isArray(v) ? v[0] : v)}
                  min={0.5} max={3} step={0.1}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
            </div>
          )}

          {bgAnimation === 'stars' && (
            <div className="space-y-4 p-4 rounded-xl border border-zinc-600 bg-zinc-900">
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Star Count ({bgAnimationConfig.starCount ?? 200})
                </Label>
                <Slider
                  aria-label="Star count"
                  value={[bgAnimationConfig.starCount ?? 200]}
                  onValueChange={(v) => updateBgConfig('starCount', Array.isArray(v) ? v[0] : v)}
                  min={50} max={500} step={25}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Movement Speed ({bgAnimationConfig.speed ?? 1}x)
                </Label>
                <Slider
                  aria-label="Star movement speed"
                  value={[bgAnimationConfig.speed ?? 1]}
                  onValueChange={(v) => updateBgConfig('speed', Array.isArray(v) ? v[0] : v)}
                  min={0} max={5} step={0.2}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
            </div>
          )}

          {bgAnimation === 'confetti' && (
            <div className="space-y-4 p-4 rounded-xl border border-zinc-600 bg-zinc-900">
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Confetti Count ({bgAnimationConfig.confettiCount ?? 150})
                </Label>
                <Slider
                  aria-label="Confetti count"
                  value={[bgAnimationConfig.confettiCount ?? 150]}
                  onValueChange={(v) => updateBgConfig('confettiCount', Array.isArray(v) ? v[0] : v)}
                  min={20} max={300} step={10}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Gravity / Speed ({bgAnimationConfig.speed ?? 1}x)
                </Label>
                <Slider
                  aria-label="Confetti speed"
                  value={[bgAnimationConfig.speed ?? 1]}
                  onValueChange={(v) => updateBgConfig('speed', Array.isArray(v) ? v[0] : v)}
                  min={0.2} max={3} step={0.1}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
            </div>
          )}

          {bgAnimation === 'particles' && (
            <div className="space-y-4 p-4 rounded-xl border border-zinc-600 bg-zinc-900">
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">Particle Density</Label>
                <Slider
                  aria-label="Particle density"
                  value={[bgAnimationConfig.density ?? 10000]}
                  onValueChange={(v) => updateBgConfig('density', Array.isArray(v) ? v[0] : v)}
                  min={4000} max={20000} step={1000}
                  className="w-full [&_[role=slider]]:bg-white"
                />
                <p className="text-xs text-zinc-300">Lower values produce more particles.</p>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Link Distance ({bgAnimationConfig.linkDistance ?? 120}px)
                </Label>
                <Slider
                  aria-label="Particle link distance"
                  value={[bgAnimationConfig.linkDistance ?? 120]}
                  onValueChange={(v) => updateBgConfig('linkDistance', Array.isArray(v) ? v[0] : v)}
                  min={50} max={250} step={10}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-200 text-xs font-semibold">
                  Movement Speed ({bgAnimationConfig.speed ?? 1}x)
                </Label>
                <Slider
                  aria-label="Particle movement speed"
                  value={[bgAnimationConfig.speed ?? 1]}
                  onValueChange={(v) => updateBgConfig('speed', Array.isArray(v) ? v[0] : v)}
                  min={0.1} max={3} step={0.1}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
