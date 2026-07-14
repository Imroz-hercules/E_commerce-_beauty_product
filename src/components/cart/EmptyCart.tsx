import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'

export function EmptyCart() {
  return (
    <EmptyState
      icon={<ShoppingBag className="h-12 w-12" />}
      title="Your cart is empty"
      description="Looks like you haven’t added anything yet. Explore products and start your ritual."
      action={
        <Link to={ROUTES.PRODUCTS}>
          <Button type="button">Continue shopping</Button>
        </Link>
      }
    />
  )
}
