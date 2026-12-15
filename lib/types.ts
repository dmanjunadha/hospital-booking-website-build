export type Role = 'patient' | 'doctor' | 'admin'
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export type Profile = {
  id: string
  email: string | null
  role: Role
  full_name: string | null
  phone: string | null
  gender: 'male' | 'female' | 'other' | null
  dob: string | null
  blood_group: string | null
  avatar_url: string | null
  medical_history: string | null
  created_at: string
}

export type Department = {
  id: string
  name: string
  description: string
  icon: string
}

export type Doctor = {
  id: string
  profile_id: string | null
  full_name: string
  avatar_url: string | null
  department_id: string
  specialization: string
  diseases_treated: string[]
  qualification: string
  experience_years: number
  fee: number
  bio: string
  rating: number
  review_count: number
  department?: Pick<Department, 'id' | 'name' | 'icon'> | null
}

export type Availability = {
  id: string
  doctor_id: string
  day_of_week: number
  start_time: string
  end_time: string
  slot_duration_minutes: number
}

export type Appointment = {
  id: string
  patient_id: string
  doctor_id: string
  appointment_date: string
  time_slot: string
  reason: string
  status: AppointmentStatus
  created_at: string
}

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string }
