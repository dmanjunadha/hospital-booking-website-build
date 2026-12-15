'use client'

import useSWR from 'swr'
import { addDays, startOfDay } from 'date-fns'
import { CalendarX } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { getBookedSlots } from '@/app/actions/appointments'
import { formatTime, parseDateOnly, slotsForDate, toDateOnly } from '@/lib/slots'
import type { Availability } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
  doctorId: string
  availability: Availability[]
  date: string | null
  slot: string | null
  onDateChange: (date: string | null) => void
  onSlotChange: (slot: string | null) => void
  excludeSlot?: { date: string; slot: string }
}

export function SlotPicker({ doctorId, availability, date, slot, onDateChange, onSlotChange, excludeSlot }: Props) {
  const availableDays = new Set(availability.map((a) => a.day_of_week))
  const today = startOfDay(new Date())
  const maxDate = addDays(today, 60)

  const { data: booked, isLoading } = useSWR(date ? ['booked', doctorId, date] : null, () => getBookedSlots(doctorId, date!), {
    refreshInterval: 15000,
  })

  const slots = date ? slotsForDate(availability, date) : []
  const bookedSet = new Set(
    (booked ?? []).filter((s) => !(excludeSlot && excludeSlot.date === date && excludeSlot.slot.slice(0, 8) === s)),
  )

  if (availability.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        <CalendarX aria-hidden="true" className="size-6" />
        This doctor has not published a schedule yet.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 md:flex-row">
      <Calendar
        mode="single"
        selected={date ? parseDateOnly(date) : undefined}
        onSelect={(d) => {
          onDateChange(d ? toDateOnly(d) : null)
          onSlotChange(null)
        }}
        disabled={[{ before: today }, { after: maxDate }, (d: Date) => !availableDays.has(d.getDay())]}
        className="rounded-xl border"
      />
      <div className="flex flex-1 flex-col gap-3">
        <p className="text-sm font-medium">{date ? 'Available times' : 'Pick a date to see open times'}</p>
        {date && isLoading && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-9 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        )}
        {date && !isLoading && slots.length === 0 && (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            No remaining slots on this day. Try another date.
          </p>
        )}
        {date && !isLoading && slots.length > 0 && (
          <div role="radiogroup" aria-label="Time slots" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((s) => {
              const taken = bookedSet.has(s)
              const selected = slot === s
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={taken}
                  onClick={() => onSlotChange(s)}
                  className={cn(
                    'h-9 rounded-lg border text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    selected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-background hover:border-primary/60 hover:bg-accent/50',
                    taken && 'cursor-not-allowed bg-muted text-muted-foreground line-through opacity-60 hover:bg-muted',
                  )}
                >
                  {formatTime(s)}
                  {taken && <span className="sr-only"> (booked)</span>}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
