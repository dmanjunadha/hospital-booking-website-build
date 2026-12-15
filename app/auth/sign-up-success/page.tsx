import Link from 'next/link'
import { MailCheck } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'

export default function SignUpSuccessPage() {
  return (
    <Card>
      <CardHeader>
        <span className="mb-2 flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <MailCheck aria-hidden="true" className="size-5" />
        </span>
        <CardTitle className="text-2xl">Check your email</CardTitle>
        <CardDescription>
          We sent you a confirmation link. Confirm your email, then log in to book your first appointment.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Link href="/auth/login" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Back to log in
        </Link>
      </CardContent>
    </Card>
  )
}
