import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { ROUTES, orderDetailsPath } from '@/constants'
import { ordersApi, type Order } from '@/api/orders'
import { formatPrice, formatDate } from '@/utils'
import { toast } from '@/store'

function statusVariant(status: string): 'success' | 'warning' | 'danger' | 'info' | 'default' {
  const value = status.toLowerCase()
  if (value === 'delivered' || value === 'confirmed') return 'success'
  if (value === 'cancelled' || value === 'refunded') return 'danger'
  if (value === 'pending' || value === 'processing' || value === 'packed') return 'warning'
  if (value === 'shipped') return 'info'
  return 'default'
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void (async () => {
      setLoading(true)
      try {
        const result = await ordersApi.list({ page: 1, page_size: 50 })
        if (active) setOrders(result.items)
      } catch (error) {
        toast({
          title: error instanceof Error ? error.message : 'Failed to load orders',
          variant: 'danger',
        })
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <PageContainer>
      <PageHeader
        title="My orders"
        description="Track purchases and open any order for full details."
        breadcrumbs={[
          { label: 'Home', href: ROUTES.HOME },
          { label: 'Orders' },
        ]}
      />

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : !orders.length ? (
        <EmptyState
          title="No orders yet"
          description="When you place an order, it will show up here."
          action={
            <Link to={ROUTES.PRODUCTS}>
              <Button type="button">Continue shopping</Button>
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto border border-border">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-border bg-gray-50 text-xs tracking-wide text-text-muted uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id} className="bg-surface">
                  <td className="px-4 py-3 font-medium text-text">{order.orderNumber || order.id.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-text-muted">
                    {order.createdAt ? formatDate(order.createdAt) : '—'}
                  </td>
                  <td className="px-4 py-3 text-text-muted">{order.itemCount || order.items.length}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(order.total)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusVariant(order.paymentStatus)}>{order.paymentStatus}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={orderDetailsPath(order.id)} className="font-medium text-primary hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageContainer>
  )
}
