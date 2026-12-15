'use client'

import { useState } from 'react'
import { Check, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DepartmentIcon } from '@/components/department-icon'
import { DoctorAvatar } from '@/components/doctor-avatar'
import { Rating } from '@/components/rating'
import { BookingWidget } from '@/components/booking/booking-widget'
import type { Availability, Department, Doctor } from '@/lib/types'
import { cn } from '@/lib/utils'

const STEPS = ['Department', 'Doctor', 'Date, time & details']

export function BookingFlow({
  departments,
  doctors,
  availability,
  isLoggedIn,
  canBook,
  initialDepartment,
  initialDoctor,
}: {
  departments: Department[]
  doctors: Doctor[]
  availability: Availability[]
  isLoggedIn: boolean
  canBook: boolean
  initialDepartment: string | null
  initialDoctor: string | null
}) {
  const [departmentId, setDepartmentId] = useState<string | null>(initialDepartment)
  const [doctorId, setDoctorId] = useState<string | null>(initialDoctor)
  const step = doctorId ? 2 : departmentId ? 1 : 0

  const deptDoctors = doctors.filter((d) => d.department_id === departmentId)
  const doctor = doctors.find((d) => d.id === doctorId) ?? null
  const department = departments.find((d) => d.id === departmentId) ?? null

  return (
    <div className="flex flex-col gap-6">
      <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Booking progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span
              aria-current={i === step ? 'step' : undefined}
              className={cn(
                'flex size-7 items-center justify-center rounded-full border text-xs font-semibold',
                i < step && 'border-primary bg-primary text-primary-foreground',
                i === step && 'border-primary text-primary',
                i > step && 'text-muted-foreground',
              )}
            >
              {i < step ? <Check aria-hidden="true" className="size-3.5" /> : i + 1}
            </span>
            <span className={cn(i === step ? 'font-medium' : 'text-muted-foreground')}>{label}</span>
            {i < STEPS.length - 1 && <span aria-hidden="true" className="mx-1 h-px w-6 bg-border" />}
          </li>
        ))}
      </ol>

      {step > 0 && (
        <Button
          variant="ghost"
          className="w-fit"
          onClick={() => (step === 2 ? setDoctorId(null) : setDepartmentId(null))}
        >
          <ChevronLeft aria-hidden="true" />
          Back
        </Button>
      )}

      {step === 0 && (
        <section aria-labelledby="pick-dept" className="flex flex-col gap-4">
          <h2 id="pick-dept" className="font-display text-xl font-semibold">
            Select a department
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {departments.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDepartmentId(d.id)}
                className="flex flex-col items-start gap-3 rounded-2xl border bg-card p-4 text-left transition-colors hover:border-primary/60 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <DepartmentIcon icon={d.icon} />
                </span>
                <span className="text-sm font-medium">{d.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section aria-labelledby="pick-doc" className="flex flex-col gap-4">
          <h2 id="pick-doc" className="font-display text-xl font-semibold">
            Select a doctor in {department?.name}
          </h2>
          {deptDoctors.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
              No doctors in this department yet.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {deptDoctors.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDoctorId(d.id)}
                  className="flex items-center gap-4 rounded-2xl border bg-card p-4 text-left transition-colors hover:border-primary/60 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <DoctorAvatar name={d.full_name} src={d.avatar_url} />
                  <span className="flex flex-1 flex-col gap-1">
                    <span className="font-medium">{d.full_name}</span>
                    <span className="text-sm text-muted-foreground">
                      {d.specialization} · {d.experience_years} yrs
                    </span>
                    <span className="flex items-center gap-3 text-sm">
                      <Rating value={d.rating} />
                      <span className="font-medium">${Number(d.fee).toFixed(0)}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {step === 2 && doctor && (
        <section aria-labelledby="pick-time" className="flex flex-col gap-5 rounded-2xl border bg-card p-6">
          <div className="flex items-center gap-4">
            <DoctorAvatar name={doctor.full_name} src={doctor.avatar_url} />
            <div className="flex flex-col gap-0.5">
              <h2 id="pick-time" className="font-display text-xl font-semibold">
                {doctor.full_name}
              </h2>
              <p className="text-sm text-muted-foreground">
                {doctor.specialization} · {doctor.department?.name}
              </p>
            </div>
          </div>
          <BookingWidget
            key={doctor.id}
            doctor={doctor}
            availability={availability.filter((a) => a.doctor_id === doctor.id)}
            isLoggedIn={isLoggedIn}
            canBook={canBook}
          />
        </section>
      )}
    </div>
  )
}
