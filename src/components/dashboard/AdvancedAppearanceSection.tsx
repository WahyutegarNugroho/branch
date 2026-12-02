'use client'

import type { RefObject } from 'react'
import Image from 'next/image'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { SelectableGrid } from '@/components/shared/SelectableGrid'
import { Sparkles, Image as ImageIcon, AlignCenter, AlignLeft, AlignRight, LayoutGrid, Palette } from 'lucide-react'
import { AvatarCustomizationFields } from './AvatarCustomizationFields'

interface AdvancedAppearanceSectionProps {
  bannerUrl: string
  setBannerUrl: (val: string) => void
  bannerInputRef: RefObject<HTMLInputElement | null>
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'bg' | 'banner') => Promise<void>
  setCropType: (val: 'avatar' | 'bg' | 'banner') => void
  profileAlign: string
  setProfileAlign: (val: string) => void
  layoutType: string
  setLayoutType: (val: string) => void
  avatarShape: string
  setAvatarShape: (val: string) => void
  avatarFrame: string
  setAvatarFrame: (val: string) => void
  avatarFrameConfig: Record<string, string | undefined>
  setAvatarFrameConfig: (val: Record<string, string | undefined>) => void
  avatarSize: string
  setAvatarSize: (val: string) => void
  linkSpacing: string
  setLinkSpacing: (val: string) => void
  textColor: string
  setTextColor: (val: string) => void
  setIsTextColorPickerOpen: (val: boolean) => void
  socialStyle: string
  setSocialStyle: (val: string) => void
  socialPlacement: string
  setSocialPlacement: (val: string) => void
}

const alignItems = [
  { val: 'center', label: 'Center', icon: AlignCenter },
  { val: 'left', label: 'Left Align', icon: AlignLeft },
  { val: 'right', label: 'Right Align', icon: AlignRight },
]

const layoutItems = [
  { val: 'list', label: 'List View', icon: AlignCenter },
  { val: 'grid', label: 'Grid 2-Column', icon: LayoutGrid },
]

const socialStyleItems = [
  { val: 'circle', label: 'Circle' },
  { val: 'outline', label: 'Outline' },
  { val: 'square', label: 'Square' },
  { val: 'minimal', label: 'No Border' },
]

const placementItems = [
  { val: 'top', label: 'Top (Under Bio)' },
  { val: 'bottom', label: 'Bottom (Footer)' },
]

export function AdvancedAppearanceSection({
  bannerUrl, setBannerUrl,
  bannerInputRef,
  handleFileChange,
  setCropType,
  profileAlign, setProfileAlign,
  layoutType, setLayoutType,
  avatarShape, setAvatarShape,
  avatarFrame, setAvatarFrame,
  avatarFrameConfig, setAvatarFrameConfig,
  avatarSize, setAvatarSize,
  linkSpacing, setLinkSpacing,
  textColor, setTextColor,
  setIsTextColorPickerOpen,
  socialStyle, setSocialStyle,
  socialPlacement, setSocialPlacement,
}: AdvancedAppearanceSectionProps) {
  return (
    <>
      {/* Layout & Hero Banner */}
      <div className="space-y-4 pt-6 border-t border-white/[0.1]">
        <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>Layout & Hero Banner</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2 sm:col-span-2">
            <span className="text-zinc-200 text-xs font-semibold block">Hero Banner Image (3:1 Ratio)</span>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCropType('banner')
                  bannerInputRef.current?.click()
                }}
                className="bg-zinc-900 border border-zinc-500 hover:bg-zinc-800 text-white rounded-xl text-sm font-semibold h-11 px-4 flex items-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <ImageIcon className="w-4 h-4 text-zinc-300" aria-hidden="true" />
                <span>{bannerUrl ? 'Change Banner' : 'Upload Banner'}</span>
              </Button>
              {bannerUrl && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setBannerUrl('')}
                  className="bg-red-950/50 hover:bg-red-950/80 text-red-200 border border-red-500/60 rounded-xl text-sm font-semibold h-11 px-4 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Delete Banner
                </Button>
              )}
            </div>
            {bannerUrl && (
              <div className="w-full max-w-md aspect-[3/1] rounded-xl overflow-hidden border border-zinc-600 mt-2 relative">
                <Image src={bannerUrl} alt="Banner preview" fill className="object-cover" sizes="(max-width: 768px) 100vw, 400px" />
              </div>
            )}
            <input
              type="file"
              ref={bannerInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e, 'banner')}
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-zinc-200 text-xs font-semibold">Content Alignment</legend>
            <SelectableGrid
              ariaLabel="Content Alignment"
              items={alignItems}
              value={profileAlign}
              onChange={setProfileAlign}
              columns={3}
            />
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-zinc-200 text-xs font-semibold">Link Layout Type</legend>
            <SelectableGrid
              ariaLabel="Link Layout Type"
              items={layoutItems}
              value={layoutType}
              onChange={setLayoutType}
              columns={2}
            />
          </fieldset>
        </div>
      </div>

      {/* Avatar & Spacing Controls */}
      <AvatarCustomizationFields
        avatarShape={avatarShape}
        setAvatarShape={setAvatarShape}
        avatarFrame={avatarFrame}
        setAvatarFrame={setAvatarFrame}
        avatarFrameConfig={avatarFrameConfig}
        setAvatarFrameConfig={setAvatarFrameConfig}
        avatarSize={avatarSize}
        setAvatarSize={setAvatarSize}
        linkSpacing={linkSpacing}
        setLinkSpacing={setLinkSpacing}
      />

      {/* Global Colors & Icon Styles */}
      <div className="space-y-4 pt-6 border-t border-white/[0.1]">
        <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
          <Palette className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>Global Colors & Icon Styles</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="global-text-color-input" className="text-zinc-200 text-xs font-semibold">
              Profile Text Color
            </Label>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Open profile text color picker"
                onClick={() => setIsTextColorPickerOpen(true)}
                className="w-11 h-11 rounded-xl border-2 border-zinc-400 cursor-pointer shrink-0 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                style={{ backgroundColor: textColor }}
              />
              <Input
                id="global-text-color-input"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                placeholder="#ffffff"
                className="rounded-xl border-zinc-500 bg-zinc-900 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-11 text-sm font-mono"
              />
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-zinc-200 text-xs font-semibold">Social Links Placement</legend>
            <SelectableGrid
              ariaLabel="Social Links Placement"
              items={placementItems}
              value={socialPlacement}
              onChange={setSocialPlacement}
              columns={2}
              itemHeight="sm"
            />
          </fieldset>

          <fieldset className="space-y-2 sm:col-span-2">
            <legend className="text-zinc-200 text-xs font-semibold">Social Icon Border Style</legend>
            <SelectableGrid
              ariaLabel="Social Icon Border Style"
              items={socialStyleItems}
              value={socialStyle}
              onChange={setSocialStyle}
              columns={4}
              itemHeight="sm"
            />
          </fieldset>
        </div>
      </div>
    </>
  )
}
