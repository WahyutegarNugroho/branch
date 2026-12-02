'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { EmptyState } from '@/components/ui/empty-state'

interface ChartData {
  name: string
  views: number
  clicks: number
}

interface AnalyticsChartProps {
  data: ChartData[]
  onResetFilter?: () => void
}

export function AnalyticsChart({ data, onResetFilter }: AnalyticsChartProps) {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No daily activity in this range"
        description="Page views and link clicks will populate here once visitors open your profile."
        action={
          onResetFilter
            ? { label: 'Reset to last 7 days', onClick: onResetFilter }
            : undefined
        }
        className="h-[300px]"
      />
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" aria-hidden="true" />
          Profile Views
        </span>
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="w-3 h-3 rounded-sm bg-zinc-200 inline-block" aria-hidden="true" />
          Link Clicks
        </span>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 12,
              right: 8,
              left: -16,
              bottom: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#d4d4d8', fontSize: 12 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              tick={{ fill: '#d4d4d8', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #52525b',
                backgroundColor: '#09090b',
                color: '#f4f4f5',
                fontSize: '12px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.4)',
              }}
            />
            <Bar dataKey="views" name="Views" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="clicks" name="Clicks" fill="#e4e4e7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
