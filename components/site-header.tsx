import Link from 'next/link'
import { Cross } from 'lucide-react'
import { getCurrentProfile, homeForRole } from '@/lib/auth'
import { buttonVariants } from '@/components/ui/button'
import { UserMenu } from '@/components/user-menu'
import { MobileNav } from '@/components/mobile-nav'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/departments', label: 'Departments' },
  { href: '/doctors', label: 'Find a Doctor' },
  { href: '/book', label: 'Book Appointment' },
]

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-heading text-lg font-bold">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Cross aria-hidden="true" className="size-4" strokeWidth={3} />
      </span>
      <span>
        Harbor<span className="text-teal">Health</span>
      </span>
    </Link>
  )
}

export async function SiteHeader() {
  const profile = await getCurrentProfile()

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {profile ? (
            <>
              <Link
                href={homeForRole(profile.role)}
                className={cn(buttonVariants({ variant: 'ghost' }), 'hidden sm:inline-flex')}
              >
                Dashboard
              </Link>
              <UserMenu name={profile.full_name ?? profile.email ?? 'Account'} email={profile.email ?? ''} role={profile.role} />
            </>
          ) : (
            <>
              <Link href="/auth/login" className={cn(buttonVariants({ variant: 'ghost' }), 'hidden sm:inline-flex')}>
                Log in
              </Link>
              <Link href="/auth/sign-up" className={buttonVariants({ size: 'lg' })}>
                Sign up
              </Link>
            </>
          )}
          <MobileNav items={NAV} />
        </div>
      </div>
    </header>
  )
}
