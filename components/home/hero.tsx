import Image from 'next/image'
import Link from 'next/link'
import { CalendarCheck, Clock, ShieldCheck } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Hero() {
  return (
    <section className="border-b bg-secondary/50">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:px-6 md:py-20">
        <div className="flex flex-col gap-6">
          <p className="inline-flex w-fit items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <ShieldCheck aria-hidden="true" className="size-3.5" />
            10 departments · 20 specialists
          </p>
          <h1 className="text-balance font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            The right specialist, at a time that works for you.
          </h1>
          <p className="max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">
            Find a doctor by department or condition, see real availability, and confirm your visit in under a
            minute. No phone queues.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/book" className={cn(buttonVariants({ size: 'lg' }), 'h-11 px-6')}>
              <CalendarCheck aria-hidden="true" />
              Book an Appointment
            </Link>
            <Link href="/doctors" className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'h-11 px-6')}>
              Find a doctor
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 text-primary" />
              Same-week appointments
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
              Private, secure records
            </li>
          </ul>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border shadow-sm">
          <Image
            src="/images/hero-doctor.png"
            alt="A doctor in a white coat talking with a patient in a bright consultation room"
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
