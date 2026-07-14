import { Link, useSearchParams } from 'react-router-dom'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/Button'
import { ROUTES, orderDetailsPath } from '@/constants'

export function PaymentSuccessPage() {
  const [params] = useSearchParams()
  const orderId = params.get('orderId') || params.get('order_id')

  return (
    <PageContainer size="md">
      <PageHeader
        title="Payment successful"
        description="Thank you — your payment was received and your order is being prepared."
        breadcrumbs={[
          { label: 'Home', href: ROUTES.HOME },
          { label: 'Payment Success' },
        ]}
      />
      <div className="space-y-4 border border-border bg-surface p-6 text-center">
        <p className="text-text-muted">You can track shipping and details from your orders list.</p>
        <div className="flex flex-wrap justify-center gap-3">
          {orderId ? (
            <Link to={orderDetailsPath(orderId)}>
              <Button type="button">View order</Button>
            </Link>
          ) : (
            <Link to={ROUTES.ORDERS}>
              <Button type="button">My orders</Button>
            </Link>
          )}
          <Link to={ROUTES.PRODUCTS}>
            <Button type="button" variant="outline">
              Continue shopping
            </Button>
          </Link>
        </div>
      </div>
    </PageContainer>
  )
}
