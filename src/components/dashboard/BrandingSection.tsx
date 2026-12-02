'use client'

import type { FormEvent } from 'react'
import { Loader2, Tag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'

interface BrandingSectionProps {
  showBranding: boolean
  setShowBranding: (val: boolean) => void
  brandingLoading: boolean
  onBrandingSubmit: (e: FormEvent) => Promise<void>
}

export function BrandingSection({
  showBranding,
  setShowBranding,
  brandingLoading,
  onBrandingSubmit,
}: BrandingSectionProps) {
  return (
    <Card className="rounded-xl border-zinc-700 bg-zinc-950 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-heading text-white font-bold flex items-center gap-2">
          <Tag className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          <span>White-label Branding</span>
        </CardTitle>
        <CardDescription className="text-zinc-300 text-sm">
          Show or hide the &quot;Powered by Branch&quot; badge at the bottom of your public profile.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onBrandingSubmit} className="space-y-4">
          <div className="flex items-center justify-between gap-4 p-4 bg-zinc-900 border border-zinc-700 rounded-xl">
            <div className="space-y-1">
              <label htmlFor="show_branding" className="text-sm font-semibold text-white cursor-pointer">
                Show Branch Branding
              </label>
              <p className="text-xs text-zinc-300 max-w-sm leading-relaxed">
                Turn off this option to hide the Branch badge on your public profile page.
              </p>
            </div>
            <Switch
              id="show_branding"
              checked={showBranding}
              onCheckedChange={setShowBranding}
              className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
            />
          </div>
          <Button
            type="submit"
            disabled={brandingLoading}
            className="rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 border border-white font-bold h-11 px-6 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          >
            {brandingLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              'Save Branding'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
