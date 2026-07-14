import type { ReactNode } from 'react'
import { QueryProvider } from './QueryProvider'
import { ToastProvider } from './ToastProvider'
import { ThemeInitializer } from './ThemeInitializer'
import { AuthInitializer } from './AuthInitializer'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <ThemeInitializer />
        <AuthInitializer />
        {children}
        <ToastProvider />
      </QueryProvider>
    </ErrorBoundary>
  )
}
