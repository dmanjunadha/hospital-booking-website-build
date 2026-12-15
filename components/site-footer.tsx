import Link from 'next/link'
import { Clock, MapPin, Phone } from 'lucide-react'
import { Logo } from '@/components/site-header'

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4 md:px-6">
        <div className="flex flex-col gap-3 md:col-span-2">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            A multi-specialty hospital bringing together 10 departments and experienced specialists so you can get the
            right care, at the right time.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
            <li><Link href="/departments" className="hover:text-foreground">Departments</Link></li>
            <li><Link href="/doctors" className="hover:text-foreground">Find a doctor</Link></li>
            <li><Link href="/book" className="hover:text-foreground">Book an appointment</Link></li>
            <li><Link href="/dashboard" className="hover:text-foreground">Patient dashboard</Link></li>
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><MapPin aria-hidden="true" className="size-4" /> 120 Harbor Way, Bayview</li>
            <li className="flex items-center gap-2"><Phone aria-hidden="true" className="size-4" /> +1 (555) 010-2040</li>
            <li className="flex items-center gap-2"><Clock aria-hidden="true" className="size-4" /> Emergency: 24/7</li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-muted-foreground md:px-6">
          {`© ${new Date().getFullYear()} Harbor Health Hospital. For medical emergencies, call your local emergency number.`}
        </p>
      </div>
    </footer>
  )
}
