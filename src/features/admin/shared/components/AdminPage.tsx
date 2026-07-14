import type { ReactNode } from 'react'
import { cn } from '@/utils'
import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/Breadcrumb'

interface AdminPageProps {
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  actions?: ReactNode
  children: ReactNode
  className?: string
}

export function AdminPage({
  title,
  description,
  breadcrumbs,
  actions,
  children,
  className,
}: AdminPageProps) {
  return (
    <div className={cn('space-y-6', className)}>
      <header className="space-y-3">
        {breadcrumbs && breadcrumbs.length > 0 ? <Breadcrumb items={breadcrumbs} /> : null}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-text md:text-3xl">
              {title}
            </h1>
            {description ? <p className="mt-1 max-w-2xl text-sm text-text-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      </header>
      {children}
    </div>
  )
}
