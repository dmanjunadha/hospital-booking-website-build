'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { mutate } from 'swr'
import { CalendarCheck, Loader2 } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { SlotPicker } from '@/components/booking/slot-picker'
import { bookAppointment } from '@/app/actions/appointments'
import { bookingSchema, type BookingValues } from '@/lib/validation'
import { formatDate, formatTime } from '@/lib/slots'
import type { Availability, Doctor } from '@/lib/types'
import { cn } from '@/lib/utils'

export function BookingWidget({
  doctor,
  availability,
  isLoggedIn,
  canBook = true,
}: {
  doctor: Doctor
  availability: Availability[]
  isLoggedIn: boolean
  canBook?: boolean
}) {
  const router = useRouter()
  const [date, setDate] = useState<string | null>(null)
  const [slot, setSlot] = useState<string | null>(null)

  const form = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { doctorId: doctor.id, date: '', timeSlot: '', reason: '' },
  })
  const { errors, isSubmitting } = form.formState

  async function onSubmit(values: BookingValues) {
    const result = await bookAppointment(values)
    if (!result.ok) {
      toast.error(result.error)
      mutate(['booked', doctor.id, values.date])
      return
    }
    toast.success(`Appointment requested for ${formatDate(values.date)} at ${formatTime(values.timeSlot)}`)
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-6"
    >
      <SlotPicker
        doctorId={doctor.id}
        availability={availability}
        date={date}
        slot={slot}
        onDateChange={(d) => {
          setDate(d)
          form.setValue('date', d ?? '')
        }}
        onSlotChange={(s) => {
          setSlot(s)
          form.setValue('timeSlot', s ?? '', { shouldValidate: !!s })
        }}
      />
      {(errors.date || errors.timeSlot) && (
        <p className="text-sm text-destructive" role="alert">
          Please choose a date and an available time slot.
        </p>
      )}

      <Field data-invalid={!!errors.reason}>
        <FieldLabel htmlFor="reason">Reason for visit / symptoms</FieldLabel>
        <Textarea
          id="reason"
          rows={3}
          placeholder="e.g. Recurring headaches for two weeks, worse in the morning"
          aria-invalid={!!errors.reason}
          {...form.register('reason')}
        />
        <FieldDescription>Only your doctor and hospital staff can see this.</FieldDescription>
        <FieldError errors={[errors.reason]} />
      </Field>

      <div className="flex flex-col gap-3 rounded-xl bg-muted/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm">
          <p className="font-medium">
            {date && slot ? `${formatDate(date)} · ${formatTime(slot)}` : 'No time selected'}
          </p>
          <p className="text-muted-foreground">Consultation fee ${Number(doctor.fee).toFixed(0)}, paid at the hospital</p>
        </div>
        {isLoggedIn ? (
          <Button type="submit" size="lg" disabled={isSubmitting || !canBook}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : <CalendarCheck aria-hidden="true" />}
            Confirm booking
          </Button>
        ) : (
          <Link
            href={`/auth/login?next=${encodeURIComponent(`/book?doctor=${doctor.id}`)}`}
            className={cn(buttonVariants({ size: 'lg' }))}
          >
            Log in to book
          </Link>
        )}
      </div>
      {!canBook && isLoggedIn && (
        <p className="text-sm text-muted-foreground">Bookings are made from patient accounts.</p>
      )}
    </form>
  )
}
