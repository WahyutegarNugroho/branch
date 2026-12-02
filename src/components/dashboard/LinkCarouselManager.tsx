'use client'

import { useState, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Trash2, Loader2, Images } from 'lucide-react'
import { toast } from 'sonner'
import { addLinkImage, deleteLinkImage } from '@/app/actions/link-actions'
import { EmptyState } from '@/components/ui/empty-state'
import type { LinkImage } from '@/types'

export function LinkCarouselManager({
  linkId,
  carouselImages,
  setCarouselImages,
  onImagesChanged,
  getCarouselImages
}: {
  linkId: string
  carouselImages: LinkImage[]
  setCarouselImages: (images: LinkImage[]) => void
  onImagesChanged: () => void
  getCarouselImages: () => Promise<LinkImage[]>
}) {
  const [newUrl, setNewUrl] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  const urlInputRef = useRef<HTMLInputElement>(null)
  const inputId = `carousel_image_url_${linkId}`

  const handleAdd = async () => {
    if (!newUrl || pending) return
    setPending('add')
    const res = await addLinkImage(linkId, newUrl)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Image successfully added!')
      setNewUrl('')
      onImagesChanged()
      const updatedImages = await getCarouselImages()
      setCarouselImages(updatedImages)
    }
    setPending(null)
  }

  const handleDelete = async (imgId: string) => {
    if (pending) return
    setPending(`delete-${imgId}`)
    const res = await deleteLinkImage(imgId)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Image deleted')
      onImagesChanged()
      const updatedImages = await getCarouselImages()
      setCarouselImages(updatedImages)
    }
    setPending(null)
  }

  return (
    <div className="p-4 bg-zinc-950 border border-white/[0.1] rounded-xl space-y-4">
      <div className="space-y-1">
        <label htmlFor={inputId} className="text-sm font-semibold text-white flex items-center gap-2">
          <Images className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>Manage Carousel Images</span>
        </label>
        <p className="text-sm text-zinc-300">
          Add image URLs to build a swipeable gallery on your profile.
        </p>
      </div>

      {/* Add new Image input */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          ref={urlInputRef}
          id={inputId}
          type="url"
          placeholder="https://example.com/slide-image.png"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          className="rounded-xl border-zinc-500 bg-zinc-900 text-white placeholder:text-zinc-400 h-11 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 flex-1"
        />
        <Button
          type="button"
          onClick={handleAdd}
          disabled={pending === 'add' || !newUrl.trim()}
          className="bg-white hover:bg-zinc-100 text-zinc-950 rounded-xl font-bold px-4 h-11 text-sm shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {pending === 'add' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-1.5" aria-hidden="true" />
              <span>Adding...</span>
            </>
          ) : (
            'Add image'
          )}
        </Button>
      </div>

      {/* List of images */}
      <div className="space-y-2 mt-3 max-h-[220px] overflow-y-auto no-scrollbar">
        {carouselImages.length === 0 ? (
          <EmptyState
            title="No images yet"
            description="Paste an image URL above to add the first slide."
            action={{
              label: 'Focus image URL field',
              onClick: () => urlInputRef.current?.focus(),
            }}
            className="py-6"
          />
        ) : (
          carouselImages.map((img: LinkImage) => (
            <div key={img.id} className="flex items-center justify-between gap-2 p-2.5 bg-zinc-900 rounded-xl border border-white/[0.1]">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.image_url}
                  alt="Carousel slide preview"
                  className="w-10 h-10 rounded-lg object-cover border border-zinc-600 shrink-0 bg-zinc-950"
                />
                <span className="text-xs text-zinc-300 truncate flex-1">{img.image_url}</span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete carousel image"
                onClick={() => handleDelete(img.id)}
                disabled={pending === `delete-${img.id}`}
                className="w-11 h-11 text-zinc-300 hover:text-red-400 hover:bg-zinc-800 rounded-xl transition-colors shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
              >
                {pending === `delete-${img.id}` ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Trash2 size={16} aria-hidden="true" />}
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
