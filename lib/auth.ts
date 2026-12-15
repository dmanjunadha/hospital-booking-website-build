import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Profile, Role } from '@/lib/types'

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  return (data as Profile | null) ?? null
})

export async function requireRole(roles: Role[], next = '/') {
  const profile = await getCurrentProfile()
  if (!profile) redirect(`/auth/login?next=${encodeURIComponent(next)}`)
  if (!roles.includes(profile.role)) redirect(homeForRole(profile.role))
  return profile
}

export function homeForRole(role: Role) {
  if (role === 'admin') return '/admin'
  if (role === 'doctor') return '/doctor-portal'
  return '/dashboard'
}
