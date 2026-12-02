'use client'

import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface SelectableItem {
  val: string
  label: string
  icon?: LucideIcon
  preview?: string
  previewClass?: string
}

interface SelectableGridProps {
  items: SelectableItem[]
  value: string
  onChange: (val: string) => void
  columns?: 2 | 3 | 4
  itemHeight?: 'sm' | 'md' | 'lg'
  name?: string
  ariaLabel?: string
}

const heightClasses = {
  sm: 'min-h-11 py-2 px-2',
  md: 'min-h-12 py-2.5 px-3',
  lg: 'min-h-16 py-2.5 px-2.5',
}

const gridCols = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
}

const iconSizes = {
  sm: 'w-4 h-4',
  md: 'w-4 h-4',
  lg: 'w-[18px] h-[18px]',
}

export function SelectableGrid({
  items,
  value,
  onChange,
  columns = 4,
  itemHeight = 'md',
  name,
  ariaLabel,
}: SelectableGridProps) {
  return (
    <div role="group" aria-label={ariaLabel} className={cn('grid gap-2', gridCols[columns])}>
      {items.map((item) => {
        const Icon = item.icon
        const isSelected = value === item.val
        return (
          <button
            key={item.val}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(item.val)}
            className={cn(
              'flex items-center justify-center rounded-xl border-2 cursor-pointer transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
              heightClasses[itemHeight],
              isSelected
                ? 'border-white bg-zinc-800 text-white font-semibold'
                : 'border-zinc-500 bg-zinc-900 text-zinc-200 hover:border-zinc-300 hover:text-white',
            )}
          >
            {Icon ? (
              <div className={cn('flex items-center justify-center', itemHeight === 'lg' ? 'flex-col' : 'gap-1.5')}>
                <Icon className={cn('shrink-0', iconSizes[itemHeight])} aria-hidden="true" />
                {itemHeight === 'lg' ? (
                  <span className="text-xs text-zinc-300 mt-1 font-sans">{item.label}</span>
                ) : (
                  <span className="sr-only">{item.label}</span>
                )}
              </div>
            ) : item.preview !== undefined ? (
              <div className="flex flex-col items-center justify-center">
                <span className={cn('text-base font-bold', item.previewClass)}>{item.preview}</span>
                <span className="text-xs text-zinc-300 mt-0.5 font-sans">{item.label}</span>
              </div>
            ) : (
              <span className={cn('leading-tight', itemHeight === 'lg' ? 'text-base' : 'text-xs sm:text-sm')}>
                {item.label}
              </span>
            )}
          </button>
        )
      })}
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  )
}
