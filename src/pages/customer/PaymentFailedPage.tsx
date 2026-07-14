import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { ROUTES } from '@/constants'

export function PaymentFailedPage() {
  return (
    <PlaceholderPage
      title="Payment Failed"
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'Payment Failed' },
      ]}
    />
  )
}
