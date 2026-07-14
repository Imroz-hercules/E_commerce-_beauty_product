import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

interface GlobalErrorProps {
  error?: Error | null
  onReset?: () => void
}

export function GlobalError({ error, onReset }: GlobalErrorProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Container size="sm" className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-danger-light text-danger">
          <AlertTriangle className="h-8 w-8" aria-hidden />
        </div>
        <h1 className="font-display text-3xl font-semibold text-text">Something went wrong</h1>
        <p className="mt-3 text-text-muted">
          An unexpected error occurred. Please try again or return to the home page.
        </p>
        {error?.message ? (
          <p className="mt-4 rounded-md bg-danger-light px-4 py-3 text-sm text-danger">
            {error.message}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {onReset ? (
            <Button type="button" onClick={onReset}>
              Try again
            </Button>
          ) : null}
          <Button type="button" variant="secondary" onClick={() => (window.location.href = '/')}>
            Go home
          </Button>
        </div>
      </Container>
    </div>
  )
}
