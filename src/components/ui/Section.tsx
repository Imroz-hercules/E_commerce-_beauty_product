import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils'
import { Container } from './Container'

interface SectionProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
  title?: string
  description?: string
  containerSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
}

export function Section({
  children,
  title,
  description,
  containerSize = 'xl',
  className,
  ...props
}: SectionProps) {
  return (
    <section className={cn('py-12 md:py-16', className)} {...props}>
      <Container size={containerSize}>
        {title || description ? (
          <div className="mb-8 max-w-2xl">
            {title ? <h2 className="font-display text-2xl font-semibold text-text md:text-3xl">{title}</h2> : null}
            {description ? <p className="mt-2 text-text-muted">{description}</p> : null}
          </div>
        ) : null}
        {children}
      </Container>
    </section>
  )
}
