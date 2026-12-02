'use client'

import { useState, useSyncExternalStore } from 'react'
import { AlertTriangle, ChevronUp, Eye, MousePointerClick, Percent, RefreshCcw } from 'lucide-react'
import { toast } from 'sonner'
import { getAnalyticsStats } from '@/app/actions/analytics-actions'
import { AnalyticsBreakdownPanels } from '@/components/dashboard/AnalyticsBreakdownPanels'
import { AnalyticsChart } from '@/components/dashboard/AnalyticsChart'
import { AnalyticsEmptyState } from '@/components/dashboard/AnalyticsEmptyState'
import { AnalyticsFilterBar } from '@/components/dashboard/AnalyticsFilterBar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { exportAnalyticsToCsv } from '@/lib/analytics-csv'
import { copyToClipboard } from '@/lib/utils'

type AnalyticsStats = Awaited<ReturnType<typeof getAnalyticsStats>>

function getRangeLabel(filterType: string, startDate: string, endDate: string): string {
  if (filterType === 'custom' && startDate && endDate) {
    return `${startDate} to ${endDate}`
  }
  return `Last ${filterType === 'custom' ? '7' : filterType} days`
}

export function AnalyticsDashboard({
  initialData,
  username,
}: {
  initialData: AnalyticsStats
  username?: string
}) {
  const [stats, setStats] = useState<AnalyticsStats>(initialData)
  const [filterType, setFilterType] = useState('7')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(initialData.error ?? null)
  const [copied, setCopied] = useState(false)
  const [showEmptyMetrics, setShowEmptyMetrics] = useState(false)

  const emptySubscribe = () => () => {}
  const origin = useSyncExternalStore(emptySubscribe, () => window.location.origin, () => 'https://branch.bio')
  const profileUrl = username ? `${origin}/${username}` : ''

  const handleCopy = async () => {
    if (!profileUrl) return
    const ok = await copyToClipboard(profileUrl)
    if (ok) {
      setCopied(true)
      toast.success('Profile URL copied to clipboard.')
      setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error('Unable to copy link. Copy it manually from the box.')
    }
  }

  const loadPresetRange = async (daysStr: string, silentToast = false) => {
    setLoading(true)
    setErrorMessage(null)
    try {
      const data = await getAnalyticsStats(parseInt(daysStr, 10))
      if (data.error) {
        setErrorMessage(data.error)
        toast.error(data.error)
        return
      }
      setStats(data)
      if (!silentToast) {
        toast.success(`Analytics updated for the last ${daysStr} days.`)
      }
    } catch {
      const msg = 'Failed to load analytics data.'
      setErrorMessage(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = async (val: string) => {
    setFilterType(val)
    if (val === 'custom') return
    await loadPresetRange(val)
  }

  const handleCustomRangeLoad = async () => {
    if (!startDate || !endDate) {
      toast.error('Please select both a start and end date first.')
      return
    }
    if (new Date(startDate) > new Date(endDate)) {
      toast.error('Start date cannot be after the end date.')
      return
    }

    setLoading(true)
    setErrorMessage(null)
    try {
      const data = await getAnalyticsStats(undefined, startDate, endDate)
      if (data.error) {
        setErrorMessage(data.error)
        toast.error(data.error)
        return
      }
      setStats(data)
      toast.success('Analytics updated for custom date range.')
    } catch {
      const msg = 'Failed to load analytics data.'
      setErrorMessage(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleRetry = async () => {
    if (filterType === 'custom' && startDate && endDate) {
      await handleCustomRangeLoad()
    } else {
      await loadPresetRange(filterType === 'custom' ? '7' : filterType, true)
    }
  }

  const handleExportCsv = () => {
    const exported = exportAnalyticsToCsv(stats.rawRecords)
    if (!exported) {
      toast.error('No analytics records available to export.')
      return
    }
    toast.success('Analytics CSV downloaded.')
  }

  const hasData = stats.views > 0 || stats.clicks > 0 || stats.rawRecords.length > 0
  const canExport = stats.rawRecords.length > 0
  const rangeLabel = getRangeLabel(filterType, startDate, endDate)

  return (
    <div className="space-y-6">
      <AnalyticsFilterBar
        filterType={filterType}
        startDate={startDate}
        endDate={endDate}
        canExport={canExport}
        isLoading={loading}
        onFilterChange={handleFilterChange}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onApplyCustomRange={handleCustomRangeLoad}
        onExportCsv={handleExportCsv}
      />

      {loading ? (
        <div className="space-y-6" aria-busy="true" aria-label="Loading filtered analytics">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 space-y-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="h-24 rounded-xl border border-zinc-800 bg-zinc-900 motion-safe:animate-pulse" />
              ))}
            </div>
            <div className="lg:col-span-8 h-[360px] rounded-xl border border-zinc-800 bg-zinc-900 motion-safe:animate-pulse" />
          </div>
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/40 bg-zinc-900 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-white">Could not load analytics</h2>
              <p className="text-sm text-zinc-300">{errorMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="h-11 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <RefreshCcw className="w-4 h-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : !hasData && !showEmptyMetrics ? (
        <AnalyticsEmptyState
          username={username}
          profileUrl={profileUrl}
          copied={copied}
          onCopy={handleCopy}
          onShowEmptyMetrics={() => setShowEmptyMetrics(true)}
        />
      ) : (
        <>
          {!hasData && showEmptyMetrics && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-zinc-900 border border-zinc-700 gap-3 text-sm">
              <span className="text-zinc-300">Viewing empty metric panels. No visits recorded in {rangeLabel}.</span>
              <button
                type="button"
                onClick={() => setShowEmptyMetrics(false)}
                className="min-h-11 px-3 rounded-xl text-zinc-100 hover:bg-zinc-800 font-semibold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <ChevronUp className="w-4 h-4" aria-hidden="true" /> Back to setup tips
              </button>
            </div>
          )}

          {/* Asymmetric KPI Summary + Daily Activity Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-4 rounded-xl border border-zinc-700 bg-zinc-900 divide-y divide-zinc-800 flex flex-col justify-between">
              <div className="p-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    Total Views
                  </span>
                  <p className="text-xs text-zinc-400">Profile page loads</p>
                </div>
                <div className="text-3xl font-bold text-white tabular-nums">{stats.views}</div>
              </div>

              <div className="p-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                    <MousePointerClick className="w-4 h-4 text-zinc-200" aria-hidden="true" />
                    Total Clicks
                  </span>
                  <p className="text-xs text-zinc-400">Outbound link taps</p>
                </div>
                <div className="text-3xl font-bold text-white tabular-nums">{stats.clicks}</div>
              </div>

              <div className="p-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                    <Percent className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    Click-Through Rate
                  </span>
                  <p className="text-xs text-zinc-400">Clicks per profile view</p>
                </div>
                <div className="text-3xl font-bold text-white tabular-nums">{stats.ctr}%</div>
              </div>
            </div>

            <Card className="lg:col-span-8 border-zinc-700 bg-zinc-900 shadow-sm rounded-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold text-white">
                  Views and link clicks ({rangeLabel})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AnalyticsChart
                  data={stats.chartData}
                  onResetFilter={filterType !== '7' ? () => void handleFilterChange('7') : undefined}
                />
              </CardContent>
            </Card>
          </div>

          <AnalyticsBreakdownPanels stats={stats} />
        </>
      )}
    </div>
  )
}
