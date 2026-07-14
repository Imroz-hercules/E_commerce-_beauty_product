import { Loader2 } from 'lucide-react'
import { cn } from '@/utils'

interface LoadingOverlayProps {
  visible: boolean
  label?: string
  className?: string
}

export function LoadingOverlay({ visible, label = 'Please wait…', className }: LoadingOverlayProps) {
  if (!visible) return null

  return (
    <div
      className={cn(
        'absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-lg bg-surface/80 backdrop-blur-[2px]',
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
      <span className="text-sm text-text-muted">{label}</span>
    </div>
  )
}
