import type { HTMLAttributes } from 'react'
import { cn } from '@/utils'

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  rounded?: 'sm' | 'md' | 'lg' | 'full'
}

const roundedClasses = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
}

export function Skeleton({ className, rounded = 'md', ...props }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse bg-gray-200', roundedClasses[rounded], className)}
      aria-hidden
      {...props}
    />
  )
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn('h-4 w-full', index === lines - 1 && lines > 1 && 'w-3/4')}
        />
      ))}
    </div>
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-lg border border-border bg-surface p-4', className)}>
      <Skeleton className="mb-4 h-40 w-full" rounded="lg" />
      <Skeleton className="mb-2 h-5 w-2/3" />
      <SkeletonText lines={2} />
    </div>
  )
}
