import type { Metadata } from 'next'
import { Suspense } from 'react'
import { SearchX } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { DoctorCard, DoctorCardSkeleton } from '@/components/doctor-card'
import { DoctorFilters } from '@/components/doctor-filters'
import { getDepartments, getDoctors, getSpecializations, type DoctorFilters as Filters } from '@/lib/data'

export const metadata: Metadata = { title: 'Find a Doctor' }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function pick(v: string | string[] | undefined) {
  return typeof v === 'string' ? v : undefined
}

export default async function DoctorsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams
  const filters: Filters = {
    q: pick(sp.q),
    department: pick(sp.department),
    specialization: pick(sp.specialization),
    day: pick(sp.day),
    minRating: pick(sp.minRating),
  }
  const [departments, specializations] = await Promise.all([getDepartments(), getSpecializations()])

  return (
    <>
      <PageHeader title="Find a doctor" description="Search by name, condition, or specialty and filter by availability and rating." />
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-6">
        <DoctorFilters departments={departments} specializations={specializations} />
        <Suspense key={JSON.stringify(filters)} fallback={<ResultsSkeleton />}>
          <Results filters={filters} />
        </Suspense>
      </div>
    </>
  )
}

async function Results({ filters }: { filters: Filters }) {
  const doctors = await getDoctors(filters)
  if (doctors.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-12 text-center">
        <SearchX aria-hidden="true" className="size-8 text-muted-foreground" />
        <p className="font-medium">No doctors match your filters</p>
        <p className="text-sm text-muted-foreground">Try a different department, day, or search term.</p>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {doctors.length} {doctors.length === 1 ? 'doctor' : 'doctors'} found
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {doctors.map((d) => (
          <DoctorCard key={d.id} doctor={d} />
        ))}
      </div>
    </div>
  )
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <DoctorCardSkeleton key={i} />
      ))}
    </div>
  )
}
