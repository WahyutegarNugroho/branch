'use client'

import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { SelectableGrid } from '@/components/shared/SelectableGrid'

interface ButtonFontSectionProps {
  buttonShape: string
  setButtonShape: (val: string) => void
  buttonStyle: string
  setButtonStyle: (val: string) => void
  themeStyle: string
  setThemeStyle: (val: string) => void
  themeLock: boolean
  setThemeLock: (val: boolean) => void
  buttonHoverEffect: string
  setButtonHoverEffect: (val: string) => void
  fontFamily: string
  setFontFamily: (val: string) => void
  glassBlur: number[]
  setGlassBlur: (val: number[]) => void
  glassOpacity: number[]
  setGlassOpacity: (val: number[]) => void
}

const shapeItems = [
  { val: 'rounded-none', label: 'Square' },
  { val: 'rounded-xl', label: 'Rounded' },
  { val: 'rounded-3xl', label: 'Curve' },
  { val: 'rounded-full', label: 'Pill' },
  { val: 'cut-corners', label: 'Cut Corners' },
  { val: 'leaf', label: 'Leaf' },
  { val: 'hexagon', label: 'Hexagon' },
  { val: 'diamond', label: 'Diamond' },
]

const styleItems = [
  { val: 'fill', label: 'Filled' },
  { val: 'outline', label: 'Outline' },
  { val: 'soft', label: 'Soft' },
  { val: 'shadow', label: 'Shadow' },
  { val: 'neumorphism', label: 'Neumorphism' },
  { val: 'glassmorphism', label: 'Frosted Glass' },
  { val: 'neon', label: 'Neon Glow' },
  { val: 'brutalism', label: 'Brutalism' },
  { val: 'claymorphism', label: 'Claymorphism' },
]

const hoverItems = [
  { val: 'none', label: 'None' },
  { val: 'scale', label: 'Scale Up' },
  { val: 'lift', label: 'Lift & Shadow' },
  { val: 'glow', label: 'Glow' },
  { val: 'wobble', label: 'Wobble' },
  { val: 'pulse', label: 'Pulse' },
  { val: 'shine', label: 'Shine' },
  { val: 'glitch', label: 'Glitch' },
]

const fontItems = [
  { val: 'font-sans-theme', label: 'Classic Sans', preview: 'Abc', previewClass: 'font-sans-theme' },
  { val: 'font-display-theme', label: 'Jakarta Display', preview: 'Abc', previewClass: 'font-display-theme' },
  { val: 'font-serif-theme', label: 'Georgia Serif', preview: 'Abc', previewClass: 'font-serif-theme' },
  { val: 'font-mono-theme', label: 'Space Mono', preview: 'Abc', previewClass: 'font-mono-theme' },
  { val: 'font-handwriting', label: 'Caveat Hand', preview: 'Abc', previewClass: 'font-handwriting' },
  { val: 'font-comic', label: 'Comic Neue', preview: 'Abc', previewClass: 'font-comic' },
  { val: 'font-elegant', label: 'Playfair', preview: 'Abc', previewClass: 'font-elegant' },
  { val: 'font-pixel', label: '8-Bit Pixel', preview: 'Abc', previewClass: 'font-pixel' },
  { val: 'font-space', label: 'Space Grotesk', preview: 'Abc', previewClass: 'font-space' },
  { val: 'font-oswald', label: 'Oswald', preview: 'Abc', previewClass: 'font-oswald' },
  { val: 'font-righteous', label: 'Righteous', preview: 'Abc', previewClass: 'font-righteous' },
  { val: 'font-dancing', label: 'Dancing Script', preview: 'Abc', previewClass: 'font-dancing' },
]

export function ButtonFontSection({
  buttonShape, setButtonShape,
  buttonStyle, setButtonStyle,
  themeStyle, setThemeStyle,
  themeLock, setThemeLock,
  buttonHoverEffect, setButtonHoverEffect,
  fontFamily, setFontFamily,
  glassBlur, setGlassBlur,
  glassOpacity, setGlassOpacity,
}: ButtonFontSectionProps) {
  return (
    <>
      <div className="space-y-6 pt-6 border-t border-white/[0.1]">
        <fieldset className="space-y-3">
          <legend className="text-zinc-200 font-semibold text-sm">Button Shapes</legend>
          <SelectableGrid
            ariaLabel="Button Shapes"
            items={shapeItems}
            value={buttonShape}
            onChange={setButtonShape}
            columns={4}
            name="button_shape"
          />
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-zinc-200 font-semibold text-sm">Button Styles</legend>
          <SelectableGrid
            ariaLabel="Button Styles"
            items={styleItems}
            value={buttonStyle}
            onChange={setButtonStyle}
            columns={4}
            name="button_style"
          />
        </fieldset>

        <div className="space-y-3 pt-4 border-t border-white/[0.1]">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="glass_theme_switch" className="text-zinc-200 font-semibold text-sm cursor-pointer">
              Frosted Container Theme
            </Label>
            <Switch
              id="glass_theme_switch"
              checked={themeStyle === 'glass'}
              onCheckedChange={(checked) => setThemeStyle(checked ? 'glass' : 'solid')}
              className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
            />
          </div>
          <p className="text-xs sm:text-sm text-zinc-300">
            Enable a translucent frosted container behind profile links. Works best over custom background images.
          </p>
          <input type="hidden" name="theme_style" value={themeStyle} />

          {themeStyle === 'glass' && (
            <div className="space-y-5 p-4 bg-zinc-900 rounded-xl border border-zinc-600">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-zinc-200 text-xs font-semibold">Container Blur Effect</Label>
                  <span className="text-xs font-mono text-white tabular-nums">{glassBlur[0]}px</span>
                </div>
                <Slider
                  aria-label="Container Blur Effect"
                  value={glassBlur}
                  onValueChange={(val) => setGlassBlur(Array.isArray(val) ? val : [val])}
                  max={50}
                  step={1}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-zinc-200 text-xs font-semibold">Container Background Opacity</Label>
                  <span className="text-xs font-mono text-white tabular-nums">{glassOpacity[0]}%</span>
                </div>
                <Slider
                  aria-label="Container Background Opacity"
                  value={glassOpacity}
                  onValueChange={(val) => setGlassOpacity(Array.isArray(val) ? val : [val])}
                  max={100}
                  step={1}
                  className="w-full [&_[role=slider]]:bg-white"
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2 pt-4 border-t border-white/[0.1]">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="theme_lock_switch" className="text-zinc-200 font-semibold text-sm cursor-pointer">
              Force Lock Theme
            </Label>
            <Switch
              id="theme_lock_switch"
              checked={themeLock}
              onCheckedChange={(checked) => setThemeLock(checked)}
              className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
            />
          </div>
          <p className="text-xs sm:text-sm text-zinc-300">
            Keep your exact custom styling fixed so visitors cannot toggle dark or light mode on your public profile.
          </p>
          <input type="hidden" name="theme_lock" value={themeLock ? 'true' : 'false'} />
        </div>

        <fieldset className="space-y-3 pt-4 border-t border-white/[0.1]">
          <legend className="text-zinc-200 font-semibold text-sm">Button Hover Animation</legend>
          <SelectableGrid
            ariaLabel="Button Hover Animation"
            items={hoverItems}
            value={buttonHoverEffect}
            onChange={setButtonHoverEffect}
            columns={4}
          />
        </fieldset>
      </div>

      <fieldset className="space-y-3 pt-4 border-t border-white/[0.1]">
        <legend className="text-zinc-200 font-semibold text-sm">Font Styles</legend>
        <SelectableGrid
          ariaLabel="Font Styles"
          items={fontItems}
          value={fontFamily}
          onChange={setFontFamily}
          columns={4}
          itemHeight="lg"
          name="font_family"
        />
      </fieldset>
    </>
  )
}
