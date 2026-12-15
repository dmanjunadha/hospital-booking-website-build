'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { departmentSchema, doctorSchema, statusSchema } from '@/lib/validation'
import type { ActionResult } from '@/lib/types'

async function requireAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { supabase, ok: false as const }
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return { supabase, ok: data?.role === 'admin' }
}

const NOT_ADMIN: ActionResult = { ok: false, error: 'Admin access required.' }

function revalidateAll() {
  revalidatePath('/admin')
  revalidatePath('/departments')
  revalidatePath('/doctors')
  revalidatePath('/')
}

export async function saveDepartment(input: unknown): Promise<ActionResult> {
  const parsed = departmentSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid department' }
  const { supabase, ok } = await requireAdmin()
  if (!ok) return NOT_ADMIN

  const { id, ...values } = parsed.data
  const { error } = id
    ? await supabase.from('departments').update(values).eq('id', id)
    : await supabase.from('departments').insert(values)
  if (error) return { ok: false, error: error.code === '23505' ? 'A department with that name already exists.' : 'Could not save department.' }
  revalidateAll()
  return { ok: true }
}

export async function deleteDepartment(id: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: 'Invalid id' }
  const { supabase, ok } = await requireAdmin()
  if (!ok) return NOT_ADMIN
  const { error } = await supabase.from('departments').delete().eq('id', id)
  if (error) {
    return {
      ok: false,
      error: error.code === '23503' ? 'Move or delete this department’s doctors first.' : 'Could not delete department.',
    }
  }
  revalidateAll()
  return { ok: true }
}

export async function saveDoctor(input: unknown): Promise<ActionResult> {
  const parsed = doctorSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid doctor' }
  const { supabase, ok } = await requireAdmin()
  if (!ok) return NOT_ADMIN

  const { id, diseases_treated, ...rest } = parsed.data
  const values = {
    ...rest,
    diseases_treated: diseases_treated
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 30),
  }
  const { error } = id
    ? await supabase.from('doctors').update(values).eq('id', id)
    : await supabase.from('doctors').insert(values)
  if (error) return { ok: false, error: 'Could not save doctor.' }
  revalidateAll()
  return { ok: true }
}

export async function deleteDoctor(id: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: 'Invalid id' }
  const { supabase, ok } = await requireAdmin()
  if (!ok) return NOT_ADMIN
  const { error } = await supabase.from('doctors').delete().eq('id', id)
  if (error) {
    return {
      ok: false,
      error: error.code === '23503' ? 'This doctor has appointments and cannot be deleted.' : 'Could not delete doctor.',
    }
  }
  revalidateAll()
  return { ok: true }
}

export async function linkDoctorAccount(doctorId: string, email: string): Promise<ActionResult> {
  const parsed = z.object({ doctorId: z.string().uuid(), email: z.string().trim().email() }).safeParse({ doctorId, email })
  if (!parsed.success) return { ok: false, error: 'Enter a valid email.' }
  const { supabase, ok } = await requireAdmin()
  if (!ok) return NOT_ADMIN
  const { error } = await supabase.rpc('admin_link_doctor_account', {
    p_doctor_id: parsed.data.doctorId,
    p_email: parsed.data.email,
  })
  if (error) return { ok: false, error: error.code === 'P0001' ? error.message : 'Could not link account.' }
  revalidateAll()
  return { ok: true, message: 'Account linked. That user now has doctor access.' }
}

export async function adminUpdateAppointmentStatus(appointmentId: string, status: unknown): Promise<ActionResult> {
  const parsedStatus = statusSchema.safeParse(status)
  if (!parsedStatus.success || !z.string().uuid().safeParse(appointmentId).success) return { ok: false, error: 'Invalid request' }
  const { supabase, ok } = await requireAdmin()
  if (!ok) return NOT_ADMIN
  const { error } = await supabase.from('appointments').update({ status: parsedStatus.data }).eq('id', appointmentId)
  if (error) return { ok: false, error: 'Could not update appointment.' }
  revalidatePath('/admin')
  return { ok: true }
}

export async function adminDeleteAppointment(appointmentId: string): Promise<ActionResult> {
  if (!z.string().uuid().safeParse(appointmentId).success) return { ok: false, error: 'Invalid id' }
  const { supabase, ok } = await requireAdmin()
  if (!ok) return NOT_ADMIN
  const { error } = await supabase.from('appointments').delete().eq('id', appointmentId)
  if (error) return { ok: false, error: 'Could not delete appointment.' }
  revalidatePath('/admin')
  return { ok: true }
}
