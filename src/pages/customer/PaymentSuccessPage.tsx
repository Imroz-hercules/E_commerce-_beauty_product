import { PlaceholderPage } from '@/components/common/PlaceholderPage'
import { ROUTES } from '@/constants'

export function PaymentSuccessPage() {
  return (
    <PlaceholderPage
      title="Payment Success"
      breadcrumbs={[
        { label: 'Home', href: ROUTES.HOME },
        { label: 'Payment Success' },
      ]}
    />
  )
}
