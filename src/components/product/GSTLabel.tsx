import { cn } from '@/utils'

interface GSTLabelProps {
  gstPercentage: number
  className?: string
}

export function GSTLabel({ gstPercentage, className }: GSTLabelProps) {
  return (
    <p className={cn('text-xs text-text-muted', className)}>
      Inclusive of {gstPercentage}% GST
    </p>
  )
}
