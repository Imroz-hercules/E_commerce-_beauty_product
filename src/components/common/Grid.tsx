import type { ReactNode } from 'react'
import { cn } from '@/utils'

type GridCols = 1 | 2 | 3 | 4

interface GridProps {
  children: ReactNode
  cols?: GridCols
  className?: string
}

const colClasses: Record<GridCols, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

export function Grid({ children, cols = 3, className }: GridProps) {
  return <div className={cn('grid gap-4 md:gap-6', colClasses[cols], className)}>{children}</div>
}
