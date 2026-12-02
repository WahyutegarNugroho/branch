'use client'

import { Compass, Globe, Laptop, Link as LinkIcon, MapPin, Share2, Smartphone, Target } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getAnalyticsStats } from '@/app/actions/analytics-actions'

type AnalyticsStats = Awaited<ReturnType<typeof getAnalyticsStats>>

export function AnalyticsBreakdownPanels({ stats }: { stats: AnalyticsStats }) {
  const maxClicks = stats.linkClicks.length > 0 ? Math.max(...stats.linkClicks.map((l) => l.clicks)) : 0
  const maxReferrers = stats.topReferrers.length > 0 ? Math.max(...stats.topReferrers.map((r) => r.count)) : 0
  const maxCountries = stats.topCountries.length > 0 ? Math.max(...stats.topCountries.map((c) => c.count)) : 0
  const maxCities = stats.topCities.length > 0 ? Math.max(...stats.topCities.map((c) => c.count)) : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Top Performing Links */}
      <Card className="border-zinc-700 bg-zinc-900 shadow-sm rounded-xl flex flex-col">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
            <LinkIcon className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Top performing links
          </CardTitle>
          <CardDescription className="text-zinc-300 text-sm">
            Clicks recorded per destination link in the selected range.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          {stats.linkClicks.length === 0 ? (
            <div className="min-h-[160px] flex items-center justify-center text-zinc-300 text-sm text-center">
              No link clicks recorded in this period.
            </div>
          ) : (
            <div className="space-y-4">
              {stats.linkClicks.map((link, index) => {
                const percent = maxClicks > 0 ? (link.clicks / maxClicks) * 100 : 0
                return (
                  <div key={link.id} className="space-y-1.5">
                    <div className="flex justify-between items-center gap-3 text-sm">
                      <span className="font-medium text-zinc-100 truncate">{link.title}</span>
                      <span className="font-semibold text-white shrink-0 tabular-nums">
                        {link.clicks} {link.clicks === 1 ? 'click' : 'clicks'}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${index === 0 ? 'bg-emerald-500' : 'bg-zinc-300'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="text-xs text-zinc-300 block truncate">{link.url}</span>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Geolocation Top Countries & Cities */}
      <Card className="border-zinc-700 bg-zinc-900 shadow-sm rounded-xl">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Audience geolocation
          </CardTitle>
          <CardDescription className="text-zinc-300 text-sm">
            Top visitor countries and cities for this period.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Top countries</h3>
            {stats.topCountries.length === 0 ? (
              <p className="text-zinc-300 text-sm">No country data recorded.</p>
            ) : (
              stats.topCountries.map((c, idx) => {
                const percent = maxCountries > 0 ? (c.count / maxCountries) * 100 : 0
                return (
                  <div key={c.name} className="space-y-1.5">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-medium text-zinc-200 truncate">{c.name}</span>
                      <span className="font-semibold text-white tabular-nums">{c.count}</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${idx === 0 ? 'bg-emerald-500' : 'bg-zinc-300'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <hr className="border-zinc-800" />

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Top cities</h3>
            {stats.topCities.length === 0 ? (
              <p className="text-zinc-300 text-sm">No city data recorded.</p>
            ) : (
              stats.topCities.map((c, idx) => {
                const percent = maxCities > 0 ? (c.count / maxCities) * 100 : 0
                return (
                  <div key={c.name} className="space-y-1.5">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-medium text-zinc-200 truncate">{c.name}</span>
                      <span className="font-semibold text-white tabular-nums">{c.count}</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${idx === 0 ? 'bg-emerald-500' : 'bg-zinc-300'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Referrer Sources */}
      <Card className="border-zinc-700 bg-zinc-900 shadow-sm rounded-xl">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
            <Share2 className="w-4 h-4 text-zinc-300" aria-hidden="true" />
            Top traffic sources
          </CardTitle>
          <CardDescription className="text-zinc-300 text-sm">
            Referring domains sending visitors to your page.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {stats.topReferrers.length === 0 ? (
            <div className="min-h-[120px] flex items-center justify-center text-zinc-300 text-sm">
              No referral sources recorded.
            </div>
          ) : (
            <div className="space-y-4">
              {stats.topReferrers.map((ref, idx) => {
                const percent = maxReferrers > 0 ? (ref.count / maxReferrers) * 100 : 0
                return (
                  <div key={ref.name} className="space-y-1.5">
                    <div className="flex justify-between items-center gap-3 text-sm">
                      <span className="font-medium text-zinc-100 flex items-center gap-2 truncate">
                        <Globe className="w-4 h-4 text-zinc-300 shrink-0" aria-hidden="true" />
                        <span className="truncate">{ref.name}</span>
                      </span>
                      <span className="font-semibold text-white shrink-0 tabular-nums">{ref.count}</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${idx === 0 ? 'bg-emerald-500' : 'bg-zinc-300'}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Devices & UTM Campaigns Panel */}
      <div className="space-y-6">
        <Card className="border-zinc-700 bg-zinc-900 shadow-sm rounded-xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
              <Laptop className="w-4 h-4 text-zinc-300" aria-hidden="true" />
              Devices breakdown
            </CardTitle>
            <CardDescription className="text-zinc-300 text-sm">
              Share of visits by device category.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!stats.devices || stats.devices.length === 0 || stats.devices.every((d) => d.count === 0) ? (
              <div className="min-h-[80px] flex items-center justify-center text-zinc-300 text-sm">
                No device breakdown recorded.
              </div>
            ) : (
              <div className="space-y-4">
                {stats.devices.map((device) => {
                  const isMobile = device.name === 'Mobile'
                  const DeviceIcon = isMobile ? Smartphone : Laptop
                  return (
                    <div key={device.name} className="space-y-1.5">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-medium text-zinc-100 flex items-center gap-2">
                          <DeviceIcon className="w-4 h-4 text-zinc-300" aria-hidden="true" />
                          {device.name}
                        </span>
                        <span className="font-semibold text-white shrink-0 tabular-nums">
                          {device.count} ({device.percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${isMobile ? 'bg-emerald-500' : 'bg-zinc-300'}`}
                          style={{ width: `${device.percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-zinc-700 bg-zinc-900 shadow-sm rounded-xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              UTM campaign performance
            </CardTitle>
            <CardDescription className="text-zinc-300 text-sm">
              Campaign parameter attribution across visits and clicks.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.utmCampaigns.length === 0 ? (
              <div className="text-zinc-300 text-sm py-4 text-center">No UTM campaigns recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-zinc-700 text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                      <th scope="col" className="py-2.5 pr-4">
                        Campaign
                      </th>
                      <th scope="col" className="py-2.5 px-3 text-right">
                        Views
                      </th>
                      <th scope="col" className="py-2.5 pl-3 text-right">
                        Clicks
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {stats.utmCampaigns.map((utm) => (
                      <tr key={utm.name} className="text-zinc-200">
                        <td className="py-3 pr-4 font-medium">
                          <span className="inline-flex items-center gap-2">
                            <Compass className="w-4 h-4 text-zinc-300 shrink-0" aria-hidden="true" />
                            <span className="truncate max-w-[200px]">{utm.name}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-white tabular-nums">{utm.views}</td>
                        <td className="py-3 pl-3 text-right font-semibold text-white tabular-nums">{utm.clicks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
