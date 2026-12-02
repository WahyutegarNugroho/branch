'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RefreshCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Dashboard error:', error)
  }, [error])

  return (
    <div
      role="alert"
      className="rounded-2xl bg-zinc-900 border border-red-500/40 p-6 sm:p-8 text-center flex flex-col items-center max-w-md mx-auto my-8"
    >
      <div className="w-12 h-12 rounded-xl bg-red-500/15 border border-red-500/40 flex items-center justify-center mb-4">
        <AlertTriangle className="w-6 h-6 text-red-400" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2 font-heading">
        Unable to load dashboard
      </h2>
      <p className="text-sm text-zinc-300 mb-6 leading-relaxed">
        There was a problem loading your links and profile settings. Try reloading or return to the home page.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 w-full">
        <Button
          type="button"
          onClick={() => reset()}
          className="flex-1 h-11 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-semibold text-sm cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <RefreshCcw className="w-4 h-4 mr-2" aria-hidden="true" />
          Try again
        </Button>
        <Link
          href="/"
          className="flex-1 h-11 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-500 text-zinc-100 font-semibold text-sm inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          Back to home
        </Link>
      </div>
    </div>
  )
}
