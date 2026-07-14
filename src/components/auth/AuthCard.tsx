import type { ReactNode } from 'react'
import { cn } from '@/utils'

interface AuthCardProps {
  children: ReactNode
  className?: string
}

export function AuthCard({ children, className }: AuthCardProps) {
  return (
    <div className={cn('w-full rounded-lg border border-border bg-surface p-6 shadow-md md:p-8', className)}>
      {children}
    </div>
  )
}
