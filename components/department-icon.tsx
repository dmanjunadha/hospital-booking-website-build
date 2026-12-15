import {
  Baby,
  Bone,
  Brain,
  BrainCircuit,
  Ear,
  Eye,
  Flower2,
  HeartPulse,
  ScanFace,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export const DEPARTMENT_ICONS: Record<string, LucideIcon> = {
  stethoscope: Stethoscope,
  'heart-pulse': HeartPulse,
  'scan-face': ScanFace,
  brain: Brain,
  bone: Bone,
  baby: Baby,
  flower: Flower2,
  ear: Ear,
  eye: Eye,
  'brain-circuit': BrainCircuit,
}

export const DEPARTMENT_ICON_OPTIONS = Object.keys(DEPARTMENT_ICONS)

export function DepartmentIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = DEPARTMENT_ICONS[icon] ?? Stethoscope
  return <Icon aria-hidden="true" className={cn('size-5', className)} />
}
