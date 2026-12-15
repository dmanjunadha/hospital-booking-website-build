'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { profileSchema } from '@/lib/validation'
import type { ActionResult } from '@/lib/types'

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid profile' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Please log in.' }

  const v = parsed.data
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: v.full_name,
      phone: v.phone || null,
      gender: v.gender || null,
      dob: v.dob || null,
      blood_group: v.blood_group || null,
      medical_history: v.medical_history || null,
    })
    .eq('id', user.id)

  if (error) return { ok: false, error: 'Could not save your profile. Please try again.' }
  revalidatePath('/dashboard', 'layout')
  return { ok: true }
}
