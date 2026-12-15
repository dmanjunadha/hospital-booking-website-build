'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { availabilitySchema, statusSchema } from '@/lib/validation'
import { normalizeTime } from '@/lib/slots'
import type { ActionResult } from '@/lib/types'

async function getOwnDoctorId() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { supabase, doctorId: null }
  const { data } = await supabase.from('doctors').select('id').eq('profile_id', user.id).maybeSingle()
  return { supabase, doctorId: (data?.id as string | undefined) ?? null }
}

export async function updateAppointmentStatusAsDoctor(appointmentId: string, status: unknown): Promise<ActionResult> {
  const parsedStatus = statusSchema.safeParse(status)
  if (!parsedStatus.success || !/^[0-9a-f-]{36}$/i.test(appointmentId)) return { ok: false, error: 'Invalid request' }

  const { supabase, doctorId } = await getOwnDoctorId()
  if (!doctorId) return { ok: false, error: 'Your account is not linked to a doctor profile.' }

  const { data, error } = await supabase
    .from('appointments')
    .update({ status: parsedStatus.data })
    .eq('id', appointmentId)
    .eq('doctor_id', doctorId)
    .select('id')
  if (error) return { ok: false, error: error.code === 'P0001' ? error.message : 'Could not update appointment.' }
  if (!data?.length) return { ok: false, error: 'Appointment not found.' }
  revalidatePath('/doctor-portal')
  return { ok: true }
}

export async function saveAvailability(input: unknown): Promise<ActionResult> {
  const parsed = availabilitySchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid schedule' }

  const { supabase, doctorId } = await getOwnDoctorId()
  if (!doctorId) return { ok: false, error: 'Your account is not linked to a doctor profile.' }

  const enabled = parsed.data.days.filter((d) => d.enabled)
  const disabledDays = parsed.data.days.filter((d) => !d.enabled).map((d) => d.day_of_week)

  if (disabledDays.length) {
    const { error } = await supabase
      .from('doctor_availability')
      .delete()
      .eq('doctor_id', doctorId)
      .in('day_of_week', disabledDays)
    if (error) return { ok: false, error: 'Could not update schedule.' }
  }

  if (enabled.length) {
    const { error } = await supabase.from('doctor_availability').upsert(
      enabled.map((d) => ({
        doctor_id: doctorId,
        day_of_week: d.day_of_week,
        start_time: normalizeTime(d.start_time),
        end_time: normalizeTime(d.end_time),
        slot_duration_minutes: d.slot_duration_minutes,
      })),
      { onConflict: 'doctor_id,day_of_week' },
    )
    if (error) return { ok: false, error: 'Could not update schedule.' }
  }

  revalidatePath('/doctor-portal')
  revalidatePath(`/doctors/${doctorId}`)
  return { ok: true }
}
