import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'

export function EmptyWishlist() {
  return (
    <EmptyState
      icon={<Heart className="h-12 w-12" />}
      title="Your wishlist is empty"
      description="Save products you love and move them to cart when you’re ready."
      action={
        <Link to={ROUTES.PRODUCTS}>
          <Button type="button">Browse products</Button>
        </Link>
      }
    />
  )
}
