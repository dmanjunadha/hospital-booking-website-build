'use client'

import { useRouter } from 'next/navigation'
import { CalendarDays, LayoutDashboard, LogOut, Stethoscope, UserRound } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { initials } from '@/lib/slots'
import type { Role } from '@/lib/types'

export function UserMenu({ name, email, role }: { name: string; email: string; role: Role }) {
  const router = useRouter()

  async function signOut() {
    await createClient().auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar>
          <AvatarFallback className="bg-accent text-accent-foreground text-xs font-semibold">
            {initials(name)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <div className="flex flex-col">
              <span className="truncate text-sm font-medium text-foreground">{name}</span>
              <span className="truncate text-xs text-muted-foreground">{email}</span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {role === 'admin' && (
            <DropdownMenuItem onClick={() => router.push('/admin')}>
              <LayoutDashboard /> Admin dashboard
            </DropdownMenuItem>
          )}
          {role === 'doctor' && (
            <DropdownMenuItem onClick={() => router.push('/doctor-portal')}>
              <Stethoscope /> Doctor portal
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => router.push('/dashboard')}>
            <CalendarDays /> My appointments
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push('/dashboard/profile')}>
            <UserRound /> Profile
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
