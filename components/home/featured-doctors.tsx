import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { DoctorCard } from '@/components/doctor-card'
import type { Doctor } from '@/lib/types'

export function FeaturedDoctors({ doctors }: { doctors: Doctor[] }) {
  return (
    <section className="border-y bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-3xl font-bold tracking-tight">Top-rated doctors</h2>
            <p className="text-muted-foreground">Highly recommended by patients this year.</p>
          </div>
          <Link href="/doctors" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            All doctors
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((d) => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </div>
      </div>
    </section>
  )
}
