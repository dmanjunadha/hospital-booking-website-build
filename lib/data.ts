import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { Availability, Department, Doctor } from '@/lib/types'

const DOCTOR_SELECT = '*, department:departments(id, name, icon)'

export async function getDepartments(): Promise<Department[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('departments').select('id, name, description, icon').order('name')
  return (data ?? []) as Department[]
}

export async function getDepartmentDoctorCounts(): Promise<Record<string, number>> {
  const supabase = await createClient()
  const { data } = await supabase.from('doctors').select('department_id')
  const counts: Record<string, number> = {}
  for (const row of data ?? []) counts[row.department_id] = (counts[row.department_id] ?? 0) + 1
  return counts
}

export type DoctorFilters = {
  q?: string
  department?: string
  specialization?: string
  day?: string
  minRating?: string
}

export async function getDoctors(filters: DoctorFilters = {}): Promise<Doctor[]> {
  const supabase = await createClient()
  let query = supabase.from('doctors').select(DOCTOR_SELECT).order('rating', { ascending: false })

  if (filters.department) query = query.eq('department_id', filters.department)
  if (filters.specialization) query = query.eq('specialization', filters.specialization)
  const minRating = Number(filters.minRating)
  if (Number.isFinite(minRating) && minRating > 0) query = query.gte('rating', minRating)

  const { data } = await query
  let doctors = (data ?? []) as Doctor[]

  const q = filters.q?.trim().toLowerCase()
  if (q) {
    doctors = doctors.filter(
      (d) =>
        d.full_name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        d.department?.name.toLowerCase().includes(q) ||
        d.diseases_treated.some((x) => x.toLowerCase().includes(q)),
    )
  }

  const day = Number(filters.day)
  if (filters.day !== undefined && filters.day !== '' && Number.isInteger(day) && day >= 0 && day <= 6) {
    const { data: avail } = await supabase.from('doctor_availability').select('doctor_id').eq('day_of_week', day)
    const available = new Set((avail ?? []).map((a) => a.doctor_id))
    doctors = doctors.filter((d) => available.has(d.id))
  }

  return doctors
}

export async function getSpecializations(): Promise<string[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('doctors').select('specialization')
  return [...new Set((data ?? []).map((d) => d.specialization as string))].sort()
}

export async function getDoctor(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null
  const supabase = await createClient()
  const [{ data: doctor }, { data: availability }, { data: reviews }] = await Promise.all([
    supabase.from('doctors').select(DOCTOR_SELECT).eq('id', id).maybeSingle(),
    supabase.from('doctor_availability').select('*').eq('doctor_id', id).order('day_of_week'),
    supabase
      .from('doctor_reviews_public')
      .select('id, rating, comment, created_at, reviewer_name')
      .eq('doctor_id', id)
      .order('created_at', { ascending: false })
      .limit(20),
  ])
  if (!doctor) return null
  return {
    doctor: doctor as Doctor,
    availability: (availability ?? []) as Availability[],
    reviews: (reviews ?? []) as { id: string; rating: number; comment: string | null; created_at: string; reviewer_name: string }[],
  }
}

export async function getAllAvailability(): Promise<Availability[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('doctor_availability').select('*')
  return (data ?? []) as Availability[]
}
