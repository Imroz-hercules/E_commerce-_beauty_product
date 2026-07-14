import { PackageOpen } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'

interface EmptyProductStateProps {
  title?: string
  description?: string
}

export function EmptyProductState({
  title = 'No products found',
  description = 'Try adjusting filters or search terms to find what you need.',
}: EmptyProductStateProps) {
  return (
    <EmptyState
      icon={<PackageOpen className="h-12 w-12" />}
      title={title}
      description={description}
      action={
        <Link to={ROUTES.PRODUCTS}>
          <Button type="button" variant="outline">
            Clear and browse all
          </Button>
        </Link>
      }
    />
  )
}
