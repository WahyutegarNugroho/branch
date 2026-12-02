'use client'

import { LineChart } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface TrackingPixelsSectionProps {
  metaPixelId: string
  tiktokPixelId: string
  gaMeasurementId: string
  onMetaPixelChange: (value: string) => void
  onTiktokPixelChange: (value: string) => void
  onGaMeasurementChange: (value: string) => void
}

function ConfiguredBadge() {
  return (
    <span className="text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 px-2 py-0.5 rounded-md">
      Configured
    </span>
  )
}

export function TrackingPixelsSection({
  metaPixelId,
  tiktokPixelId,
  gaMeasurementId,
  onMetaPixelChange,
  onTiktokPixelChange,
  onGaMeasurementChange,
}: TrackingPixelsSectionProps) {
  return (
    <Card className="border-zinc-700 bg-zinc-900 shadow-sm rounded-xl">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
          <LineChart className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          Pixel & Analytics Integrations
        </CardTitle>
        <CardDescription className="text-zinc-300 text-sm">
          Connect third-party ad pixels or Google Analytics 4 to your public profile.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="meta-pixel-id" className="text-sm font-medium text-zinc-200">
              Meta Pixel ID
            </Label>
            {metaPixelId.trim() && <ConfiguredBadge />}
          </div>
          <Input
            id="meta-pixel-id"
            name="meta_pixel_id"
            value={metaPixelId}
            onChange={(e) => onMetaPixelChange(e.target.value)}
            placeholder="Example: 123456789012345"
            className="h-11 bg-zinc-950 border-zinc-500 rounded-xl text-sm text-white placeholder:text-zinc-400 font-mono focus-visible:ring-2 focus-visible:ring-emerald-400"
          />
          <p className="text-xs text-zinc-300">
            Track Facebook and Instagram ad referrals on your profile visits.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="tiktok-pixel-id" className="text-sm font-medium text-zinc-200">
              TikTok Pixel ID
            </Label>
            {tiktokPixelId.trim() && <ConfiguredBadge />}
          </div>
          <Input
            id="tiktok-pixel-id"
            name="tiktok_pixel_id"
            value={tiktokPixelId}
            onChange={(e) => onTiktokPixelChange(e.target.value)}
            placeholder="Example: C52A6F18B3E49"
            className="h-11 bg-zinc-950 border-zinc-500 rounded-xl text-sm text-white placeholder:text-zinc-400 font-mono focus-visible:ring-2 focus-visible:ring-emerald-400"
          />
          <p className="text-xs text-zinc-300">
            Measure TikTok campaign visits and audience conversions.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="ga-measurement-id" className="text-sm font-medium text-zinc-200">
              Google Analytics Measurement ID
            </Label>
            {gaMeasurementId.trim() && <ConfiguredBadge />}
          </div>
          <Input
            id="ga-measurement-id"
            name="ga_measurement_id"
            value={gaMeasurementId}
            onChange={(e) => onGaMeasurementChange(e.target.value)}
            placeholder="Example: G-A1B2C3D4E5"
            className="h-11 bg-zinc-950 border-zinc-500 rounded-xl text-sm text-white placeholder:text-zinc-400 font-mono focus-visible:ring-2 focus-visible:ring-emerald-400"
          />
          <p className="text-xs text-zinc-300">
            Send page-view events to your Google Analytics 4 property.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
