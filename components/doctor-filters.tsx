'use client'

import { useEffect, useState, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DAY_NAMES } from '@/lib/slots'
import type { Department } from '@/lib/types'

const ALL = '__all'

export function DoctorFilters({ departments, specializations }: { departments: Department[]; specializations: string[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [, startTransition] = useTransition()
  const [q, setQ] = useState(params.get('q') ?? '')

  function update(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString())
    if (!value || value === ALL) next.delete(key)
    else next.set(key, value)
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }))
  }

  useEffect(() => {
    if ((params.get('q') ?? '') === q) return
    const t = setTimeout(() => update('q', q.trim() || null), 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const departmentItems = [{ value: ALL, label: 'All departments' }, ...departments.map((d) => ({ value: d.id, label: d.name }))]
  const specItems = [{ value: ALL, label: 'All specializations' }, ...specializations.map((s) => ({ value: s, label: s }))]
  const dayItems = [{ value: ALL, label: 'Any day' }, ...DAY_NAMES.map((d, i) => ({ value: String(i), label: d }))]
  const ratingItems = [
    { value: ALL, label: 'Any rating' },
    { value: '4.5', label: '4.5 and up' },
    { value: '4.7', label: '4.7 and up' },
    { value: '4.8', label: '4.8 and up' },
  ]

  const hasFilters = ['q', 'department', 'specialization', 'day', 'minRating'].some((k) => params.get(k))

  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <label htmlFor="doctor-search" className="sr-only">
          Search doctors
        </label>
        <Input
          id="doctor-search"
          placeholder="Search name, condition, or specialty"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-10 pl-9"
        />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:flex">
        <FilterSelect label="Department" items={departmentItems} value={params.get('department') ?? ALL} onChange={(v) => update('department', v)} />
        <FilterSelect label="Specialization" items={specItems} value={params.get('specialization') ?? ALL} onChange={(v) => update('specialization', v)} />
        <FilterSelect label="Availability" items={dayItems} value={params.get('day') ?? ALL} onChange={(v) => update('day', v)} />
        <FilterSelect label="Rating" items={ratingItems} value={params.get('minRating') ?? ALL} onChange={(v) => update('minRating', v)} />
      </div>
      {hasFilters && (
        <Button
          variant="ghost"
          onClick={() => {
            setQ('')
            startTransition(() => router.replace(pathname, { scroll: false }))
          }}
        >
          <X aria-hidden="true" />
          Clear
        </Button>
      )}
    </div>
  )
}

function FilterSelect({
  label,
  items,
  value,
  onChange,
}: {
  label: string
  items: { value: string; label: string }[]
  value: string
  onChange: (v: string | null) => void
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => onChange(v as string | null)}>
      <SelectTrigger aria-label={label} className="h-10 w-full lg:w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
