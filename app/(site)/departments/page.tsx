import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { DepartmentIcon } from '@/components/department-icon'
import { PageHeader } from '@/components/page-header'
import { getDepartmentDoctorCounts, getDepartments } from '@/lib/data'

export const metadata: Metadata = { title: 'Departments' }

export default async function DepartmentsPage() {
  const [departments, counts] = await Promise.all([getDepartments(), getDepartmentDoctorCounts()])
  return (
    <>
      <PageHeader title="Departments" description="Explore our specialties and find the right team for your care." />
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        {departments.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No departments yet.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((d) => (
              <li key={d.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
                <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <DepartmentIcon icon={d.icon} className="size-6" />
                </span>
                <div className="flex flex-col gap-2">
                  <h2 className="font-display text-xl font-semibold">{d.name}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{d.description}</p>
                </div>
                <div className="mt-auto flex items-center justify-between border-t pt-4 text-sm">
                  <span className="text-muted-foreground">
                    {counts[d.id] ?? 0} {counts[d.id] === 1 ? 'doctor' : 'doctors'}
                  </span>
                  <Link
                    href={`/doctors?department=${d.id}`}
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    View doctors
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
