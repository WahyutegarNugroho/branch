'use client'

import { Clock } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { DateTimePicker } from './DateTimePicker'

export function LinkScheduleSettings({
  linkId,
  scheduleEnabled,
  setScheduleEnabled,
  validFrom,
  setValidFrom,
  validUntil,
  setValidUntil
}: {
  linkId: string
  scheduleEnabled: boolean
  setScheduleEnabled: (val: boolean) => void
  validFrom: string
  setValidFrom: (val: string) => void
  validUntil: string
  setValidUntil: (val: string) => void
}) {
  const toggleId = `schedule_enabled_${linkId}`

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={toggleId} className="text-sm font-semibold text-white flex items-center gap-2 cursor-pointer">
          <Clock className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>Schedule Link</span>
        </label>
        <Switch
          id={toggleId}
          checked={scheduleEnabled}
          onCheckedChange={setScheduleEnabled}
          className="data-checked:bg-emerald-500 data-unchecked:bg-zinc-700 border-zinc-500"
        />
      </div>

      {scheduleEnabled && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-300 font-semibold uppercase tracking-wider block">Show From</span>
            <input type="hidden" name="valid_from" value={validFrom} />
            <DateTimePicker
              value={validFrom}
              onChange={setValidFrom}
              placeholder="When to show?"
              ariaLabel="Show link starting date and time"
              minDate={new Date()}
            />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-300 font-semibold uppercase tracking-wider block">Hide After</span>
            <input type="hidden" name="valid_until" value={validUntil} />
            <DateTimePicker
              value={validUntil}
              onChange={setValidUntil}
              placeholder="When to hide?"
              ariaLabel="Hide link after date and time"
              minDate={validFrom ? new Date(validFrom) : new Date()}
            />
          </div>
        </div>
      )}
      {!scheduleEnabled && (
        <>
          <input type="hidden" name="valid_from" value="" />
          <input type="hidden" name="valid_until" value="" />
        </>
      )}
    </div>
  )
}
