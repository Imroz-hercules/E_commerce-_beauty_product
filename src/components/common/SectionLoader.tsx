import { Spinner } from '@/components/ui/Spinner'
import { cn } from '@/utils'

interface SectionLoaderProps {
  label?: string
  className?: string
}

export function SectionLoader({ label = 'Loading…', className }: SectionLoaderProps) {
  return (
    <div
      className={cn('flex items-center justify-center gap-3 py-12', className)}
      role="status"
      aria-live="polite"
    >
      <Spinner size="md" />
      <span className="text-sm text-text-muted">{label}</span>
    </div>
  )
}
