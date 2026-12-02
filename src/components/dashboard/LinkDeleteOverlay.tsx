'use client'

import { Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function LinkDeleteOverlay({
  title,
  isHeader,
  loading,
  onCancel,
  onConfirm,
}: {
  title: string
  isHeader: boolean
  loading: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <div
      role="alertdialog"
      aria-label={isHeader ? 'Confirm delete header' : 'Confirm delete link'}
      className="absolute inset-0 z-30 bg-zinc-950 rounded-2xl border border-red-500/60 flex flex-wrap items-center justify-between gap-3 px-4 py-3 font-sans"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center border border-red-500/40 shrink-0" aria-hidden="true">
          <Trash2 className="w-5 h-5 text-red-400" />
        </div>
        <div className="min-w-0 text-left">
          <p className="text-white font-bold text-sm leading-snug">
            {isHeader ? 'Delete Header?' : 'Delete Link?'}
          </p>
          <p className="text-zinc-300 text-xs truncate max-w-[200px] sm:max-w-md mt-0.5">
            Delete <span className="text-red-300 font-semibold">&ldquo;{title}&rdquo;</span> permanently?
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="rounded-xl text-zinc-200 hover:text-white bg-zinc-900 border-zinc-500 hover:bg-zinc-800 text-sm font-semibold h-11 px-4 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={onConfirm}
          className="rounded-xl bg-red-700 hover:bg-red-600 text-white text-sm font-bold h-11 px-4 border border-red-500 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-1.5" aria-hidden="true" />
              <span>Deleting...</span>
            </>
          ) : (
            'Delete'
          )}
        </Button>
      </div>
    </div>
  )
}
