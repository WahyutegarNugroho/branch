'use client'

import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Globe } from 'lucide-react'

export function LinkBasicInputs({
  linkId,
  title,
  setTitle,
  url,
  setUrl,
  isEmbed,
  setIsEmbed
}: {
  linkId: string
  title: string
  setTitle: (val: string) => void
  url: string
  setUrl: (val: string) => void
  isEmbed: boolean
  setIsEmbed: (val: boolean) => void
}) {
  const normalizeUrl = (input: string) => {
    const trimmed = input.trim()
    if (!trimmed) return ''
    if (/^(https?:\/\/|mailto:|tel:|#|\/)/i.test(trimmed)) {
      return trimmed
    }
    if (/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/.*)?$/i.test(trimmed)) {
      return `https://${trimmed}`
    }
    return trimmed
  }

  const titleId = `link_title_${linkId}`
  const urlId = `link_url_${linkId}`
  const embedId = `link_embed_${linkId}`

  return (
    <>
      <div className="flex-1 space-y-3">
        <div className="space-y-1.5">
          <label htmlFor={titleId} className="text-xs font-semibold text-zinc-300 block">
            Link Title
          </label>
          <Input
            id={titleId}
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. My Website, Latest Video)"
            required
            className="font-semibold rounded-xl border-zinc-500 bg-zinc-950 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-11 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={urlId} className="text-xs font-semibold text-zinc-300 block">
            Destination URL
          </label>
          <div className="relative flex items-center">
            <Globe className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" aria-hidden="true" />
            <Input
              id={urlId}
              name="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={() => setUrl(normalizeUrl(url))}
              placeholder="https://example.com"
              required
              className="pl-10 rounded-xl border-zinc-500 bg-zinc-950 text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400 h-11 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Embed Switch */}
      <div className="flex items-center justify-between gap-4 bg-zinc-950 p-3.5 rounded-xl border border-white/[0.1] mt-4">
        <div>
          <label htmlFor={embedId} className="text-sm font-semibold text-white block cursor-pointer">
            Embed Content
          </label>
          <span className="text-xs text-zinc-300">Show supported video or music player inline</span>
        </div>
        <Switch
          id={embedId}
          checked={isEmbed}
          onCheckedChange={setIsEmbed}
          className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
        />
      </div>
      <input type="hidden" name="is_embed" value={isEmbed ? 'on' : 'off'} />
    </>
  )
}
