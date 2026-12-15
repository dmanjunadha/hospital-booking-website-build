import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft, GraduationCap, MessageSquareText } from 'lucide-react'
import { DoctorAvatar } from '@/components/doctor-avatar'
import { Rating, Stars } from '@/components/rating'
import { BookingWidget } from '@/components/booking/booking-widget'
import { DepartmentIcon } from '@/components/department-icon'
import { getDoctor } from '@/lib/data'
import { getCurrentProfile } from '@/lib/auth'
import { DAY_NAMES, formatTime } from '@/lib/slots'

type Params = Promise<{ id: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params
  const result = await getDoctor(id)
  if (!result) return { title: 'Doctor not found' }
  return {
    title: `${result.doctor.full_name} — ${result.doctor.specialization}`,
    description: result.doctor.bio.slice(0, 160),
  }
}

export default async function DoctorProfilePage({ params }: { params: Params }) {
  const { id } = await params
  const [result, profile] = await Promise.all([getDoctor(id), getCurrentProfile()])
  if (!result) notFound()
  const { doctor, availability, reviews } = result

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:px-6">
      <Link href="/doctors" className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft aria-hidden="true" className="size-4" />
        All doctors
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-5 rounded-2xl border bg-card p-6">
            <div className="flex items-start gap-4">
              <DoctorAvatar name={doctor.full_name} src={doctor.avatar_url} className="size-20" />
              <div className="flex flex-col gap-1.5">
                <h1 className="font-display text-2xl font-bold">{doctor.full_name}</h1>
                <p className="text-muted-foreground">{doctor.specialization}</p>
                {doctor.department && (
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    <DepartmentIcon icon={doctor.department.icon} className="size-4" />
                    {doctor.department.name}
                  </p>
                )}
                <Rating value={doctor.rating} count={doctor.review_count} />
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted/60 p-3">
                <dt className="text-xs text-muted-foreground">Experience</dt>
                <dd className="font-semibold">{doctor.experience_years} years</dd>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <dt className="text-xs text-muted-foreground">Consultation fee</dt>
                <dd className="font-semibold">${Number(doctor.fee).toFixed(0)}</dd>
              </div>
            </dl>
            <p className="leading-relaxed text-muted-foreground">{doctor.bio}</p>
            <p className="flex items-start gap-2 text-sm">
              <GraduationCap aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{doctor.qualification || 'Qualifications not listed'}</span>
            </p>
          </section>

          <section className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
            <h2 className="font-display text-lg font-semibold">Conditions treated</h2>
            {doctor.diseases_treated.length ? (
              <ul className="flex flex-wrap gap-2">
                {doctor.diseases_treated.map((d) => (
                  <li key={d} className="rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground">
                    {d}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Not listed.</p>
            )}
          </section>

          <section className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
            <h2 className="font-display text-lg font-semibold">Weekly schedule</h2>
            <ul className="divide-y">
              {DAY_NAMES.map((day, i) => {
                const a = availability.find((x) => x.day_of_week === i)
                return (
                  <li key={day} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-medium">{day}</span>
                    {a ? (
                      <span>
                        {formatTime(a.start_time)} – {formatTime(a.end_time)}
                        <span className="text-muted-foreground"> · {a.slot_duration_minutes} min</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Unavailable</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section id="book" className="flex flex-col gap-4 rounded-2xl border bg-card p-6 lg:sticky lg:top-20">
            <h2 className="font-display text-lg font-semibold">Book an appointment</h2>
            <BookingWidget
              doctor={doctor}
              availability={availability}
              isLoggedIn={!!profile}
              canBook={!profile || profile.role === 'patient'}
            />
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
            <h2 className="font-display text-lg font-semibold">Patient reviews</h2>
            {reviews.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                <MessageSquareText aria-hidden="true" className="size-6" />
                No written reviews yet.
              </div>
            ) : (
              <ul className="flex flex-col divide-y">
                {reviews.map((r) => (
                  <li key={r.id} className="flex flex-col gap-1.5 py-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{r.reviewer_name}</span>
                      <Stars value={r.rating} />
                    </div>
                    {r.comment && <p className="text-sm leading-relaxed text-muted-foreground">{r.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
