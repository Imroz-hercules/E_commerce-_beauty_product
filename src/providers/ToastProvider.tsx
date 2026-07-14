import { X } from 'lucide-react'
import { useToastStore, type ToastVariant } from '@/store/toastStore'
import { cn } from '@/utils'

const variantClasses: Record<ToastVariant, string> = {
  default: 'border-border bg-surface text-text',
  success: 'border-success/30 bg-success-light text-success',
  warning: 'border-warning/30 bg-warning-light text-warning',
  danger: 'border-danger/30 bg-danger-light text-danger',
  info: 'border-info/30 bg-info-light text-info',
}

export function ToastProvider() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-[var(--z-toast)] flex w-full max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          className={cn(
            'pointer-events-auto rounded-lg border px-4 py-3 shadow-lg',
            variantClasses[item.variant ?? 'default'],
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{item.title}</p>
              {item.description ? <p className="mt-1 text-xs opacity-80">{item.description}</p> : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
              onClick={() => dismiss(item.id)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
