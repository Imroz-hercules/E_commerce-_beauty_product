import type { ReactNode } from 'react'
import { cn } from '@/utils'

interface AuthFooterProps {
  children: ReactNode
  className?: string
}

export function AuthFooter({ children, className }: AuthFooterProps) {
  return <div className={cn('mt-6 text-center text-sm text-text-muted', className)}>{children}</div>
}
