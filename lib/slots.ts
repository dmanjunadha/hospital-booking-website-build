import type { Availability } from '@/lib/types'

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function toMinutes(time: string) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function toTime(minutes: number) {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0')
  const m = String(minutes % 60).padStart(2, '0')
  return `${h}:${m}:00`
}

export function normalizeTime(time: string) {
  return time.length === 5 ? `${time}:00` : time.slice(0, 8)
}

export function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

export function parseDateOnly(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toDateOnly(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function generateSlots(avail: Availability) {
  const slots: string[] = []
  const start = toMinutes(avail.start_time)
  const end = toMinutes(avail.end_time)
  for (let t = start; t + avail.slot_duration_minutes <= end; t += avail.slot_duration_minutes) {
    slots.push(toTime(t))
  }
  return slots
}

export function slotsForDate(availability: Availability[], date: string) {
  const dow = parseDateOnly(date).getDay()
  const avail = availability.find((a) => a.day_of_week === dow)
  if (!avail) return []
  let slots = generateSlots(avail)
  if (date === toDateOnly(new Date())) {
    const now = new Date()
    const nowMinutes = now.getHours() * 60 + now.getMinutes()
    slots = slots.filter((s) => toMinutes(s) > nowMinutes)
  }
  return slots
}

export function formatDate(date: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) {
  return parseDateOnly(date).toLocaleDateString('en-US', opts)
}

export function ageFromDob(dob: string | null) {
  if (!dob) return null
  const birth = parseDateOnly(dob)
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const m = now.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--
  return age
}

export function initials(name: string | null | undefined) {
  if (!name) return '?'
  return name
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}
