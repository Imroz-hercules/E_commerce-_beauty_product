import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'

interface PagePlaceholderProps {
  title: string
  description?: string
  children?: ReactNode
}

export function PagePlaceholder({ title, description, children }: PagePlaceholderProps) {
  return (
    <Container className="py-16">
      <h1 className="font-display text-3xl font-semibold text-text md:text-4xl">{title}</h1>
      {description ? <p className="mt-3 max-w-2xl text-text-muted">{description}</p> : null}
      {children}
    </Container>
  )
}
