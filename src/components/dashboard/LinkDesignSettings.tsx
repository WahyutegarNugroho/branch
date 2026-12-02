'use client'

import { Star, Sparkles, Pin, Palette, ChevronDown } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { LinkCustomStyleFields } from './LinkCustomStyleFields'

export function LinkDesignSettings({
  linkId,
  linkType,
  isSpotlight,
  setIsSpotlight,
  spotlightColor,
  setSpotlightColor,
  animation,
  setAnimation,
  customStyleEnabled,
  setCustomStyleEnabled,
  bgColor,
  setBgColor,
  textColor,
  setTextColor,
  bgOpacity,
  setBgOpacity,
  iconColorMode,
  setIconColorMode,
  iconColor,
  setIconColor,
  thumbnailUrl,
  setThumbnailUrl,
  iconPosition,
  setIconPosition,
  loading,
  onRequestApplyToAll,
  isStickyCta,
  setIsStickyCta
}: {
  linkId: string
  linkType: string
  isSpotlight: boolean
  setIsSpotlight: (val: boolean) => void
  spotlightColor: string
  setSpotlightColor: (val: string) => void
  animation: string
  setAnimation: (val: string) => void
  customStyleEnabled: boolean
  setCustomStyleEnabled: (val: boolean) => void
  bgColor: string
  setBgColor: (val: string) => void
  textColor: string
  setTextColor: (val: string) => void
  bgOpacity: number
  setBgOpacity: (val: number) => void
  iconColorMode: 'original' | 'text' | 'custom'
  setIconColorMode: (val: 'original' | 'text' | 'custom') => void
  iconColor: string
  setIconColor: (val: string) => void
  thumbnailUrl: string
  setThumbnailUrl: (val: string) => void
  iconPosition: string
  setIconPosition: (val: string) => void
  isStickyCta?: boolean
  setIsStickyCta?: (val: boolean) => void
  loading: boolean
  onRequestApplyToAll: () => void
}) {
  const spotlightId = `spotlight_${linkId}`
  const spotlightHexId = `spotlight_hex_${linkId}`
  const animationId = `animation_${linkId}`
  const stickyId = `sticky_cta_${linkId}`
  const customStyleId = `custom_style_${linkId}`

  return (
    <>
      <input type="hidden" name="is_spotlight" value={isSpotlight ? 'on' : 'off'} />
      <input type="hidden" name="spotlight_color" value={spotlightColor} />

      {linkType === 'link' && (
        <div className="p-4 bg-zinc-950 border border-white/[0.1] rounded-xl space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <label htmlFor={spotlightId} className="text-sm font-semibold text-white flex items-center gap-2 cursor-pointer">
                <Star className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Priority / Spotlight Link</span>
              </label>
              <p className="text-xs text-zinc-300 max-w-[320px]">
                Highlight this link with an outer border accent.
              </p>
            </div>
            <Switch
              id={spotlightId}
              checked={isSpotlight}
              onCheckedChange={setIsSpotlight}
              className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
            />
          </div>

          {isSpotlight && (
            <div className="space-y-2 pt-3 border-t border-white/[0.08]">
              <label htmlFor={spotlightHexId} className="text-xs font-medium text-zinc-300 block">
                Spotlight Color
              </label>
              <div className="flex items-center gap-2">
                <div className="w-11 h-11 rounded-xl border border-zinc-500 overflow-hidden shrink-0 relative">
                  <input
                    type="color"
                    aria-label="Pick spotlight color"
                    value={spotlightColor}
                    onChange={(e) => setSpotlightColor(e.target.value)}
                    className="absolute inset-0 w-full h-full p-0 border-0 cursor-pointer bg-transparent scale-150"
                  />
                </div>
                <Input
                  id={spotlightHexId}
                  type="text"
                  value={spotlightColor}
                  onChange={(e) => setSpotlightColor(e.target.value)}
                  maxLength={7}
                  className="font-mono rounded-xl border-zinc-500 bg-zinc-900 text-white h-11 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 w-36"
                />
              </div>
            </div>
          )}

          <div className="space-y-2 pt-3 border-t border-white/[0.08]">
            <label htmlFor={animationId} className="text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Animation Effect</span>
            </label>
            <p className="text-xs text-zinc-300">
              Choose a movement effect to subtly draw visitors&apos; attention.
            </p>
            <div className="relative">
              <select
                id={animationId}
                name="animation"
                value={animation}
                onChange={(e) => setAnimation(e.target.value)}
                className="w-full appearance-none [color-scheme:dark] rounded-xl border border-zinc-500 bg-zinc-900 text-white h-11 pl-3 pr-10 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              >
                <option value="none">No Animation</option>
                <option value="pulse">Pulse (Slow Pulse)</option>
                <option value="bounce">Bounce</option>
                <option value="shake">Shake</option>
                <option value="wobble">Wobble</option>
                <option value="glow">Glow</option>
              </select>
              <ChevronDown className="w-4 h-4 text-zinc-300 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>
          </div>

          {setIsStickyCta && (
            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <label htmlFor={stickyId} className="text-sm font-semibold text-white flex items-center gap-2 cursor-pointer">
                  <Pin className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Sticky Footer CTA</span>
                </label>
                <p className="text-xs text-zinc-300 max-w-[320px]">
                  Pin this link to the bottom of the screen while visitors scroll.
                </p>
              </div>
              <Switch
                id={stickyId}
                checked={isStickyCta}
                onCheckedChange={setIsStickyCta}
                className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
              />
              <input type="hidden" name="is_sticky_cta" value={isStickyCta ? 'on' : 'off'} />
            </div>
          )}
        </div>
      )}

      {/* Custom Theme Section */}
      <div className="bg-zinc-950 border border-white/[0.1] p-4 rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Switch
              id={customStyleId}
              checked={customStyleEnabled}
              onCheckedChange={setCustomStyleEnabled}
              className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
            />
            <label htmlFor={customStyleId} className="text-sm font-semibold text-white cursor-pointer flex items-center gap-2">
              <Palette className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Custom Button Style</span>
            </label>
          </div>

          {customStyleEnabled && (
            <Button
              type="button"
              variant="outline"
              onClick={onRequestApplyToAll}
              disabled={loading}
              className="text-xs text-white hover:bg-zinc-800 rounded-xl font-semibold px-3 min-h-11 border-zinc-500 bg-zinc-900 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
            >
              Apply to All
            </Button>
          )}
        </div>

        {customStyleEnabled && (
          <LinkCustomStyleFields
            linkId={linkId}
            linkType={linkType}
            bgColor={bgColor}
            setBgColor={setBgColor}
            textColor={textColor}
            setTextColor={setTextColor}
            bgOpacity={bgOpacity}
            setBgOpacity={setBgOpacity}
            iconColorMode={iconColorMode}
            setIconColorMode={setIconColorMode}
            iconColor={iconColor}
            setIconColor={setIconColor}
            thumbnailUrl={thumbnailUrl}
            setThumbnailUrl={setThumbnailUrl}
            iconPosition={iconPosition}
            setIconPosition={setIconPosition}
          />
        )}
      </div>
    </>
  )
}
