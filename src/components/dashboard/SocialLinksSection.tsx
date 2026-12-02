'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link2, Loader2, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PLATFORMS, type Platform } from '@/utils/platforms'
import { PlatformPickerDialog, getDisplayPlatformColor } from './PlatformPickerDialog'

interface SocialLinksSectionProps {
  socialLinks: Record<string, string>
  handleSocialChange: (key: string, val: string) => void
  socialLoading: boolean
  onSocialSubmit: (e: FormEvent) => Promise<void>
}

const QUICK_PLATFORM_IDS = ['instagram', 'tiktok', 'youtube', 'twitter', 'whatsapp', 'github']
const QUICK_PLATFORMS = PLATFORMS.filter((p) => QUICK_PLATFORM_IDS.includes(p.id))

export function SocialLinksSection({
  socialLinks,
  handleSocialChange,
  socialLoading,
  onSocialSubmit,
}: SocialLinksSectionProps) {
  const [draftIds, setDraftIds] = useState<string[]>([])
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const pendingFocusRef = useRef<string | null>(null)
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  const activePlatforms = PLATFORMS.filter(
    (p) => Boolean(socialLinks[p.id]?.trim()) || draftIds.includes(p.id)
  )
  const activeIds = activePlatforms.map((p) => p.id)

  useEffect(() => {
    const id = pendingFocusRef.current
    if (!id) return
    const target = inputRefs.current[id]
    if (target) {
      target.focus()
      pendingFocusRef.current = null
    }
  }, [draftIds, socialLinks])

  const handleAddPlatform = (platform: Platform) => {
    pendingFocusRef.current = platform.id
    if (!activeIds.includes(platform.id)) {
      setDraftIds((prev) => (prev.includes(platform.id) ? prev : [...prev, platform.id]))
    } else {
      inputRefs.current[platform.id]?.focus()
      pendingFocusRef.current = null
    }
  }

  const handleRemovePlatform = (id: string) => {
    setDraftIds((prev) => prev.filter((item) => item !== id))
    handleSocialChange(id, '')
  }

  return (
    <>
      <Card className="rounded-xl border-zinc-700 bg-zinc-950 shadow-sm">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-lg font-heading text-white font-bold flex items-center gap-2">
              <Link2 className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              <span>Social Icons</span>
              {activePlatforms.length > 0 && (
                <span className="text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 px-2 py-0.5 rounded-md tabular-nums">
                  {activePlatforms.length} active
                </span>
              )}
            </CardTitle>
            <CardDescription className="text-zinc-300 text-sm">
              Display horizontal social shortcuts on your profile. Only added platforms take up space.
            </CardDescription>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setIsPickerOpen(true)}
            className="h-11 px-4 rounded-xl bg-zinc-900 border-zinc-500 text-zinc-100 hover:bg-zinc-800 hover:text-white font-semibold text-sm shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <Plus className="w-4 h-4 mr-1.5" aria-hidden="true" />
            Add platform
          </Button>
        </CardHeader>

        <CardContent>
          <form onSubmit={onSocialSubmit} className="space-y-4">
            {activePlatforms.length === 0 ? (
              <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-700 space-y-3">
                <p className="text-sm text-zinc-300">
                  No social icons added yet. Start with a popular platform or browse all {PLATFORMS.length}:
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PLATFORMS.map((platform) => {
                    const Icon = platform.icon
                    return (
                      <button
                        key={platform.id}
                        type="button"
                        onClick={() => handleAddPlatform(platform)}
                        className="min-h-11 px-3.5 rounded-xl border border-zinc-500 bg-zinc-950 hover:bg-zinc-800 text-sm font-medium text-zinc-100 inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      >
                        <Icon
                          size={15}
                          style={{ color: getDisplayPlatformColor(platform.color) }}
                          aria-hidden="true"
                        />
                        <span>{platform.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activePlatforms.map((platform) => {
                  const Icon = platform.icon
                  return (
                    <div
                      key={platform.id}
                      className="p-3 rounded-xl bg-zinc-900/70 border border-zinc-700 space-y-2"
                    >
                      <Label
                        htmlFor={`social_${platform.id}`}
                        className="text-zinc-200 flex items-center gap-2 text-xs font-semibold"
                      >
                        <Icon
                          size={14}
                          style={{ color: getDisplayPlatformColor(platform.color) }}
                          aria-hidden="true"
                        />
                        <span>{platform.name}</span>
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          ref={(el) => {
                            inputRefs.current[platform.id] = el
                          }}
                          id={`social_${platform.id}`}
                          value={socialLinks[platform.id] || ''}
                          onChange={(e) => handleSocialChange(platform.id, e.target.value)}
                          placeholder={platform.urlPrefix || `https://${platform.id}.com/`}
                          className="flex-1 rounded-xl border-zinc-500 bg-zinc-950 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-11 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePlatform(platform.id)}
                          aria-label={`Remove ${platform.name}`}
                          className="w-11 h-11 shrink-0 rounded-xl border border-zinc-600 bg-zinc-950 hover:bg-red-500/15 hover:border-red-500/50 text-zinc-300 hover:text-red-300 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <Button
              type="submit"
              disabled={socialLoading}
              className="rounded-xl bg-white text-zinc-950 hover:bg-zinc-100 border border-white font-bold h-11 px-6 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
            >
              {socialLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                'Save Social Icons'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <PlatformPickerDialog
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelectPlatform={handleAddPlatform}
        selectedIds={activeIds}
        title="Add Social Platform"
        emptyHint="Try another keyword such as Instagram, WhatsApp, or GitHub."
      />
    </>
  )
}
