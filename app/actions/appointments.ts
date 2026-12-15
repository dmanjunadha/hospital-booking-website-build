'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { bookingSchema, rescheduleSchema, reviewSchema } from '@/lib/validation'
import { normalizeTime } from '@/lib/slots'
import type { ActionResult } from '@/lib/types'

function friendlyDbError(error: { code?: string; message: string }) {
  if (error.code === '23505') return 'That time slot was just booked. Please choose another slot.'
  if (error.code === 'P0001') return error.message
  if (error.code === '42501') return 'You are not allowed to perform this action.'
  return 'Something went wrong. Please try again.'
}

export async function getBookedSlots(doctorId: string, date: string): Promise<string[]> {
  if (!/^[0-9a-f-]{36}$/i.test(doctorId) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return []
  const supabase = await createClient()
  const { data } = await supabase.rpc('get_booked_slots', { p_doctor_id: doctorId, p_date: date })
  return ((data ?? []) as unknown[]).map((row) =>
    normalizeTime(typeof row === 'string' ? row : String((row as Record<string, unknown>).get_booked_slots)),
  )
}

export async function bookAppointment(input: unknown): Promise<ActionResult & { id?: string }> {
  const parsed = bookingSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid booking' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Please log in to book an appointment.' }

  const { doctorId, date, timeSlot, reason } = parsed.data
  const { data, error } = await supabase
    .from('appointments')
    .insert({
      patient_id: user.id,
      doctor_id: doctorId,
      appointment_date: date,
      time_slot: normalizeTime(timeSlot),
      reason,
    })
    .select('id')
    .single()

  if (error) return { ok: false, error: friendlyDbError(error) }
  revalidatePath('/dashboard')
  return { ok: true, id: data.id }
}

export async function cancelAppointment(appointmentId: string): Promise<ActionResult> {
  if (!/^[0-9a-f-]{36}$/i.test(appointmentId)) return { ok: false, error: 'Invalid appointment' }
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Please log in.' }

  const { data, error } = await supabase
    .from('appointments')
    .update({ status: 'cancelled' })
    .eq('id', appointmentId)
    .eq('patient_id', user.id)
    .select('id')
  if (error) return { ok: false, error: friendlyDbError(error) }
  if (!data?.length) return { ok: false, error: 'Appointment not found.' }
  revalidatePath('/dashboard')
  return { ok: true }
}

export async function rescheduleAppointment(input: unknown): Promise<ActionResult> {
  const parsed = rescheduleSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid request' }
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Please log in.' }

  const { data, error } = await supabase
    .from('appointments')
    .update({ appointment_date: parsed.data.date, time_slot: normalizeTime(parsed.data.timeSlot) })
    .eq('id', parsed.data.appointmentId)
    .eq('patient_id', user.id)
    .in('status', ['pending', 'confirmed'])
    .select('id')
  if (error) return { ok: false, error: friendlyDbError(error) }
  if (!data?.length) return { ok: false, error: 'Appointment cannot be rescheduled.' }
  revalidatePath('/dashboard')
  return { ok: true }
}

export async function submitReview(input: unknown): Promise<ActionResult> {
  const parsed = reviewSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid review' }
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Please log in.' }

  const { data: appt } = await supabase
    .from('appointments')
    .select('doctor_id, status')
    .eq('id', parsed.data.appointmentId)
    .eq('patient_id', user.id)
    .maybeSingle()
  if (!appt || appt.status !== 'completed') return { ok: false, error: 'You can only review completed appointments.' }

  const { error } = await supabase.from('reviews').insert({
    appointment_id: parsed.data.appointmentId,
    patient_id: user.id,
    doctor_id: appt.doctor_id,
    rating: parsed.data.rating,
    comment: parsed.data.comment || null,
  })
  if (error) {
    if (error.code === '23505') return { ok: false, error: 'You already reviewed this appointment.' }
    return { ok: false, error: friendlyDbError(error) }
  }
  revalidatePath('/dashboard')
  revalidatePath(`/doctors/${appt.doctor_id}`)
  return { ok: true }
}
