import type { ReactNode } from 'react'
import { cn } from '@/utils'
import { Container } from '@/components/ui/Container'

interface PageContainerProps {
  children: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
}

export function PageContainer({ children, className, size = 'xl' }: PageContainerProps) {
  return (
    <Container size={size} className={cn('py-8 md:py-12', className)}>
      {children}
    </Container>
  )
}
