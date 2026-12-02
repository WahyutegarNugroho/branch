'use client'

import { Sliders } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { SelectableGrid } from '@/components/shared/SelectableGrid'

const avatarShapeItems = [
  { val: 'circle', label: 'Circle' },
  { val: 'rounded', label: 'Square' },
  { val: 'hexagon', label: 'Hexagon' },
]

const avatarFrameItems = [
  { val: 'none', label: 'None' },
  { val: 'gradient-ring', label: 'Gradient' },
  { val: 'neon-glow', label: 'Neon' },
]

const avatarSizeItems = [
  { val: 'small', label: 'Small' },
  { val: 'medium', label: 'Medium' },
  { val: 'large', label: 'Large' },
]

const spacingItems = [
  { val: 'compact', label: 'Compact' },
  { val: 'normal', label: 'Normal' },
  { val: 'relaxed', label: 'Relaxed' },
]

export function AvatarCustomizationFields({
  avatarShape,
  setAvatarShape,
  avatarFrame,
  setAvatarFrame,
  avatarFrameConfig,
  setAvatarFrameConfig,
  avatarSize,
  setAvatarSize,
  linkSpacing,
  setLinkSpacing,
}: {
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
}) {
  return (
    <div className="space-y-4 pt-6 border-t border-white/[0.1]">
      <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
        <Sliders className="w-4 h-4 text-emerald-400" aria-hidden="true" />
        <span>Spacing & Avatar</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <fieldset className="space-y-2">
          <legend className="text-zinc-200 text-xs font-semibold">Avatar Shape</legend>
          <SelectableGrid
            ariaLabel="Avatar Shape"
            items={avatarShapeItems}
            value={avatarShape}
            onChange={setAvatarShape}
            columns={3}
            itemHeight="sm"
          />
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-zinc-200 text-xs font-semibold">Avatar Size</legend>
          <SelectableGrid
            ariaLabel="Avatar Size"
            items={avatarSizeItems}
            value={avatarSize}
            onChange={setAvatarSize}
            columns={3}
            itemHeight="sm"
          />
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-zinc-200 text-xs font-semibold">Avatar Frame</legend>
          <SelectableGrid
            ariaLabel="Avatar Frame"
            items={avatarFrameItems}
            value={avatarFrame}
            onChange={setAvatarFrame}
            columns={3}
            itemHeight="sm"
          />

          {avatarFrame !== 'none' && (
            <div className="mt-3 space-y-2">
              <span className="text-zinc-200 text-xs font-semibold uppercase tracking-wider block">
                Frame Colors
              </span>
              <div className="flex items-center gap-3">
                <div className="flex-1 flex flex-col gap-1">
                  <Label htmlFor="avatar-frame-color-1" className="text-zinc-300 text-xs">
                    Color 1
                  </Label>
                  <input
                    id="avatar-frame-color-1"
                    type="color"
                    value={avatarFrameConfig?.color1 || (avatarFrame === 'gradient-ring' ? '#ffffff' : '#e4e4e7')}
                    onChange={(e) => setAvatarFrameConfig({ ...avatarFrameConfig, color1: e.target.value })}
                    className="w-full h-11 rounded-xl cursor-pointer bg-zinc-900 border border-zinc-500 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  />
                </div>
                {avatarFrame === 'gradient-ring' && (
                  <div className="flex-1 flex flex-col gap-1">
                    <Label htmlFor="avatar-frame-color-2" className="text-zinc-300 text-xs">
                      Color 2
                    </Label>
                    <input
                      id="avatar-frame-color-2"
                      type="color"
                      value={avatarFrameConfig?.color2 || '#71717a'}
                      onChange={(e) => setAvatarFrameConfig({ ...avatarFrameConfig, color2: e.target.value })}
                      className="w-full h-11 rounded-xl cursor-pointer bg-zinc-900 border border-zinc-500 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-zinc-200 text-xs font-semibold">Link Spacing</legend>
          <SelectableGrid
            ariaLabel="Link Spacing"
            items={spacingItems}
            value={linkSpacing}
            onChange={setLinkSpacing}
            columns={3}
            itemHeight="sm"
          />
        </fieldset>
      </div>
    </div>
  )
}
