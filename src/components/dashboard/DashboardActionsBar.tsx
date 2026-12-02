'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Loader2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { createLink } from '@/app/actions/link-actions'
import { Button } from '@/components/ui/button'

type CreatableType = 'link' | 'carousel' | 'header'

export function DashboardActionsBar() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [pendingType, setPendingType] = useState<CreatableType | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function handleCreate(type: CreatableType) {
    if (isPending) return
    setErrorMessage(null)
    setPendingType(type)

    startTransition(async () => {
      const res = await createLink(type)
      if (res?.error) {
        setErrorMessage(res.error)
        toast.error(res.error)
      } else {
        const label =
          type === 'header'
            ? 'Header section added'
            : type === 'carousel'
            ? 'Carousel added'
            : 'New link added'
        toast.success(label)
        router.refresh()
      }
      setPendingType(null)
    })
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Button
          type="button"
          disabled={isPending}
          aria-busy={pendingType === 'link'}
          onClick={() => handleCreate('link')}
          className="w-full h-11 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-sm sm:text-base border border-white focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
        >
          {pendingType === 'link' ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Adding link...</span>
            </>
          ) : (
            <>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              <span>Add New Link</span>
            </>
          )}
        </Button>

        <Button
          type="button"
          disabled={isPending}
          aria-busy={pendingType === 'carousel'}
          onClick={() => handleCreate('carousel')}
          className="w-full h-11 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-semibold text-sm sm:text-base border border-zinc-500 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
        >
          {pendingType === 'carousel' ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Adding carousel...</span>
            </>
          ) : (
            <>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              <span>Add Carousel</span>
            </>
          )}
        </Button>

        <Button
          type="button"
          disabled={isPending}
          aria-busy={pendingType === 'header'}
          onClick={() => handleCreate('header')}
          className="w-full h-11 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-semibold text-sm sm:text-base border border-zinc-500 focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
        >
          {pendingType === 'header' ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Adding header...</span>
            </>
          ) : (
            <>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              <span>Add Header Section</span>
            </>
          )}
        </Button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl bg-red-950/60 border border-red-500/60 px-4 py-3 text-sm text-red-200"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-xs font-semibold text-red-200 hover:text-white underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  )
}
