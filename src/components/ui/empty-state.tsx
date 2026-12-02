import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-10 px-4', className)}>
      <div className="w-12 h-12 rounded-xl bg-zinc-950 border border-zinc-600 flex items-center justify-center mb-4" aria-hidden="true">
        {icon || <Inbox className="w-6 h-6 text-zinc-300" />}
      </div>
      <p className="text-base font-semibold text-zinc-200 mb-1 text-center">{title}</p>
      {description && (
        <p className="text-sm text-zinc-300 text-center max-w-[300px] mb-4 leading-relaxed">{description}</p>
      )}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="min-h-11 px-4 rounded-xl bg-zinc-950 border border-zinc-500 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
