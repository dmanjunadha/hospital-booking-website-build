import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { DepartmentIcon } from '@/components/department-icon'
import type { Department } from '@/lib/types'

export function DepartmentsSection({ departments, counts }: { departments: Department[]; counts: Record<string, number> }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-3xl font-bold tracking-tight">Departments</h2>
          <p className="text-muted-foreground">Specialist care across every stage of life.</p>
        </div>
        <Link href="/departments" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          View all
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {departments.map((d) => (
          <li key={d.id}>
            <Link
              href={`/doctors?department=${d.id}`}
              className="group flex h-full flex-col gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent/40"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <DepartmentIcon icon={d.icon} />
              </span>
              <span className="font-medium">{d.name}</span>
              <span className="text-xs text-muted-foreground">
                {counts[d.id] ?? 0} {counts[d.id] === 1 ? 'doctor' : 'doctors'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
