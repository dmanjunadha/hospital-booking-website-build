import { cn } from '@/lib/utils'
import type { AppointmentStatus } from '@/lib/types'

const STYLES: Record<AppointmentStatus, string> = {
  pending: 'bg-warning/15 text-foreground ring-warning/40',
  confirmed: 'bg-primary/12 text-primary ring-primary/30',
  completed: 'bg-success/15 text-success ring-success/30',
  cancelled: 'bg-destructive/10 text-destructive ring-destructive/25',
}

export function StatusBadge({ status, className }: { status: AppointmentStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium capitalize ring-1 ring-inset',
        STYLES[status],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}
