import { z } from 'zod'

const uuid = z.string().uuid('Invalid id')
const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date')
const timeOnly = z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Invalid time')

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name').max(100),
    email: z.string().trim().email('Enter a valid email'),
    password: z.string().min(8, 'Use at least 8 characters').max(72),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export const bookingSchema = z.object({
  doctorId: uuid,
  date: dateOnly,
  timeSlot: timeOnly,
  reason: z.string().trim().min(3, 'Please describe your symptoms (min 3 characters)').max(1000),
})

export const rescheduleSchema = z.object({
  appointmentId: uuid,
  date: dateOnly,
  timeSlot: timeOnly,
})

export const reviewSchema = z.object({
  appointmentId: uuid,
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
})

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name').max(100),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[+\d\s()-]*$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('')),
  gender: z.enum(['male', 'female', 'other']).optional().or(z.literal('')),
  dob: dateOnly.optional().or(z.literal('')),
  blood_group: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional().or(z.literal('')),
  medical_history: z.string().trim().max(2000).optional().or(z.literal('')),
})

export const availabilityDaySchema = z
  .object({
    day_of_week: z.number().int().min(0).max(6),
    enabled: z.boolean(),
    start_time: timeOnly,
    end_time: timeOnly,
    slot_duration_minutes: z.number().int().min(10).max(120),
  })
  .refine((d) => !d.enabled || d.end_time > d.start_time, {
    path: ['end_time'],
    message: 'End time must be after start time',
  })

export const availabilitySchema = z.object({
  days: z.array(availabilityDaySchema).length(7),
})

export const departmentSchema = z.object({
  id: uuid.optional(),
  name: z.string().trim().min(2, 'Name is required').max(80),
  description: z.string().trim().max(500),
  icon: z.string().trim().min(1).max(40),
})

export const doctorSchema = z.object({
  id: uuid.optional(),
  full_name: z.string().trim().min(3, 'Name is required').max(100),
  department_id: uuid,
  specialization: z.string().trim().min(2, 'Specialization is required').max(100),
  diseases_treated: z.string().trim().max(1000),
  qualification: z.string().trim().max(200),
  experience_years: z.number().int().min(0).max(70),
  fee: z.number().min(0).max(100000),
  bio: z.string().trim().max(2000),
})

export const STATUS_VALUES = ['pending', 'confirmed', 'completed', 'cancelled'] as const
export const statusSchema = z.enum(STATUS_VALUES)

export type SignUpValues = z.infer<typeof signUpSchema>
export type LoginValues = z.infer<typeof loginSchema>
export type BookingValues = z.infer<typeof bookingSchema>
export type ProfileValues = z.infer<typeof profileSchema>
export type DepartmentValues = z.infer<typeof departmentSchema>
export type DoctorValues = z.infer<typeof doctorSchema>
