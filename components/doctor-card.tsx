import Link from 'next/link'
import { BriefcaseMedical } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { DoctorAvatar } from '@/components/doctor-avatar'
import { Rating } from '@/components/rating'
import type { Doctor } from '@/lib/types'
import { cn } from '@/lib/utils'

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground transition-shadow hover:shadow-md">
      <div className="flex items-start gap-4">
        <DoctorAvatar name={doctor.full_name} src={doctor.avatar_url} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="truncate font-display text-base font-semibold">
            <Link href={`/doctors/${doctor.id}`} className="hover:text-primary">
              {doctor.full_name}
            </Link>
          </h3>
          <p className="truncate text-sm text-muted-foreground">{doctor.specialization}</p>
          {doctor.department && (
            <p className="truncate text-xs font-medium text-primary">{doctor.department.name}</p>
          )}
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-2 rounded-xl bg-muted/60 p-3 text-center">
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Experience</dt>
          <dd className="text-sm font-semibold">{doctor.experience_years} yrs</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Fee</dt>
          <dd className="text-sm font-semibold">${Number(doctor.fee).toFixed(0)}</dd>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <dt className="text-xs text-muted-foreground">Rating</dt>
          <dd>
            <Rating value={doctor.rating} />
          </dd>
        </div>
      </dl>
      <div className="mt-auto flex gap-2">
        <Link href={`/doctors/${doctor.id}`} className={cn(buttonVariants({ variant: 'outline' }), 'flex-1')}>
          <BriefcaseMedical aria-hidden="true" />
          Profile
        </Link>
        <Link href={`/book?doctor=${doctor.id}`} className={cn(buttonVariants(), 'flex-1')}>
          Book Now
        </Link>
      </div>
    </article>
  )
}

export function DoctorCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
      <div className="flex gap-4">
        <div className="size-14 animate-pulse rounded-xl bg-muted" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="h-16 animate-pulse rounded-xl bg-muted" />
      <div className="h-9 animate-pulse rounded-lg bg-muted" />
    </div>
  )
}
