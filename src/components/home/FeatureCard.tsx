import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils'

interface FeatureCardProps {
  icon: LucideIcon
  title: string
  description: string
  className?: string
}

export function FeatureCard({ icon: Icon, title, description, className }: FeatureCardProps) {
  return (
    <article className={cn('text-center', className)}>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
        <Icon className="h-6 w-6" aria-hidden />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-text">{title}</h3>
      <p className="mt-2 text-sm text-text-muted">{description}</p>
    </article>
  )
}
