'use client'

import { Search } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface SeoSettingsSectionProps {
  seoTitle: string
  seoDescription: string
  titlePlaceholder: string
  descriptionPlaceholder: string
  onSeoTitleChange: (value: string) => void
  onSeoDescriptionChange: (value: string) => void
}

export function SeoSettingsSection({
  seoTitle,
  seoDescription,
  titlePlaceholder,
  descriptionPlaceholder,
  onSeoTitleChange,
  onSeoDescriptionChange,
}: SeoSettingsSectionProps) {
  const titleOverRecommended = seoTitle.length > 60
  const descOverRecommended = seoDescription.length > 160

  return (
    <Card className="border-zinc-700 bg-zinc-900 shadow-sm rounded-xl">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
          <Search className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          Custom SEO & Meta Tags
        </CardTitle>
        <CardDescription className="text-zinc-300 text-sm">
          Control how your profile title and description appear in search engine results.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="seo-title" className="text-sm font-medium text-zinc-200">
              SEO Page Title
            </Label>
            <span
              className={`text-xs tabular-nums ${titleOverRecommended ? 'text-amber-300 font-semibold' : 'text-zinc-300'}`}
            >
              {seoTitle.length}/60 recommended
            </span>
          </div>
          <Input
            id="seo-title"
            name="seo_title"
            value={seoTitle}
            onChange={(e) => onSeoTitleChange(e.target.value)}
            placeholder={titlePlaceholder}
            className="h-11 bg-zinc-950 border-zinc-500 rounded-xl text-sm text-white placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-emerald-400"
          />
          <p className="text-xs text-zinc-300">
            Keep under 60 characters so search engines do not truncate your title.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="seo-description" className="text-sm font-medium text-zinc-200">
              SEO Meta Description
            </Label>
            <span
              className={`text-xs tabular-nums ${descOverRecommended ? 'text-amber-300 font-semibold' : 'text-zinc-300'}`}
            >
              {seoDescription.length}/160 recommended
            </span>
          </div>
          <Textarea
            id="seo-description"
            name="seo_description"
            value={seoDescription}
            onChange={(e) => onSeoDescriptionChange(e.target.value)}
            placeholder={descriptionPlaceholder}
            className="bg-zinc-950 border-zinc-500 rounded-xl text-sm text-white placeholder:text-zinc-400 min-h-[88px] focus-visible:ring-2 focus-visible:ring-emerald-400"
          />
          <p className="text-xs text-zinc-300">
            Summarize your links and audience focus in under 160 characters.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
