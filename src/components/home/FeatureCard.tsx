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
    <article className={cn('text-center sm:text-left', className)}>
      <div className="mx-auto flex h-11 w-11 items-center justify-center border border-border bg-surface text-text sm:mx-0">
        <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
      </div>
      <h3 className="mt-4 font-display text-lg font-medium tracking-[-0.02em] text-text">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-text-muted">{description}</p>
    </article>
  )
}
