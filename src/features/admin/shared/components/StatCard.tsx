import type { ReactNode } from 'react'
import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { cn } from '@/utils'
import { AdminCard } from './AdminCard'

interface StatCardProps {
  label: string
  value: string
  change?: string
  trend?: 'up' | 'down' | 'flat'
  icon?: ReactNode
  className?: string
}

export function StatCard({ label, value, change, trend = 'flat', icon, className }: StatCardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  return (
    <AdminCard className={cn('h-full', className)} padding>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-text-muted uppercase">{label}</p>
          <p className="mt-2 font-display text-2xl font-semibold text-text">{value}</p>
          {change ? (
            <p
              className={cn(
                'mt-2 inline-flex items-center gap-1 text-xs font-medium',
                trend === 'up' && 'text-success',
                trend === 'down' && 'text-danger',
                trend === 'flat' && 'text-text-muted',
              )}
            >
              <TrendIcon className="size-3.5" aria-hidden />
              {change}
            </p>
          ) : null}
        </div>
        {icon ? (
          <div className="flex size-10 items-center justify-center rounded-md bg-primary-light text-primary">
            {icon}
          </div>
        ) : null}
      </div>
    </AdminCard>
  )
}
