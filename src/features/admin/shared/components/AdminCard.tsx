import type { ReactNode } from 'react'
import { cn } from '@/utils'

interface AdminCardProps {
  title?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  padding?: boolean
}

export function AdminCard({
  title,
  description,
  actions,
  children,
  className,
  padding = true,
}: AdminCardProps) {
  return (
    <section className={cn('min-w-0 overflow-hidden rounded-lg border border-border bg-surface shadow-sm', className)}>
      {title || actions ? (
        <div className="flex flex-col gap-2 border-b border-border px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            {title ? <h2 className="text-sm font-semibold text-text">{title}</h2> : null}
            {description ? <p className="text-xs text-text-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={cn('min-w-0', padding && 'p-3 sm:p-5')}>{children}</div>
    </section>
  )
}
