'use client'

import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Trash2, Edit2, ExternalLink, Link as LinkIcon, Images, Clock, Heading } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Card } from '@/components/ui/card'
import { updateLink, deleteLink } from '@/app/actions/link-actions'
import { getPlatformByName } from '@/utils/platforms'
import type { Link } from '@/types'
import { LinkEditForm } from './LinkEditForm'
import { LinkDeleteOverlay } from './LinkDeleteOverlay'

export function LinkItem({ link }: { link: Link }) {
  const router = useRouter()
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: link.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
    opacity: isDragging ? 0.5 : 1,
  }

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toggling, setToggling] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const displayPlatform = getPlatformByName(link.title)
  const DisplayIcon = displayPlatform?.icon

  async function confirmDelete() {
    setLoading(true)
    const result = await deleteLink(link.id)
    if (result.error) {
      toast.error(result.error)
      setLoading(false)
    } else {
      toast.success('Link deleted')
      router.refresh()
    }
  }

  async function toggleActive(checked: boolean) {
    if (toggling) return
    setToggling(true)
    const formData = new FormData()
    formData.append('title', link.title)
    formData.append('url', link.url)
    if (checked) formData.append('is_active', 'on')

    const result = await updateLink(link.id, formData)
    if (result.error) {
      toast.error(result.error)
    } else {
      router.refresh()
    }
    setToggling(false)
  }

  if (isEditing) {
    return (
      <div ref={setNodeRef} style={style}>
        <LinkEditForm
          key={link.id}
          link={link}
          onCancel={() => setIsEditing(false)}
          onSaved={() => setIsEditing(false)}
        />
      </div>
    )
  }

  const pos = link.icon_position || 'left_far'
  const isLeftFar = pos === 'left' || pos === 'left_far'
  const isRightFar = pos === 'right' || pos === 'right_far'
  const isLeftNear = pos === 'left_near'
  const isRightNear = pos === 'right_near'
  const isHeader = link.link_type === 'header'
  const isCarousel = link.link_type === 'carousel'

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`p-4 mb-4 ${
        isHeader || isCarousel
          ? 'bg-zinc-900 border-zinc-600'
          : 'bg-zinc-900 border-white/[0.12]'
      } border rounded-2xl hover:border-zinc-500 transition-colors relative flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-2`}
    >
      {/* Left side: Drag Handle & Main Content */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <button
          type="button"
          aria-label={`Reorder ${link.title}`}
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-zinc-400 hover:text-white w-11 h-11 -ml-2 flex items-center justify-center rounded-xl hover:bg-zinc-800 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <GripVertical size={18} aria-hidden="true" />
        </button>

        {isHeader ? (
          <div className="flex items-center gap-3 min-w-0 flex-1 py-1">
            <div className="flex items-center justify-center w-11 h-11 shrink-0 rounded-xl bg-zinc-950 border border-zinc-600" aria-hidden="true">
              <Heading size={18} className="text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-white text-base leading-snug tracking-tight truncate">{link.title}</p>
              <p className="text-xs text-zinc-300 font-medium uppercase tracking-wider mt-0.5">
                Section Divider
              </p>
            </div>
          </div>
        ) : isCarousel ? (
          <div className="flex items-center gap-3 min-w-0 flex-1 py-1">
            <div className="flex items-center justify-center w-11 h-11 shrink-0 rounded-xl bg-zinc-950 border border-zinc-600" aria-hidden="true">
              <Images size={18} className="text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-white text-base leading-snug tracking-tight truncate">{link.title}</p>
              <p className="text-xs text-zinc-300 font-medium uppercase tracking-wider mt-0.5">
                Image Carousel / Gallery
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {isLeftFar && (
              <div className="flex items-center justify-center w-11 h-11 shrink-0 rounded-xl bg-zinc-950 border border-zinc-600 overflow-hidden" aria-hidden="true">
                {link.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={link.thumbnail_url} alt="" className="w-full h-full object-cover" />
                ) : DisplayIcon && link.show_icon !== false ? (
                  <DisplayIcon size={22} color={displayPlatform?.color} />
                ) : (
                  <LinkIcon size={18} className="text-zinc-400" />
                )}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {isLeftNear && DisplayIcon && link.show_icon !== false && (
                  <DisplayIcon size={18} color={displayPlatform?.color} className="shrink-0" />
                )}
                <p className="font-bold text-white truncate text-base leading-snug">{link.title}</p>
                {isRightNear && DisplayIcon && link.show_icon !== false && (
                  <DisplayIcon size={18} color={displayPlatform?.color} className="shrink-0" />
                )}
              </div>

              <p className="text-sm text-zinc-300 flex items-center gap-1.5 truncate mt-0.5">
                <ExternalLink size={12} className="text-zinc-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{link.url}</span>
              </p>

              {(link.valid_from || link.valid_until) && (
                <p className="text-xs text-emerald-400 flex items-center gap-1.5 mt-1 font-medium">
                  <Clock size={12} className="shrink-0" aria-hidden="true" />
                  <span>
                    Scheduled: {link.valid_from ? new Date(link.valid_from).toLocaleDateString('en-US') : 'Always'} - {link.valid_until ? new Date(link.valid_until).toLocaleDateString('en-US') : 'Always'}
                  </span>
                </p>
              )}
            </div>

            {isRightFar && (
              <div className="flex items-center justify-center w-11 h-11 shrink-0 rounded-xl bg-zinc-950 border border-zinc-600 overflow-hidden" aria-hidden="true">
                {link.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={link.thumbnail_url} alt="" className="w-full h-full object-cover" />
                ) : DisplayIcon && link.show_icon !== false ? (
                  <DisplayIcon size={22} color={displayPlatform?.color} />
                ) : (
                  <LinkIcon size={18} className="text-zinc-400" />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right side: Switch & Actions */}
      <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/[0.08] sm:ml-2 shrink-0">
        <div className="flex items-center gap-2">
          <Switch
            checked={link.is_active}
            disabled={toggling}
            onCheckedChange={toggleActive}
            aria-label={`Toggle ${link.title} active state`}
            className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
          />
          <span className="text-xs text-zinc-300 font-semibold sm:hidden">Active</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Edit ${link.title}`}
            onClick={() => setIsEditing(true)}
            className="w-11 h-11 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          >
            <Edit2 size={16} aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete ${link.title}`}
            onClick={() => setShowDeleteConfirm(true)}
            className="w-11 h-11 text-zinc-300 hover:text-red-400 hover:bg-red-950/50 rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          >
            <Trash2 size={16} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {showDeleteConfirm && (
        <LinkDeleteOverlay
          title={link.title}
          isHeader={isHeader}
          loading={loading}
          onCancel={() => setShowDeleteConfirm(false)}
          onConfirm={confirmDelete}
        />
      )}
    </Card>
  )
}
