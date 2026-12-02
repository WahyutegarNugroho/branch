'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Type,
  Square,
  MousePointerClick,
  Palette,
  Eye,
  Check
} from 'lucide-react'

type ButtonShape = 'pill' | 'rounded' | 'sharp' | 'brutalist' | 'glass'
type FontOption = 'sans' | 'space' | 'serif' | 'mono'
type AnimationStyle = 'none' | 'spotlight' | 'pulse'

interface StylePreset {
  id: string
  name: string
  bg: string
  text: string
  border: string
}

const COLOR_PRESETS: StylePreset[] = [
  { id: 'monochrome', name: 'Monochrome', bg: 'bg-white hover:bg-zinc-100', text: 'text-zinc-950', border: 'border-white' },
  { id: 'emerald', name: 'Emerald Cyber', bg: 'bg-emerald-500 hover:bg-emerald-400', text: 'text-zinc-950 font-bold', border: 'border-emerald-400' },
  { id: 'glass', name: 'Frosted Glass', bg: 'bg-white/15 hover:bg-white/25 backdrop-blur-md', text: 'text-white', border: 'border-white/40' },
  { id: 'slate', name: 'Dark Slate', bg: 'bg-zinc-800 hover:bg-zinc-700', text: 'text-white', border: 'border-zinc-500' },
]

const SAMPLE_LINKS = [
  { id: 'featured', label: 'Featured Project', tag: 'NEW' },
  { id: 'docs', label: 'Documentation & Guide', tag: 'DOCS' },
  { id: 'community', label: 'Join Creator Community', tag: 'COMMUNITY' },
] as const

export function InteractiveStudio() {
  const [shape, setShape] = useState<ButtonShape>('rounded')
  const [font, setFont] = useState<FontOption>('sans')
  const [animation, setAnimation] = useState<AnimationStyle>('spotlight')
  const [colorPreset, setColorPreset] = useState<StylePreset>(COLOR_PRESETS[0])
  const [selectedSample, setSelectedSample] = useState<string>('featured')

  const getShapeClass = () => {
    switch (shape) {
      case 'pill':
        return 'rounded-full'
      case 'rounded':
        return 'rounded-xl'
      case 'sharp':
        return 'rounded-none'
      case 'brutalist':
        return 'rounded-none border-2 border-white shadow-[4px_4px_0_0_#ffffff] active:translate-x-1 active:translate-y-1 active:shadow-none'
      case 'glass':
        return 'rounded-xl border border-white/35'
    }
  }

  const getFontClass = () => {
    switch (font) {
      case 'sans':
        return 'font-sans'
      case 'space':
        return 'font-space tracking-tight'
      case 'serif':
        return 'font-serif italic'
      case 'mono':
        return 'font-mono'
    }
  }

  return (
    <section id="studio" aria-labelledby="studio-heading" className="scroll-mt-20 py-12 md:py-20 lg:py-28 px-4 sm:px-6 border-t border-white/[0.12] bg-zinc-950">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-10 md:mb-12">
          <h2 id="studio-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-none mb-8 font-heading text-balance">
            Make it match your style.
          </h2>
          <p className="text-base lg:text-lg text-zinc-300 leading-relaxed max-w-2xl">
            Choose button shapes, fonts, and colors to see how your links will appear to visitors before you sign up.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Control 1: Button Shapes */}
            <fieldset className="p-5 rounded-2xl bg-zinc-900 border border-white/[0.12]">
              <legend className="text-xs font-semibold uppercase tracking-wider text-zinc-200 flex items-center gap-2 mb-3">
                <Square className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Button Shape</span>
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  { id: 'rounded', label: 'Rounded XL' },
                  { id: 'pill', label: 'Full Pill' },
                  { id: 'sharp', label: 'Sharp 90°' },
                  { id: 'brutalist', label: '3D Brutalist' },
                  { id: 'glass', label: 'Frosted Glass' },
                ].map(item => {
                  const isActive = shape === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setShape(item.id as ButtonShape)}
                      className={`min-h-11 px-3 text-sm font-medium rounded-xl border transition-colors cursor-pointer select-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                        isActive
                          ? 'bg-white text-zinc-950 border-white font-bold'
                          : 'bg-zinc-950 text-zinc-200 border-zinc-500 hover:border-zinc-300 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {/* Control 2: Typography */}
            <fieldset className="p-5 rounded-2xl bg-zinc-900 border border-white/[0.12]">
              <legend className="text-xs font-semibold uppercase tracking-wider text-zinc-200 flex items-center gap-2 mb-3">
                <Type className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Font</span>
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'sans', label: 'Inter Sans', sample: 'Modern & Clean' },
                  { id: 'space', label: 'Space Grotesk', sample: 'Editorial Tech' },
                  { id: 'serif', label: 'Playfair Serif', sample: 'High Editorial' },
                  { id: 'mono', label: 'JetBrains Mono', sample: 'Code / Hacker' },
                ].map(item => {
                  const isActive = font === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setFont(item.id as FontOption)}
                      className={`min-h-11 p-3 text-left rounded-xl border transition-colors cursor-pointer select-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                        isActive
                          ? 'bg-white text-zinc-950 border-white font-semibold'
                          : 'bg-zinc-950 text-zinc-200 border-zinc-500 hover:border-zinc-300 hover:text-white'
                      }`}
                    >
                      <p className="text-sm font-bold">{item.label}</p>
                      <p className="text-xs opacity-80 mt-0.5">{item.sample}</p>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {/* Control 3: Color Palette Presets */}
            <fieldset className="p-5 rounded-2xl bg-zinc-900 border border-white/[0.12]">
              <legend className="text-xs font-semibold uppercase tracking-wider text-zinc-200 flex items-center gap-2 mb-3">
                <Palette className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Button Colors</span>
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {COLOR_PRESETS.map(preset => {
                  const isActive = colorPreset.id === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setColorPreset(preset)}
                      className={`min-h-11 flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer select-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                        isActive
                          ? 'border-emerald-400 bg-emerald-500/15 text-white font-semibold'
                          : 'border-zinc-500 bg-zinc-950 text-zinc-200 hover:border-zinc-300 hover:text-white'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full border border-white/40 shrink-0 ${preset.bg}`} aria-hidden="true" />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {/* Control 4: Micro-Animations */}
            <fieldset className="p-5 rounded-2xl bg-zinc-900 border border-white/[0.12]">
              <legend className="text-xs font-semibold uppercase tracking-wider text-zinc-200 flex items-center gap-2 mb-3">
                <Eye className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Link Highlight Effect</span>
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'spotlight', label: 'Spotlight Halo' },
                  { id: 'pulse', label: 'Breathing Pulse' },
                  { id: 'none', label: 'Clean Static' },
                ].map(item => {
                  const isActive = animation === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setAnimation(item.id as AnimationStyle)}
                      className={`min-h-11 px-3 text-sm font-medium rounded-xl border transition-colors text-center cursor-pointer select-none active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                        isActive
                          ? 'bg-white text-zinc-950 border-white font-bold'
                          : 'bg-zinc-950 text-zinc-200 border-zinc-500 hover:border-zinc-300 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>

          {/* Right Live Canvas (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-sm rounded-2xl p-6 bg-zinc-900 border border-white/[0.12] shadow-2xl">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/[0.1] text-xs text-zinc-300">
                <span className="font-mono">Live Preview</span>
                <span className="font-mono text-emerald-400">
                  {shape} • {font}
                </span>
              </div>

              {/* Sample Profile Header */}
              <div className={`text-center mb-6 ${getFontClass()}`}>
                <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-500 text-white font-bold text-lg flex items-center justify-center mx-auto mb-3">
                  M
                </div>
                <p className="text-lg font-bold text-white tracking-tight">Maya</p>
                <p className="text-sm text-zinc-300 mt-1">
                  Product designer based in Jakarta.
                </p>
              </div>

              {/* Interactive Sample Buttons */}
              <div className={`space-y-3 ${getFontClass()}`}>
                {SAMPLE_LINKS.map((item, idx) => {
                  const isSelected = selectedSample === item.id
                  const effectClass = idx === 0
                    ? animation === 'spotlight'
                      ? 'shadow-[0_0_20px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400/60'
                      : animation === 'pulse'
                      ? 'motion-safe:animate-pulse'
                      : ''
                    : ''

                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedSample(item.id)}
                      className={`group w-full min-h-12 px-4 flex items-center justify-between text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${getShapeClass()} ${colorPreset.bg} ${colorPreset.text} ${colorPreset.border} border ${effectClass}`}
                    >
                      <span className="truncate pr-2">{item.label}</span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono opacity-80 shrink-0">
                        {isSelected ? <Check className="w-4 h-4" aria-hidden="true" /> : idx === 0 ? <MousePointerClick className="w-4 h-4" aria-hidden="true" /> : null}
                        <span>{item.tag}</span>
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Claim Action */}
              <div className="mt-8 pt-5 border-t border-white/[0.1] text-center">
                <Link
                  href="/register"
                  className="w-full h-12 inline-flex items-center justify-center rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-[0.98] cursor-pointer"
                >
                  Claim your link with this style
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
