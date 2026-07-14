import { useParams } from 'react-router-dom'
import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { ROUTES } from '@/constants'

export function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>()

  return (
    <PlaceholderPage
      title="Order Details"
      description={id ? `Order ID: ${id}` : 'Order details placeholder.'}
      showBack
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'Orders', href: ROUTES.ORDERS },
        { label: id ?? 'Details' },
      ]}
    />
  )
}
