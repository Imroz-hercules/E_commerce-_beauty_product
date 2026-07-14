import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES } from '@/constants'
import { ordersApi, type Order } from '@/api/orders'
import { formatPrice, formatDate } from '@/utils'
import { imageService } from '@/services/media/imageService'
import { toast } from '@/store'

function statusVariant(status: string): 'success' | 'warning' | 'danger' | 'info' | 'default' {
  const value = status.toLowerCase()
  if (['delivered', 'confirmed', 'captured', 'paid'].includes(value)) return 'success'
  if (['cancelled', 'refunded', 'failed'].includes(value)) return 'danger'
  if (['pending', 'processing', 'packed', 'created'].includes(value)) return 'warning'
  if (value === 'shipped') return 'info'
  return 'default'
}

function canCancel(order: Order) {
  const status = order.status.toLowerCase()
  return !['cancelled', 'delivered', 'refunded', 'returned', 'shipped'].includes(status)
}

export function OrderDetailsPage() {
  const { id = '' } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [timeline, setTimeline] = useState<
    Array<{ event?: string; label?: string; notes?: string | null; created_at?: string; status?: string | null }>
  >([])

  useEffect(() => {
    if (!id) return
    let active = true
    void (async () => {
      setLoading(true)
      try {
        const [detail, timelinePayload] = await Promise.all([
          ordersApi.getById(id),
          ordersApi.timeline(id).catch(() => null),
        ])
        if (!active) return
        setOrder(detail)
        const events = (timelinePayload?.events as typeof timeline) ?? []
        setTimeline(events)
      } catch (error) {
        if (active) {
          setOrder(null)
          toast({
            title: error instanceof Error ? error.message : 'Failed to load order',
            variant: 'danger',
          })
        }
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [id])

  const handleCancel = async () => {
    if (!order || !canCancel(order)) return
    setCancelling(true)
    try {
      const updated = await ordersApi.cancel(order.id)
      setOrder(updated)
      toast({ title: 'Order cancelled', variant: 'success' })
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Cancel failed',
        variant: 'danger',
      })
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <PageContainer>
        <PageHeader
          title="Order details"
          showBack
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Orders', href: ROUTES.ORDERS },
            { label: '…' },
          ]}
        />
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      </PageContainer>
    )
  }

  if (!order) {
    return (
      <PageContainer>
        <PageHeader
          title="Order not found"
          showBack
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Orders', href: ROUTES.ORDERS },
            { label: 'Not found' },
          ]}
        />
        <p className="text-sm text-text-muted">
          We couldn’t find that order.{' '}
          <Link to={ROUTES.ORDERS} className="text-primary hover:underline">
            Back to orders
          </Link>
        </p>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title={order.orderNumber || 'Order details'}
        description={`Placed ${order.createdAt ? formatDate(order.createdAt) : '—'}`}
        showBack
        breadcrumbs={[
          { label: 'Home', href: ROUTES.HOME },
          { label: 'Orders', href: ROUTES.ORDERS },
          { label: order.orderNumber || id },
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
            <Badge variant={statusVariant(order.paymentStatus)}>{order.paymentStatus}</Badge>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <section className="border border-border bg-surface p-4 sm:p-5">
            <h2 className="font-display text-lg font-semibold text-text">Items</h2>
            {order.items.length ? (
              <ul className="mt-4 divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                    {item.thumbnailUrl ? (
                      <img
                        src={imageService.resolveUrl(item.thumbnailUrl)}
                        alt=""
                        className="size-16 object-cover"
                      />
                    ) : (
                      <div className="size-16 bg-gray-100" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-text">{item.productName}</p>
                      <p className="text-xs text-text-muted">SKU {item.sku || '—'} · Qty {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-text">{formatPrice(item.lineTotal)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-text-muted">No line items on this order.</p>
            )}
          </section>

          {timeline.length ? (
            <section className="border border-border bg-surface p-4 sm:p-5">
              <h2 className="font-display text-lg font-semibold text-text">Timeline</h2>
              <ol className="mt-4 space-y-3">
                {timeline.map((event, index) => (
                  <li key={`${event.created_at}-${index}`} className="border-l-2 border-border pl-4">
                    <p className="text-sm font-medium text-text">
                      {event.label || event.event || event.status || 'Update'}
                    </p>
                    {event.notes ? <p className="text-sm text-text-muted">{event.notes}</p> : null}
                    {event.created_at ? (
                      <p className="text-xs text-text-muted">{formatDate(event.created_at)}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <section className="border border-border bg-surface p-4 sm:p-5">
            <h2 className="font-display text-lg font-semibold text-text">Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Shipping</dt>
                <dd>{formatPrice(order.shippingAmount)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-text-muted">Tax</dt>
                <dd>{formatPrice(order.taxAmount)}</dd>
              </div>
              {order.discountAmount > 0 ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-text-muted">Discount</dt>
                  <dd>−{formatPrice(order.discountAmount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3 border-t border-border pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
            {order.couponCode ? (
              <p className="mt-3 text-xs text-text-muted">Coupon: {order.couponCode}</p>
            ) : null}
            {order.invoiceNumber ? (
              <p className="mt-1 text-xs text-text-muted">Invoice: {order.invoiceNumber}</p>
            ) : null}
          </section>

          <div className="flex flex-col gap-2">
            {canCancel(order) ? (
              <Button type="button" variant="outline" disabled={cancelling} onClick={() => void handleCancel()}>
                {cancelling ? 'Cancelling…' : 'Cancel order'}
              </Button>
            ) : null}
            <Link to={ROUTES.ORDERS}>
              <Button type="button" variant="ghost" className="w-full">
                All orders
              </Button>
            </Link>
          </div>
        </aside>
      </div>
    </PageContainer>
  )
}
