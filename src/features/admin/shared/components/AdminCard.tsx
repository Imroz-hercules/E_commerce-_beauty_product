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
    <section className={cn('rounded-lg border border-border bg-surface shadow-sm', className)}>
      {title || actions ? (
        <div className="flex flex-col gap-2 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            {title ? <h2 className="text-sm font-semibold text-text">{title}</h2> : null}
            {description ? <p className="text-xs text-text-muted">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className={cn(padding && 'p-4 sm:p-5')}>{children}</div>
    </section>
  )
}
