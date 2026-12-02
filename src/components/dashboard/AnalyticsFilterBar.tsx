'use client'

import { Calendar, ChevronDown, Download } from 'lucide-react'

interface AnalyticsFilterBarProps {
  filterType: string
  startDate: string
  endDate: string
  canExport: boolean
  isLoading: boolean
  onFilterChange: (value: string) => void
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  onApplyCustomRange: () => void
  onExportCsv: () => void
}

export function AnalyticsFilterBar({
  filterType,
  startDate,
  endDate,
  canExport,
  isLoading,
  onFilterChange,
  onStartDateChange,
  onEndDateChange,
  onApplyCustomRange,
  onExportCsv,
}: AnalyticsFilterBarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-zinc-900 p-4 rounded-xl border border-zinc-700">
      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor="analytics-time-range"
          className="flex items-center gap-2 text-zinc-200 text-sm font-medium"
        >
          <Calendar className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          Time range
        </label>

        <div className="relative">
          <select
            id="analytics-time-range"
            value={filterType}
            disabled={isLoading}
            onChange={(e) => onFilterChange(e.target.value)}
            className="h-11 bg-zinc-950 border border-zinc-500 rounded-xl pl-3.5 pr-9 text-sm text-zinc-100 appearance-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-50"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="custom">Custom Date Range</option>
          </select>
          <ChevronDown
            className="w-4 h-4 text-zinc-300 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>

        {filterType === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <label htmlFor="analytics-start-date" className="sr-only">
              Start date
            </label>
            <input
              id="analytics-start-date"
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="h-11 bg-zinc-950 border border-zinc-500 rounded-xl px-3 text-sm text-zinc-100 [color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            />
            <span className="text-zinc-300 text-sm" aria-hidden="true">
              to
            </span>
            <label htmlFor="analytics-end-date" className="sr-only">
              End date
            </label>
            <input
              id="analytics-end-date"
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="h-11 bg-zinc-950 border border-zinc-500 rounded-xl px-3 text-sm text-zinc-100 [color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            />
            <button
              type="button"
              disabled={isLoading}
              onClick={onApplyCustomRange}
              className="h-11 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-50"
            >
              Apply range
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onExportCsv}
        disabled={!canExport || isLoading}
        aria-disabled={!canExport || isLoading}
        className="h-11 px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-500 text-zinc-100 font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Export CSV
      </button>
    </div>
  )
}
