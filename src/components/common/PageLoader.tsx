import { Spinner } from '@/components/ui/Spinner'
import { cn } from '@/utils'

interface PageLoaderProps {
  label?: string
  className?: string
}

export function PageLoader({ label = 'Loading…', className }: PageLoaderProps) {
  return (
    <div
      className={cn('flex min-h-[50vh] flex-col items-center justify-center gap-3', className)}
      role="status"
      aria-live="polite"
    >
      <Spinner size="lg" />
      <p className="text-sm text-text-muted">{label}</p>
    </div>
  )
}
