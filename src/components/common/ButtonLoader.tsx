import { Spinner } from '@/components/ui/Spinner'
import { cn } from '@/utils'

interface ButtonLoaderProps {
  className?: string
}

export function ButtonLoader({ className }: ButtonLoaderProps) {
  return <Spinner size="sm" className={cn('text-current', className)} />
}
