'use client'

import React, { useState } from 'react'
import { BarChart3 } from 'lucide-react'

const CHART_DATA = [
  { day: 'Mon', views: 4210, clicks: 1250 },
  { day: 'Tue', views: 5890, clicks: 1780 },
  { day: 'Wed', views: 6120, clicks: 1940 },
  { day: 'Thu', views: 7430, clicks: 2310 },
  { day: 'Fri', views: 8920, clicks: 2840 },
  { day: 'Sat', views: 11400, clicks: 3620 },
  { day: 'Sun', views: 12480, clicks: 3950 },
] as const

const SVG_WIDTH = 700
const SVG_HEIGHT = 160
const MAX_VIEWS = 14000

function getPointCoords(index: number, views: number) {
  const x = 50 + index * 100
  const y = 140 - (views / MAX_VIEWS) * 120
  return { x, y }
}

const POINTS = CHART_DATA.map((d, i) => ({
  ...d,
  ...getPointCoords(i, d.views),
}))

const LINE_PATH = POINTS.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x},${p.y.toFixed(1)}`).join(' ')
const AREA_PATH = `${LINE_PATH} L ${POINTS[POINTS.length - 1].x},150 L ${POINTS[0].x},150 Z`

export function AnalyticsShowcaseCard() {
  const [selectedIndex, setSelectedIndex] = useState(6)
  const activeStat = POINTS[selectedIndex]

  return (
    <div className="rounded-2xl bg-zinc-900 border border-white/[0.12] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <BarChart3 className="w-4 h-4" aria-hidden="true" />
            <span>Real-Time Analytics</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white mt-2 font-heading">
            See what your audience clicks, without tracking cookies
          </h3>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-950 border border-zinc-600 text-xs font-mono text-zinc-300">
          Sample Data
        </span>
      </div>

      {/* Chart Visualizer */}
      <div className="rounded-xl bg-zinc-950 border border-white/[0.1] p-5 mb-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <span className="text-sm text-zinc-300 font-medium">Selected Day ({activeStat.day})</span>
            <div className="flex flex-wrap items-baseline gap-3 mt-1">
              <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums font-heading">
                {activeStat.views.toLocaleString('en-US')} views
              </span>
              <span className="text-sm text-emerald-400 font-semibold tabular-nums">
                {activeStat.clicks.toLocaleString('en-US')} clicks ({((activeStat.clicks / activeStat.views) * 100).toFixed(1)}% CTR)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>Views</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-zinc-400" aria-hidden="true" />
              <span>Clicks</span>
            </span>
          </div>
        </div>

        {/* SVG Area Chart derived directly from CHART_DATA */}
        <div className="w-full h-40 relative">
          <svg
            className="w-full h-full overflow-visible"
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d={AREA_PATH} fill="#10b981" fillOpacity="0.12" />
            <path d={LINE_PATH} fill="none" stroke="#10b981" strokeWidth="2.5" />
          </svg>

          {/* 44x44px accessible point buttons */}
          <div className="absolute inset-0 pointer-events-none">
            {POINTS.map((d, index) => {
              const left = `${(d.x / SVG_WIDTH) * 100}%`
              const top = `${(d.y / SVG_HEIGHT) * 100}%`
              const isSelected = selectedIndex === index

              return (
                <button
                  key={d.day}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedIndex(index)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  aria-label={`Select ${d.day}: ${d.views.toLocaleString('en-US')} views, ${d.clicks.toLocaleString('en-US')} clicks`}
                  style={{ left, top }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto w-11 h-11 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 group cursor-pointer flex items-center justify-center"
                >
                  <span
                    className={`block rounded-full aspect-square shrink-0 transition-transform ${
                      isSelected
                        ? 'w-4 h-4 bg-emerald-400 border-2 border-white ring-4 ring-zinc-950'
                        : 'w-2.5 h-2.5 bg-emerald-400 ring-2 ring-zinc-950 group-hover:scale-125 group-hover:bg-white'
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </div>

        {/* Day labels aligned under each data point */}
        <div className="relative w-full h-11 mt-2 text-xs font-mono text-zinc-300">
          {POINTS.map((d, i) => {
            const left = `${(d.x / SVG_WIDTH) * 100}%`
            const isSelected = selectedIndex === i

            return (
              <button
                key={d.day}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(i)}
                style={{ left }}
                className={`absolute -translate-x-1/2 min-h-11 min-w-11 px-2 flex items-center justify-center rounded-lg hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${
                  isSelected ? 'text-emerald-400 font-bold' : ''
                }`}
              >
                {d.day}
              </button>
            )
          })}
        </div>
      </div>

      {/* Dense bordered metrics row (instead of floating mini-cards) */}
      <div className="rounded-xl bg-zinc-950 border border-white/[0.1] grid grid-cols-2 md:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.1]">
        <div className="p-4">
          <p className="text-sm text-zinc-400">Sample Top Referrer</p>
          <p className="text-base font-bold text-white mt-1 tabular-nums">Instagram (48%)</p>
        </div>
        <div className="p-4">
          <p className="text-sm text-zinc-400">Sample Device Share</p>
          <p className="text-base font-bold text-white mt-1 tabular-nums">84% Mobile</p>
        </div>
        <div className="p-4">
          <p className="text-sm text-zinc-400">Sample Avg. CTR</p>
          <p className="text-base font-bold text-emerald-400 mt-1 tabular-nums">31.4%</p>
        </div>
        <div className="p-4">
          <p className="text-sm text-zinc-400">UTM Parameters</p>
          <p className="text-base font-bold text-white mt-1 font-mono">Automated</p>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/[0.1] flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-300">
        <span>First-party statistics stored on our servers. No third-party tracking scripts.</span>
        <span className="text-emerald-400 font-medium">Export raw CSV data anytime from your dashboard</span>
      </div>
    </div>
  )
}
