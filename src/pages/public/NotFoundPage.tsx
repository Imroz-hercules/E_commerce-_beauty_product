import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/common/PageContainer'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'

export function NotFoundPage() {
  return (
    <PageContainer className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="font-display text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-text">Page not found</h1>
      <p className="mt-3 max-w-md text-text-muted">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to={ROUTES.HOME} className="mt-8">
        <Button type="button">Back to home</Button>
      </Link>
    </PageContainer>
  )
}
