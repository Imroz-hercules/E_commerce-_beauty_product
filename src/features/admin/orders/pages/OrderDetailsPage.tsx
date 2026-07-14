import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AdminPage,
  AdminCard,
  StatusBadge,
  formatCurrency,
  formatDateTime,
  type AdminOrder,
  type OrderStatus,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { orderService } from '../services/orderService'

export function OrderDetailsPage() {
  const { id = '' } = useParams()
  const [order, setOrder] = useState<AdminOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [nextStatus, setNextStatus] = useState<OrderStatus | ''>('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    const data = await orderService.getById(id)
    setOrder(data)
    const options = data ? orderService.nextStatuses(data.status) : []
    setNextStatus(options[0] ?? '')
    setLoading(false)
  }, [id])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const handleUpdateStatus = async () => {
    if (!order || !nextStatus) return
    setSaving(true)
    try {
      const updated = await orderService.updateStatus(order.id, nextStatus, note.trim() || undefined)
      setOrder(updated)
      setNote('')
      const options = orderService.nextStatuses(updated.status)
      setNextStatus(options[0] ?? '')
      toast({ title: `Status updated to ${nextStatus}`, variant: 'success' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <AdminPage title="Order" breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Orders', href: ROUTES.ADMIN_ORDERS }, { label: '…' }]}>
        <p className="text-sm text-text-muted">Loading order…</p>
      </AdminPage>
    )
  }

  if (!order) {
    return (
      <AdminPage title="Order not found" breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Orders', href: ROUTES.ADMIN_ORDERS }, { label: 'Not found' }]}>
        <p className="text-sm text-text-muted">
          No order with that id.{' '}
          <Link to={ROUTES.ADMIN_ORDERS} className="text-primary hover:underline">
            Back to orders
          </Link>
        </p>
      </AdminPage>
    )
  }

  const nextOptions = orderService.nextStatuses(order.status)

  return (
    <AdminPage
      title={order.orderNumber}
      description={`${order.customerName} · ${formatDateTime(order.createdAt)}`}
      breadcrumbs={[
        { label: 'Admin', href: ROUTES.ADMIN_DASHBOARD },
        { label: 'Orders', href: ROUTES.ADMIN_ORDERS },
        { label: order.orderNumber },
      ]}
      actions={<StatusBadge status={order.status} />}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <AdminCard title="Items">
            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.sku} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <img src={item.thumbnail} alt="" className="size-12 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-text">{item.name}</p>
                    <p className="text-xs text-text-muted">
                      {item.sku} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium">{formatCurrency(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
          </AdminCard>

          <AdminCard title="Timeline">
            <ol className="relative space-y-4 border-l border-border pl-4">
              {[...order.timeline]
                .sort((a, b) => a.at.localeCompare(b.at))
                .map((event) => (
                  <li key={event.id} className="relative">
                    <span className="absolute -left-[1.375rem] mt-1.5 size-2.5 rounded-full bg-primary" />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={event.status} />
                      <span className="text-sm font-medium text-text">{event.label}</span>
                    </div>
                    <p className="mt-1 text-xs text-text-muted">{formatDateTime(event.at)}</p>
                    {event.note ? <p className="mt-1 text-sm text-text-muted">{event.note}</p> : null}
                  </li>
                ))}
            </ol>
          </AdminCard>
        </div>

        <div className="space-y-4">
          <AdminCard title="Summary">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-text-muted">Subtotal</dt>
                <dd>{formatCurrency(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-text-muted">Shipping</dt>
                <dd>{formatCurrency(order.shipping)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-text-muted">Tax</dt>
                <dd>{formatCurrency(order.tax)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-text-muted">Discount</dt>
                <dd>−{formatCurrency(order.discount)}</dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-border pt-2 font-semibold">
                <dt>Total</dt>
                <dd>{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </AdminCard>

          <AdminCard title="Customer">
            <p className="font-medium text-text">{order.customerName}</p>
            <p className="text-sm text-text-muted">{order.customerEmail}</p>
            <p className="mt-2 text-sm text-text">{order.shippingAddress}</p>
            <p className="mt-2 text-xs text-text-muted">Payment: {order.paymentMethod}</p>
          </AdminCard>

          <AdminCard title="Update status">
            {nextOptions.length === 0 ? (
              <p className="text-sm text-text-muted">No further status transitions.</p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="order-next-status" className="text-sm font-medium text-text">
                    Next status
                  </label>
                  <select
                    id="order-next-status"
                    className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                  >
                    {nextOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <Textarea
                  label="Note (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                />
                <Button type="button" className="w-full" onClick={() => void handleUpdateStatus()} disabled={saving || !nextStatus}>
                  {saving ? 'Updating…' : 'Update status'}
                </Button>
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    </AdminPage>
  )
}
