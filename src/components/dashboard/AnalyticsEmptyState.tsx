'use client'

import { Check, ChevronDown, Copy, ExternalLink, Link as LinkIcon, Share2, Target, TrendingUp } from 'lucide-react'

interface AnalyticsEmptyStateProps {
  username?: string
  profileUrl: string
  copied: boolean
  onCopy: () => void
  onShowEmptyMetrics: () => void
}

export function AnalyticsEmptyState({
  username,
  profileUrl,
  copied,
  onCopy,
  onShowEmptyMetrics,
}: AnalyticsEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6 sm:p-10 text-center">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="w-14 h-14 rounded-xl bg-zinc-950 border border-zinc-600 mx-auto flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-emerald-400" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white font-heading">
            No visitor activity in this range yet
          </h2>
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
            Page views and link clicks will populate here once visitors open your profile link. Share your URL below to start collecting traffic data.
          </p>
        </div>

        {username && (
          <div className="p-2.5 bg-zinc-950 border border-zinc-600 rounded-xl flex flex-col sm:flex-row items-center gap-2.5">
            <div className="flex-1 px-3 py-2 text-sm font-mono text-zinc-200 truncate w-full sm:w-auto text-center sm:text-left select-all">
              {profileUrl}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onCopy}
                className="flex-1 sm:flex-initial h-11 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
              <a
                href={`/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-semibold text-sm border border-zinc-500 inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                Preview
              </a>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-2">
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-700 space-y-1.5">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              Social bio
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Add your Branch link to Instagram, TikTok, and X bios to track profile visits.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-700 space-y-1.5">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-zinc-300 shrink-0" aria-hidden="true" />
              Direct sharing
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Drop the link in WhatsApp, newsletters, and email signatures for referral insights.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-700 space-y-1.5">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              UTM parameters
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Append <code className="text-zinc-100 font-mono">?utm_source=ig</code> to separate campaign traffic.
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onShowEmptyMetrics}
            className="min-h-11 px-4 rounded-xl text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Inspect empty metric panels <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
