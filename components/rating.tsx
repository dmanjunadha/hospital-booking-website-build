import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-sm', className)}>
      <Star aria-hidden="true" className="size-4 fill-warning text-warning" />
      <span className="font-semibold text-foreground">{Number(value).toFixed(1)}</span>
      {count !== undefined && <span className="text-muted-foreground">({count})</span>}
      <span className="sr-only">out of 5 stars</span>
    </span>
  )
}

export function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={cn('size-3.5', i <= value ? 'fill-warning text-warning' : 'text-muted-foreground/40')}
        />
      ))}
    </span>
  )
}
