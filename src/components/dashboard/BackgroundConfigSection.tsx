'use client'

import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { Video, Image as ImageIcon } from 'lucide-react'

export function BackgroundConfigSection({
  bgType,
  setBgType,
  bgColor,
  setBgColor,
  bgImageUrl,
  bgVideoUrl,
  setBgVideoUrl,
  opacity,
  setOpacity,
  fileInputRef,
  handleFileChange,
  setIsColorPickerOpen,
  setIsGradientPickerOpen,
}: {
  bgType: string
  setBgType: (val: 'solid' | 'gradient' | 'image' | 'video') => void
  bgColor: string
  setBgColor: (val: string) => void
  bgImageUrl: string
  bgVideoUrl: string
  setBgVideoUrl: (val: string) => void
  opacity: number[]
  setOpacity: (val: number[]) => void
  fileInputRef: React.RefObject<HTMLInputElement | null>
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, type?: 'avatar' | 'bg' | 'banner') => void
  setIsColorPickerOpen: (val: boolean) => void
  setIsGradientPickerOpen: (val: boolean) => void
}) {
  return (
    <>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-zinc-200 mb-2">Background Type</legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            aria-pressed={bgType === 'solid'}
            onClick={() => { setBgType('solid'); setIsColorPickerOpen(true) }}
            className={`h-24 rounded-xl border-2 flex flex-col items-center justify-center bg-zinc-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              bgType === 'solid' ? 'border-white' : 'border-zinc-500 hover:border-zinc-300'
            }`}
          >
            <span className="text-sm font-semibold text-white">Solid</span>
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full border border-zinc-400 mt-2"
              style={{ backgroundColor: bgType === 'solid' ? bgColor : '#09090b' }}
            />
          </button>

          <button
            type="button"
            aria-pressed={bgType === 'gradient'}
            onClick={() => { setBgType('gradient'); setIsGradientPickerOpen(true) }}
            className={`h-24 rounded-xl border-2 flex flex-col items-center justify-center transition-colors relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              bgType === 'gradient' ? 'border-white' : 'border-zinc-500 hover:border-zinc-300'
            }`}
            style={{ background: bgColor.includes('gradient') ? bgColor : 'linear-gradient(135deg, #18181b, #065f46)' }}
          >
            <span className="absolute inset-0 bg-black/35 pointer-events-none" aria-hidden="true" />
            <span className="text-sm font-semibold text-white relative z-10">Gradient</span>
          </button>

          <button
            type="button"
            aria-pressed={bgType === 'image'}
            onClick={() => { setBgType('image'); fileInputRef.current?.click() }}
            className={`h-24 rounded-xl border-2 flex flex-col items-center justify-center bg-cover bg-center transition-colors relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              bgType === 'image' ? 'border-white' : 'border-zinc-500 hover:border-zinc-300'
            }`}
            style={{
              background: bgImageUrl ? undefined : 'linear-gradient(135deg, #09090b, #27272a)',
              backgroundImage: bgImageUrl ? `url(${bgImageUrl})` : undefined,
            }}
          >
            <span className="absolute inset-0 bg-black/50 pointer-events-none" aria-hidden="true" />
            <ImageIcon className="w-4 h-4 text-zinc-200 mb-1 relative z-10" aria-hidden="true" />
            <span className="text-sm font-semibold text-white relative z-10">Image</span>
          </button>

          <button
            type="button"
            aria-pressed={bgType === 'video'}
            onClick={() => setBgType('video')}
            className={`h-24 rounded-xl border-2 flex flex-col items-center justify-center bg-zinc-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              bgType === 'video' ? 'border-white' : 'border-zinc-500 hover:border-zinc-300'
            }`}
          >
            <Video className="w-5 h-5 text-zinc-300 mb-1" aria-hidden="true" />
            <span className="text-sm font-semibold text-white">Video</span>
          </button>
        </div>
        <input type="hidden" name="bg_type" value={bgType} />
      </fieldset>

      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="space-y-2">
        <Label htmlFor="bg_color" className="text-zinc-200 text-sm font-semibold">Color Code (Solid/Gradient)</Label>
        <Input
          id="bg_color"
          name="bg_color"
          value={bgColor}
          onChange={(e) => setBgColor(e.target.value)}
          placeholder="#09090b"
          className="rounded-xl border-zinc-500 bg-zinc-900 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-11 text-sm font-mono"
        />
      </div>

      {bgType === 'video' && (
        <div className="space-y-2">
          <Label htmlFor="bg_video_url" className="text-zinc-200 text-sm font-semibold flex items-center gap-2">
            <Video className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>Background Video URL (MP4 or embed URL)</span>
          </Label>
          <Input
            id="bg_video_url"
            name="bg_video_url"
            value={bgVideoUrl}
            onChange={(e) => setBgVideoUrl(e.target.value)}
            placeholder="https://example.com/background.mp4"
            className="rounded-xl border-zinc-500 bg-zinc-900 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-11 text-sm"
          />
          <p className="text-xs text-zinc-300">Enter a direct .mp4 URL for your looping background video.</p>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-zinc-200 text-sm font-semibold">Dark Overlay Opacity</Label>
          <span className="text-xs font-mono font-semibold text-white tabular-nums">{opacity?.[0] ?? 0}%</span>
        </div>
        <Slider
          aria-label="Dark Overlay Opacity"
          value={opacity}
          onValueChange={(val) => setOpacity(Array.isArray(val) ? val : [val])}
          max={100}
          step={1}
          className="w-full [&_[role=slider]]:bg-white"
        />
        <p className="text-xs text-zinc-300">Improves text contrast over bright custom images or videos.</p>
      </div>
    </>
  )
}
