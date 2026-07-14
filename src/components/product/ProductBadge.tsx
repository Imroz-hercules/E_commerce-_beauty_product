import type { ReactNode } from 'react'
import { cn } from '@/utils'

interface ProductBadgeProps {
  children: ReactNode
  variant?: 'primary' | 'success' | 'warning' | 'info' | 'dark'
  className?: string
}

const variants = {
  primary: 'bg-primary text-white',
  success: 'bg-success text-white',
  warning: 'bg-warning text-white',
  info: 'bg-info text-white',
  dark: 'bg-secondary text-white',
}

export function ProductBadge({ children, variant = 'primary', className }: ProductBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-xs font-semibold',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
