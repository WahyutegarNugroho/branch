'use client'

import { ChevronDown } from 'lucide-react'
import { Input } from '@/components/ui/input'

export function LinkCustomStyleFields({
  linkId,
  linkType,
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
}: {
  linkId: string
  linkType: string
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
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor={`bg_hex_${linkId}`} className="text-xs font-medium text-zinc-300 block">
            Background Color
          </label>
          <div className="flex items-center gap-2">
            <div className="w-11 h-11 rounded-xl border border-zinc-500 overflow-hidden shrink-0 relative">
              <input
                type="color"
                aria-label="Pick background color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="absolute inset-0 w-full h-full p-0 border-0 cursor-pointer bg-transparent scale-150"
              />
            </div>
            <Input
              id={`bg_hex_${linkId}`}
              type="text"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              maxLength={7}
              className="font-mono rounded-xl border-zinc-500 bg-zinc-900 text-white h-11 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400"
            />
            <input type="hidden" name="bg_color" value={bgColor} />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`text_hex_${linkId}`} className="text-xs font-medium text-zinc-300 block">
            Text & Icon Color
          </label>
          <div className="flex items-center gap-2">
            <div className="w-11 h-11 rounded-xl border border-zinc-500 overflow-hidden shrink-0 relative">
              <input
                type="color"
                aria-label="Pick text and icon color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="absolute inset-0 w-full h-full p-0 border-0 cursor-pointer bg-transparent scale-150"
              />
            </div>
            <Input
              id={`text_hex_${linkId}`}
              type="text"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              maxLength={7}
              className="font-mono rounded-xl border-zinc-500 bg-zinc-900 text-white h-11 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400"
            />
            <input type="hidden" name="text_color" value={textColor} />
          </div>
        </div>

        <div className="sm:col-span-2 space-y-2">
          <div className="flex justify-between items-center">
            <label htmlFor={`bg_opacity_${linkId}`} className="text-xs font-medium text-zinc-300">
              Button Opacity
            </label>
            <span className="text-xs font-bold text-white font-mono tabular-nums">{bgOpacity}%</span>
          </div>
          <input
            id={`bg_opacity_${linkId}`}
            type="range"
            min="0"
            max="100"
            value={bgOpacity}
            onChange={(e) => setBgOpacity(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-400 h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          />
          <input type="hidden" name="bg_opacity" value={bgOpacity} />
        </div>

        {linkType === 'link' && (
          <fieldset className="sm:col-span-2 space-y-2 pt-3 border-t border-white/[0.08]">
            <legend className="text-xs font-medium text-zinc-300">Logo Color Mode</legend>
            <div className="flex flex-wrap bg-zinc-900 p-1 rounded-xl border border-zinc-600 w-fit gap-1">
              {[
                { id: 'original', label: 'Original' },
                { id: 'text', label: 'Same as Text' },
                { id: 'custom', label: 'Custom Color' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={iconColorMode === mode.id}
                  onClick={() => setIconColorMode(mode.id as 'original' | 'text' | 'custom')}
                  className={`min-h-11 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    iconColorMode === mode.id
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
            <input
              type="hidden"
              name="icon_color"
              value={iconColorMode === 'original' ? '' : iconColorMode === 'text' ? 'text' : iconColor}
            />
          </fieldset>
        )}

        {linkType === 'link' && iconColorMode === 'custom' && (
          <div className="space-y-1.5">
            <label htmlFor={`icon_hex_${linkId}`} className="text-xs font-medium text-zinc-300 block">
              Custom Logo Color
            </label>
            <div className="flex items-center gap-2">
              <div className="w-11 h-11 rounded-xl border border-zinc-500 overflow-hidden shrink-0 relative">
                <input
                  type="color"
                  aria-label="Pick custom logo color"
                  value={iconColor}
                  onChange={(e) => setIconColor(e.target.value)}
                  className="absolute inset-0 w-full h-full p-0 border-0 cursor-pointer bg-transparent scale-150"
                />
              </div>
              <Input
                id={`icon_hex_${linkId}`}
                type="text"
                value={iconColor}
                onChange={(e) => setIconColor(e.target.value)}
                maxLength={7}
                className="font-mono rounded-xl border-zinc-500 bg-zinc-900 text-white h-11 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 w-36"
              />
            </div>
          </div>
        )}
      </div>

      {linkType === 'link' && (
        <div className="pt-4 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor={`thumbnail_url_${linkId}`} className="text-xs font-semibold text-white block">
              Custom Thumbnail URL
            </label>
            <Input
              id={`thumbnail_url_${linkId}`}
              type="url"
              name="thumbnail_url"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://example.com/icon.png"
              className="rounded-xl border-zinc-500 bg-zinc-900 text-white placeholder:text-zinc-400 h-11 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400"
            />
            <p className="text-xs text-zinc-300">Overrides the default platform logo if provided.</p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`icon_position_select_${linkId}`} className="text-xs font-semibold text-white block">
              Icon Position
            </label>
            <div className="relative">
              <select
                id={`icon_position_select_${linkId}`}
                name="icon_position"
                value={iconPosition}
                onChange={(e) => setIconPosition(e.target.value)}
                className="w-full appearance-none [color-scheme:dark] rounded-xl border border-zinc-500 bg-zinc-900 text-white h-11 pl-3 pr-10 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              >
                <option value="left_far">Far Left</option>
                <option value="left_near">Near Left (Next to Text)</option>
                <option value="right_far">Far Right</option>
                <option value="right_near">Near Right (Next to Text)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-zinc-300 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
