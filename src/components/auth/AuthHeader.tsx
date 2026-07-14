import { cn } from '@/utils'

interface AuthHeaderProps {
  title: string
  description?: string
  className?: string
}

export function AuthHeader({ title, description, className }: AuthHeaderProps) {
  return (
    <div className={cn('mb-6 text-center', className)}>
      <h1 className="font-display text-2xl font-semibold text-text md:text-3xl">{title}</h1>
      {description ? <p className="mt-2 text-sm text-text-muted">{description}</p> : null}
    </div>
  )
}
