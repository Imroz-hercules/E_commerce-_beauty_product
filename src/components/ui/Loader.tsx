import { Spinner } from './Spinner'
import { cn } from '@/utils'

interface LoaderProps {
  label?: string
  className?: string
  fullScreen?: boolean
}

export function Loader({ label = 'Loading…', className, fullScreen = false }: LoaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        fullScreen && 'fixed inset-0 z-[var(--z-modal)] bg-background/80',
        !fullScreen && 'py-8',
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <Spinner size="lg" />
      <p className="text-sm text-text-muted">{label}</p>
    </div>
  )
}
