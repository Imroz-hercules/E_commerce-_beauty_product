import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { cn } from '@/utils'

interface AdminEmptyStateProps {
  title?: string
  description?: string
  action?: ReactNode
  className?: string
}

export function AdminEmptyState({
  title = 'No results',
  description = 'Try adjusting your search or filters.',
  action,
  className,
}: AdminEmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-16 text-center', className)}>
      <div className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-text-muted">
        <Inbox className="size-6" aria-hidden />
      </div>
      <div>
        <p className="font-medium text-text">{title}</p>
        <p className="mt-1 text-sm text-text-muted">{description}</p>
      </div>
      {action}
    </div>
  )
}
