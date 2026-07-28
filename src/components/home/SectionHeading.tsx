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
  align?: 'left' | 'center'
}

export function SectionHeading({
  title,
  description,
  href,
  linkLabel = 'View all products',
  className,
  actions,
  id,
  align = 'center',
}: SectionHeadingProps) {
  const centered = align === 'center'

  return (
    <div
      className={cn(
        'mb-6 flex flex-col gap-2 sm:mb-10 sm:gap-3 md:mb-12 md:gap-4',
        centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        <h2
          id={id}
          className="font-display text-[1.75rem] leading-tight font-medium tracking-[-0.03em] text-text sm:text-3xl md:text-4xl lg:text-[2.75rem]"
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              'mt-2 max-w-lg text-sm leading-relaxed text-text-muted sm:mt-3 sm:text-base',
              centered && 'mx-auto',
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {!centered
        ? (actions ??
          (href ? (
            <Link
              to={href}
              className="text-xs font-medium tracking-[0.14em] text-text uppercase underline-offset-4 transition-opacity hover:opacity-60 hover:underline"
            >
              {linkLabel}
            </Link>
          ) : null))
        : null}
      {centered ? actions : null}
    </div>
  )
}
