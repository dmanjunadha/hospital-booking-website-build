import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { initials } from '@/lib/slots'
import { cn } from '@/lib/utils'

export function DoctorAvatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  return (
    <Avatar className={cn('size-14 rounded-xl', className)}>
      {src && <AvatarImage src={src} alt={name} className="rounded-xl object-cover" />}
      <AvatarFallback className="rounded-xl bg-accent font-display text-base font-semibold text-accent-foreground">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
