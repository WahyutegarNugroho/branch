'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

interface CalendarPickerProps {
  selected: Date | null
  onSelect: (date: Date) => void
  minDate?: Date
}

export function CalendarPicker({ selected, onSelect, minDate }: CalendarPickerProps) {
  const today = new Date()
  const [viewMonth, setViewMonth] = useState(selected?.getMonth() ?? today.getMonth())
  const [viewYear, setViewYear] = useState(selected?.getFullYear() ?? today.getFullYear())

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay()

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const isDisabled = (day: number) => {
    if (!minDate) return false
    const date = new Date(viewYear, viewMonth, day)
    date.setHours(23, 59, 59, 999)
    return date < minDate
  }

  const isSelected = (day: number) => {
    if (!selected) return false
    return (
      selected.getDate() === day &&
      selected.getMonth() === viewMonth &&
      selected.getFullYear() === viewYear
    )
  }

  const isToday = (day: number) => {
    return (
      today.getDate() === day &&
      today.getMonth() === viewMonth &&
      today.getFullYear() === viewYear
    )
  }

  const cells: (number | null)[] = []
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null)
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d)
  }

  return (
    <div className="select-none">
      {/* Month/Year header with navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          className="w-11 h-11 rounded-xl border border-zinc-600 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="text-sm font-semibold text-white">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          className="w-11 h-11 rounded-xl border border-zinc-600 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-xs text-zinc-300 font-medium text-center h-8 flex items-center justify-center">
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) {
            return <div key={`empty-${i}`} className="h-11" />
          }
          const disabled = isDisabled(day)
          const selectedDay = isSelected(day)
          const todayDay = isToday(day)
          const fullDateLabel = new Date(viewYear, viewMonth, day).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })

          return (
            <button
              type="button"
              key={day}
              disabled={disabled}
              aria-label={fullDateLabel}
              aria-pressed={selectedDay}
              aria-current={todayDay ? 'date' : undefined}
              onClick={() => onSelect(new Date(viewYear, viewMonth, day))}
              className={`h-11 w-full rounded-lg text-sm font-medium transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400
                ${disabled ? 'text-zinc-600 cursor-not-allowed' : 'hover:bg-zinc-800 cursor-pointer'}
                ${selectedDay ? 'bg-white text-zinc-950 font-semibold shadow-sm hover:bg-zinc-200' : ''}
                ${todayDay && !selectedDay ? 'border border-emerald-400 text-emerald-300' : ''}
                ${!selectedDay && !todayDay && !disabled ? 'text-zinc-200' : ''}
              `}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}
