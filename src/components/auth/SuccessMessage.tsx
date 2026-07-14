import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/utils'

interface MessageProps {
  children: string
  className?: string
}

export function SuccessMessage({ children, className }: MessageProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-2 rounded-md border border-success/30 bg-success-light px-3 py-2.5 text-sm text-success',
        className,
      )}
    >
      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

export function ErrorMessage({ children, className }: MessageProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2 rounded-md border border-danger/30 bg-danger-light px-3 py-2.5 text-sm text-danger',
        className,
      )}
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}
