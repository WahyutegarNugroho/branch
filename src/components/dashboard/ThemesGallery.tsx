'use client'

import { Palette, Loader2, RefreshCcw, Check } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Theme } from '@/types'

interface ThemesGalleryProps {
  themes: Theme[]
  themesLoading?: boolean
  themesError?: string | null
  onRetryThemes?: () => void
  bgType: string
  bgColor: string
  buttonShape: string
  buttonStyle: string
  fontFamily: string
  activePreviewTheme?: string | null
  appLoading?: boolean
  handleSelectTheme: (theme: Theme) => void
  onSaveThemeDirectly?: (theme: Theme) => void
}

export function ThemesGallery({
  themes,
  themesLoading = false,
  themesError = null,
  onRetryThemes,
  bgType,
  bgColor,
  buttonShape,
  buttonStyle,
  fontFamily,
  activePreviewTheme = null,
  appLoading = false,
  handleSelectTheme,
  onSaveThemeDirectly,
}: ThemesGalleryProps) {
  return (
    <Card className="rounded-xl border-zinc-700 bg-zinc-950 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-heading text-white font-bold flex items-center gap-2">
          <Palette className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          <span>Preset Themes Gallery</span>
        </CardTitle>
        <CardDescription className="text-zinc-300 text-sm">
          Choose a preset theme to preview and apply to your profile.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {activePreviewTheme && onSaveThemeDirectly && (
          <div className="mb-4 p-3.5 rounded-xl bg-zinc-900 border border-emerald-400/50 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-zinc-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                Theme preview active: <strong className="text-white font-bold">{activePreviewTheme}</strong>
              </span>
            </div>
            <Button
              type="button"
              disabled={appLoading}
              onClick={() => {
                const selected = themes.find(t => t.name === activePreviewTheme)
                if (selected) onSaveThemeDirectly(selected)
              }}
              className="w-full sm:w-auto rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-semibold text-sm h-11 px-4 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {appLoading && <Loader2 className="w-4 h-4 animate-spin mr-1.5" aria-hidden="true" />}
              <span>Apply & Save to Profile</span>
            </Button>
          </div>
        )}

        {themesLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" aria-busy="true" aria-label="Loading themes gallery">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="h-36 rounded-xl bg-zinc-900 border border-zinc-700 p-3 flex flex-col gap-2 motion-safe:animate-pulse">
                <div className="flex-1 rounded-lg bg-zinc-800" />
                <div className="h-3.5 w-20 rounded bg-zinc-800" />
              </div>
            ))}
          </div>
        ) : themesError ? (
          <div role="alert" className="rounded-xl bg-zinc-900 border border-red-500/50 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-red-200">{themesError}</p>
            {onRetryThemes && (
              <Button
                type="button"
                variant="outline"
                onClick={onRetryThemes}
                className="h-11 px-4 rounded-xl border-zinc-500 bg-zinc-950 text-white hover:bg-zinc-800 text-sm font-semibold cursor-pointer"
              >
                <RefreshCcw className="w-4 h-4 mr-1.5" aria-hidden="true" />
                <span>Retry</span>
              </Button>
            )}
          </div>
        ) : themes.length === 0 ? (
          <div className="py-6 text-center text-sm text-zinc-300">
            No preset themes available right now.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {themes.map((theme) => {
              const isActive =
                bgType === theme.bg_type &&
                bgColor === theme.bg_color &&
                buttonShape === theme.button_shape &&
                buttonStyle === theme.button_style &&
                fontFamily === theme.font_family

              const btnRadius =
                theme.button_shape === 'rounded-full' ? 'rounded-full' :
                theme.button_shape === 'rounded-xl' ? 'rounded-md' :
                theme.button_shape === 'rounded-3xl' ? 'rounded-[10px]' : 'rounded-none'

              const btnStyle =
                theme.button_style === 'fill' ? 'bg-white/25' :
                theme.button_style === 'soft' ? 'bg-white/15' :
                theme.button_style === 'outline' ? 'bg-transparent border-white/40' : 'bg-white/25'

              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectTheme(theme)}
                  className={cn(
                    'group relative flex flex-col items-center p-2.5 rounded-xl border-2 transition-colors text-left overflow-hidden h-36 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
                    isActive
                      ? 'border-emerald-400 bg-zinc-900'
                      : 'border-zinc-600 bg-zinc-900/70 hover:border-zinc-300',
                  )}
                >
                  <div
                    className="w-full flex-1 rounded-lg relative overflow-hidden flex flex-col items-center justify-center p-2 gap-1.5 border border-white/10"
                    style={{
                      background: theme.bg_type === 'image' ? undefined : theme.bg_color,
                      backgroundImage: theme.bg_type === 'image' ? `url(${theme.bg_image_url})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                    aria-hidden="true"
                  >
                    <div className="w-5 h-5 rounded-full bg-white/30 border border-white/25" />
                    <div className={cn('w-14 h-2.5 border border-white/20', btnRadius, btnStyle)} />
                    <div className={cn('w-10 h-2.5 border border-white/20', btnRadius, btnStyle)} />
                  </div>
                  <div className="w-full mt-2 flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-white truncate">
                      {theme.name}
                    </span>
                    {isActive && (
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
