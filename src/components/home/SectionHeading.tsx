import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils'

interface SectionHeadingProps {
  title: string
  description?: string
  href?: string
  linkLabel?: string
  className?: string
  actions?: ReactNode
  id?: string
}

export function SectionHeading({
  title,
  description,
  href,
  linkLabel = 'View all',
  className,
  actions,
  id,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="max-w-2xl">
        <h2 id={id} className="font-display text-3xl font-semibold tracking-tight text-text md:text-4xl">
          {title}
        </h2>
        {description ? <p className="mt-2 text-text-muted">{description}</p> : null}
      </div>
      {actions ??
        (href ? (
          <Link
            to={href}
            className="text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            {linkLabel}
          </Link>
        ) : null)}
    </div>
  )
}
