'use client'

import React, { useState } from 'react'
import { Check, Search } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { PLATFORMS, Platform } from '@/utils/platforms'

interface PlatformPickerDialogProps {
  isOpen: boolean
  onClose: () => void
  onSelectPlatform: (platform: Platform) => void
  selectedIds?: string[]
  title?: string
  emptyHint?: string
}

const DARK_ICON_HEXES = new Set(['#000000', '#181717', '#555555'])

export function getDisplayPlatformColor(color: string): string {
  return DARK_ICON_HEXES.has(color.toUpperCase()) || DARK_ICON_HEXES.has(color.toLowerCase())
    ? '#e4e4e7'
    : color
}

export function PlatformPickerDialog({
  isOpen,
  onClose,
  onSelectPlatform,
  selectedIds,
  title = 'Select Platform',
  emptyHint = 'You can still type the link title manually in the field.',
}: PlatformPickerDialogProps) {
  const [search, setSearch] = useState('')

  const filteredPlatforms = PLATFORMS.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase())
  )

  const handleSelect = (platform: Platform) => {
    onSelectPlatform(platform)
    setSearch('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[500px] max-h-[85vh] bg-zinc-950 border border-zinc-600 text-white rounded-2xl shadow-2xl p-6 font-sans flex flex-col">
        <DialogHeader className="mb-4 shrink-0">
          <DialogTitle className="text-xl font-heading font-bold text-center text-white mb-2">
            {title}
          </DialogTitle>
          <div className="relative mt-2">
            <label htmlFor="platform-search-input" className="sr-only">
              Search platforms
            </label>
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              id="platform-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search platforms..."
              className="w-full pl-10 pr-4 h-11 rounded-xl bg-zinc-900 border-zinc-500 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 text-sm"
            />
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
          {filteredPlatforms.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredPlatforms.map((platform) => {
                const Icon = platform.icon
                const isAdded = selectedIds?.includes(platform.id) ?? false
                const iconColor = getDisplayPlatformColor(platform.color)

                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => handleSelect(platform)}
                    aria-pressed={selectedIds ? isAdded : undefined}
                    className={`relative flex flex-col items-center justify-center min-h-[96px] p-4 gap-2.5 rounded-xl border transition-colors group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      isAdded
                        ? 'bg-zinc-800/90 border-emerald-500/70 hover:border-emerald-400'
                        : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-600 hover:border-zinc-400'
                    }`}
                  >
                    {isAdded && (
                      <span
                        className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center"
                        aria-label="Added"
                      >
                        <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center bg-zinc-950 border border-zinc-700 group-hover:scale-105 transition-transform"
                      style={{ color: iconColor }}
                      aria-hidden="true"
                    >
                      <Icon size={22} />
                    </div>
                    <span className="text-sm font-medium text-zinc-200 group-hover:text-white text-center">
                      {platform.name}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-zinc-300 text-center">
              <p className="text-sm font-semibold">Platform not found.</p>
              <p className="text-sm text-zinc-400 mt-1">{emptyHint}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
