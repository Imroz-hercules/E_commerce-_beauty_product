import { Badge } from '@/components/ui/Badge'
import { cn } from '@/utils'

const toneMap: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'> = {
  active: 'success',
  approved: 'success',
  delivered: 'success',
  confirmed: 'info',
  processing: 'info',
  packed: 'info',
  shipped: 'primary',
  pending: 'warning',
  draft: 'default',
  inactive: 'default',
  cancelled: 'danger',
  rejected: 'danger',
  blocked: 'danger',
  returned: 'warning',
  refunded: 'warning',
  archived: 'default',
  suspended: 'danger',
  in_stock: 'success',
  low_stock: 'warning',
  out_of_stock: 'danger',
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const tone = toneMap[status] ?? 'default'
  const label = status.replaceAll('_', ' ')
  return (
    <Badge variant={tone} className={cn('capitalize', className)}>
      {label}
    </Badge>
  )
}
