import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { BookingFlow } from '@/components/booking/booking-flow'
import { getAllAvailability, getDepartments, getDoctors } from '@/lib/data'
import { getCurrentProfile } from '@/lib/auth'

export const metadata: Metadata = { title: 'Book an Appointment' }

export default async function BookPage({ searchParams }: { searchParams: Promise<{ doctor?: string; department?: string }> }) {
  const sp = await searchParams
  const [departments, doctors, availability, profile] = await Promise.all([
    getDepartments(),
    getDoctors(),
    getAllAvailability(),
    getCurrentProfile(),
  ])
  const initialDoctor = doctors.find((d) => d.id === sp.doctor) ?? null
  const initialDepartment =
    initialDoctor?.department_id ?? (departments.some((d) => d.id === sp.department) ? sp.department! : null)

  return (
    <>
      <PageHeader title="Book an appointment" description="Choose a department, a doctor, and a time that suits you." />
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
        <BookingFlow
          departments={departments}
          doctors={doctors}
          availability={availability}
          isLoggedIn={!!profile}
          canBook={!profile || profile.role === 'patient'}
          initialDepartment={initialDepartment}
          initialDoctor={initialDoctor?.id ?? null}
        />
      </div>
    </>
  )
}
