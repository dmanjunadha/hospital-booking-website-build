import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'

export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Something went wrong</CardTitle>
        <CardDescription>{error ? error.slice(0, 200) : 'An unspecified authentication error occurred.'}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link href="/auth/login" className={buttonVariants({ size: 'lg' })}>
          Back to log in
        </Link>
      </CardContent>
    </Card>
  )
}
