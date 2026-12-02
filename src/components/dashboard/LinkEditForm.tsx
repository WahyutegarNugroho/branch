'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { updateLink, applyStylesToAllLinks, getLinkImages } from '@/app/actions/link-actions'
import { getPlatformByName, type Platform } from '@/utils/platforms'
import { usePreviewStore } from '@/lib/preview-store'
import type { Link, LinkImage } from '@/types'
import { PlatformPickerDialog } from './PlatformPickerDialog'
import { LinkCarouselManager } from './LinkCarouselManager'
import { LinkBasicInputs } from './LinkBasicInputs'
import { LinkDesignSettings } from './LinkDesignSettings'
import { LinkScheduleSettings } from './LinkScheduleSettings'

const formatDateTimeLocal = (isoString?: string | null) => {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (isNaN(d.getTime())) return ''
  const offset = d.getTimezoneOffset()
  const localTime = new Date(d.getTime() - offset * 60 * 1000)
  return localTime.toISOString().slice(0, 16)
}

export function LinkEditForm({
  link,
  onCancel,
  onSaved,
}: {
  link: Link
  onCancel: () => void
  onSaved: () => void
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState(link.title || '')
  const [url, setUrl] = useState(link.url || '')
  const [iconPosition, setIconPosition] = useState<string>(link.icon_position || 'left_far')
  const [isPlatformPickerOpen, setIsPlatformPickerOpen] = useState(false)
  const [applyAllConfirmOpen, setApplyAllConfirmOpen] = useState(false)
  const [customStyleEnabled, setCustomStyleEnabled] = useState(
    !!link.bg_color || !!link.text_color || link.bg_opacity !== null
  )
  const [bgColor, setBgColor] = useState(link.bg_color || '#ffffff')
  const [textColor, setTextColor] = useState(link.text_color || '#000000')
  const [bgOpacity, setBgOpacity] = useState<number>(link.bg_opacity ?? 100)
  const [isActive, setIsActive] = useState(link.is_active)
  const [showIcon, setShowIcon] = useState(link.show_icon !== false)
  const [iconColorMode, setIconColorMode] = useState<'original' | 'text' | 'custom'>(
    !link.icon_color ? 'original' : link.icon_color === 'text' ? 'text' : 'custom'
  )
  const [iconColor, setIconColor] = useState(
    link.icon_color && link.icon_color !== 'text' ? link.icon_color : '#ffffff'
  )
  const [scheduleEnabled, setScheduleEnabled] = useState(!!link.valid_from || !!link.valid_until)
  const [validFrom, setValidFrom] = useState(link.valid_from ? formatDateTimeLocal(link.valid_from) : '')
  const [validUntil, setValidUntil] = useState(link.valid_until ? formatDateTimeLocal(link.valid_until) : '')
  const [isEmbed, setIsEmbed] = useState(!!link.is_embed)
  const linkType = link.link_type || 'link'
  const [thumbnailUrl, setThumbnailUrl] = useState(link.thumbnail_url || '')
  const [isSpotlight, setIsSpotlight] = useState(!!link.is_spotlight)
  const [spotlightColor, setSpotlightColor] = useState(link.spotlight_color || '#ec4899')
  const [animation, setAnimation] = useState(link.animation || 'none')
  const [isStickyCta, setIsStickyCta] = useState(!!link.is_sticky_cta)
  const [carouselImages, setCarouselImages] = useState<LinkImage[]>(link.link_images || [])

  const getCarouselImages = useCallback(async () => {
    return await getLinkImages(link.id)
  }, [link.id])

  useEffect(() => {
    usePreviewStore.getState().updateLink(link.id, {
      title,
      url: linkType === 'header' ? '' : url,
      icon_position: iconPosition,
      bg_color: customStyleEnabled ? bgColor : null,
      text_color: customStyleEnabled ? textColor : null,
      bg_opacity: customStyleEnabled ? bgOpacity : null,
      is_active: isActive,
      show_icon: showIcon,
      icon_color: customStyleEnabled
        ? iconColorMode === 'original'
          ? null
          : iconColorMode === 'text'
          ? 'text'
          : iconColor
        : null,
      valid_from: scheduleEnabled && validFrom ? new Date(validFrom).toISOString() : null,
      valid_until: scheduleEnabled && validUntil ? new Date(validUntil).toISOString() : null,
      is_embed: isEmbed,
      link_type: linkType,
      thumbnail_url: linkType === 'header' ? null : thumbnailUrl,
      is_spotlight: isSpotlight,
      spotlight_color: spotlightColor,
      animation: animation === 'none' ? null : animation,
      is_sticky_cta: isStickyCta,
    } as Partial<Link>)
  }, [title, url, iconPosition, customStyleEnabled, bgColor, textColor, bgOpacity, isActive, showIcon, iconColorMode, iconColor, scheduleEnabled, validFrom, validUntil, isEmbed, link.id, linkType, thumbnailUrl, isSpotlight, spotlightColor, animation, isStickyCta])

  const matchedPlatform = getPlatformByName(title)
  const MatchedIcon = matchedPlatform?.icon

  async function handleSave(formData: FormData) {
    setLoading(true)
    formData.set('is_active', isActive ? 'on' : '')
    formData.set('show_icon', showIcon ? 'on' : '')
    formData.set('is_spotlight', isSpotlight ? 'on' : 'off')
    formData.set('animation', animation === 'none' ? '' : animation)
    formData.set('spotlight_color', spotlightColor)
    formData.set('is_sticky_cta', isStickyCta ? 'on' : 'off')

    const result = await updateLink(link.id, formData)
    if (result.error) {
      toast.error(result.error)
      setLoading(false)
      return
    }
    toast.success('Link updated')
    setLoading(false)
    onSaved()
    router.refresh()
  }

  async function confirmApplyToAll() {
    setApplyAllConfirmOpen(false)
    setLoading(true)
    const result = await applyStylesToAllLinks(
      customStyleEnabled ? bgColor : null,
      customStyleEnabled ? textColor : null,
      customStyleEnabled ? bgOpacity : null,
      customStyleEnabled
        ? iconColorMode === 'original'
          ? null
          : iconColorMode === 'text'
          ? 'text'
          : iconColor
        : null
    )
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Style applied to all links!')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <Card className="p-5 mb-4 bg-zinc-900 border border-zinc-600 shadow-xl rounded-2xl relative">
      <form action={handleSave} className="space-y-4">
        <input type="hidden" name="link_type" value={linkType} />
        <input type="hidden" name="is_spotlight" value={isSpotlight ? 'on' : 'off'} />
        <input type="hidden" name="spotlight_color" value={spotlightColor} />

        {linkType === 'header' ? (
          <div className="space-y-2">
            <label htmlFor={`header_title_${link.id}`} className="text-xs text-white font-semibold uppercase tracking-wider block">
              Section Divider / Header
            </label>
            <Input
              id={`header_title_${link.id}`}
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Header Title (e.g., My Socials, Projects)"
              required
              className="font-semibold rounded-xl border-zinc-500 bg-zinc-950 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-11 text-sm"
            />
            <input type="hidden" name="url" value="" />
          </div>
        ) : linkType === 'carousel' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor={`carousel_title_${link.id}`} className="text-xs text-white font-semibold uppercase tracking-wider block">
                Image Carousel / Gallery Title
              </label>
              <Input
                id={`carousel_title_${link.id}`}
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Carousel Title (e.g., My Portfolio, Event Photos)"
                required
                className="font-semibold rounded-xl border-zinc-500 bg-zinc-950 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-11 text-sm"
              />
              <input type="hidden" name="url" value="" />
            </div>

            <LinkCarouselManager
              linkId={link.id}
              carouselImages={carouselImages}
              setCarouselImages={setCarouselImages}
              onImagesChanged={() => router.refresh()}
              getCarouselImages={getCarouselImages}
            />
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex flex-col items-start gap-1.5">
              <span className="text-xs font-semibold text-zinc-300">Platform</span>
              <Button
                type="button"
                variant="outline"
                aria-label="Choose platform icon"
                onClick={() => setIsPlatformPickerOpen(true)}
                className="w-14 h-14 shrink-0 rounded-xl border-zinc-500 bg-zinc-950 hover:bg-zinc-800 hover:border-zinc-300 p-0 flex items-center justify-center transition-colors group focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              >
                {MatchedIcon ? (
                  <MatchedIcon size={26} color={matchedPlatform?.color} className="group-hover:scale-105 transition-transform" />
                ) : (
                  <Search size={22} className="text-zinc-300 group-hover:text-white transition-colors" aria-hidden="true" />
                )}
              </Button>
            </div>
            <div className="flex-1 min-w-0">
              <LinkBasicInputs
                linkId={link.id}
                title={title}
                setTitle={setTitle}
                url={url}
                setUrl={setUrl}
                isEmbed={isEmbed}
                setIsEmbed={setIsEmbed}
              />
            </div>
          </div>
        )}

        <LinkDesignSettings
          linkId={link.id}
          linkType={linkType}
          isSpotlight={isSpotlight}
          setIsSpotlight={setIsSpotlight}
          spotlightColor={spotlightColor}
          setSpotlightColor={setSpotlightColor}
          animation={animation}
          setAnimation={setAnimation}
          customStyleEnabled={customStyleEnabled}
          setCustomStyleEnabled={setCustomStyleEnabled}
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
          isStickyCta={isStickyCta}
          setIsStickyCta={setIsStickyCta}
          loading={loading}
          onRequestApplyToAll={() => setApplyAllConfirmOpen(true)}
        />

        {linkType === 'link' && (
          <div className="bg-zinc-950 border border-white/[0.1] p-4 rounded-xl">
            <LinkScheduleSettings
              linkId={link.id}
              scheduleEnabled={scheduleEnabled}
              setScheduleEnabled={setScheduleEnabled}
              validFrom={validFrom}
              setValidFrom={setValidFrom}
              validUntil={validUntil}
              setValidUntil={setValidUntil}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/[0.1]">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2">
              <Switch
                id={`is_active_${link.id}`}
                checked={isActive}
                onCheckedChange={setIsActive}
                className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
              />
              <input type="hidden" name="is_active" value={isActive ? 'on' : ''} />
              <label htmlFor={`is_active_${link.id}`} className="text-sm text-zinc-200 cursor-pointer">
                Active
              </label>
            </div>

            {linkType === 'link' ? (
              <>
                <div className="flex items-center gap-2">
                  <Switch
                    id={`show_icon_${link.id}`}
                    checked={showIcon}
                    onCheckedChange={setShowIcon}
                    className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
                  />
                  <input type="hidden" name="show_icon" value={showIcon ? 'on' : ''} />
                  <label htmlFor={`show_icon_${link.id}`} className="text-sm text-zinc-200 cursor-pointer">
                    Show Logo
                  </label>
                </div>

                <fieldset className="flex flex-col space-y-1.5">
                  <legend className="text-xs font-medium text-zinc-300">Logo Position</legend>
                  <div className="flex flex-wrap bg-zinc-950 p-1 rounded-xl border border-zinc-600 w-fit gap-1">
                    {[
                      { id: 'left_far', alt: 'left', label: 'Left Far' },
                      { id: 'left_near', label: 'Left' },
                      { id: 'right_near', label: 'Right' },
                      { id: 'right_far', alt: 'right', label: 'Right Far' },
                    ].map((posItem) => {
                      const active = iconPosition === posItem.id || (posItem.alt && iconPosition === posItem.alt)
                      return (
                        <button
                          key={posItem.id}
                          type="button"
                          aria-pressed={!!active}
                          onClick={() => setIconPosition(posItem.id)}
                          className={`min-h-11 px-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                            active
                              ? 'bg-white text-zinc-950'
                              : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                          }`}
                        >
                          {posItem.label}
                        </button>
                      )
                    })}
                  </div>
                  <input type="hidden" name="icon_position" value={iconPosition} />
                </fieldset>
              </>
            ) : (
              <>
                <input type="hidden" name="show_icon" value="" />
                <input type="hidden" name="icon_position" value="" />
              </>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              className="text-zinc-200 hover:text-white bg-zinc-950 border-zinc-500 hover:bg-zinc-800 rounded-xl h-11 px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-bold border border-white h-11 px-5 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                'Save changes'
              )}
            </Button>
          </div>
        </div>
      </form>

      <PlatformPickerDialog
        isOpen={isPlatformPickerOpen}
        onClose={() => setIsPlatformPickerOpen(false)}
        onSelectPlatform={(p: Platform) => {
          setTitle(p.name)
          if (!url || url === 'https://') {
            setUrl(p.urlPrefix || '')
          }
        }}
      />

      <Dialog open={applyAllConfirmOpen} onOpenChange={setApplyAllConfirmOpen}>
        <DialogContent className="max-w-sm bg-zinc-950 border border-zinc-600 text-zinc-100 rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white">Apply style to all links?</DialogTitle>
            <DialogDescription className="text-sm text-zinc-300">
              This will overwrite the custom background, text color, opacity, and logo color mode on every link.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="bg-transparent border-t border-white/[0.08] mt-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setApplyAllConfirmOpen(false)}
              className="h-11 px-4 rounded-xl bg-zinc-900 border-zinc-500 text-zinc-100 hover:bg-zinc-800 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={confirmApplyToAll}
              className="h-11 px-4 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 text-sm font-bold cursor-pointer"
            >
              Apply to all
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
