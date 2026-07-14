import { PageLoader } from './PageLoader'
import { SectionLoader } from './SectionLoader'
import { cn } from '@/utils'

interface LoadingStateProps {
  label?: string
  variant?: 'page' | 'section'
  className?: string
}

export function LoadingState({
  label = 'Loading…',
  variant = 'section',
  className,
}: LoadingStateProps) {
  if (variant === 'page') {
    return <PageLoader label={label} className={className} />
  }

  return <SectionLoader label={label} className={cn(className)} />
}
