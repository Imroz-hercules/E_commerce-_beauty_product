import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { AdminPage, AdminCard, formatCurrency } from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { getInvoice, createReturn, listHistory } from '../services/billingService'
import type { Invoice } from '../types/billing'

export function ReturnsPage() {
  const [searchParams] = useSearchParams()
  const [invoiceSearch, setInvoiceSearch] = useState('')
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [returnItems, setReturnItems] = useState<
    Array<{ orderItemId: string; quantity: number; max: number; productName: string }>
  >([])
  const [quickAmount, setQuickAmount] = useState('')
  const [reason, setReason] = useState('')
  const [refundMethod, setRefundMethod] = useState<'cash' | 'original'>('original')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const loadByOrderId = async (orderId: string) => {
    setLoading(true)
    setError(null)
    setSuccess(false)
    try {
      const result = await getInvoice(orderId)
      setInvoice(result)
      setReturnItems([])
      setQuickAmount(String(result.total))
      setReason('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invoice not found')
      setInvoice(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const orderId = searchParams.get('orderId')
    if (orderId) {
      setInvoiceSearch(orderId)
      void loadByOrderId(orderId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once from query
  }, [searchParams])

  const handleSearchInvoice = async () => {
    if (!invoiceSearch.trim()) {
      setError('Please enter an invoice or order ID')
      return
    }
    setLoading(true)
    setError(null)
    setSuccess(false)
    try {
      try {
        const direct = await getInvoice(invoiceSearch.trim())
        setInvoice(direct)
        setReturnItems([])
        setQuickAmount(String(direct.total))
        return
      } catch {
        /* search history */
      }
      const history = await listHistory({ search: invoiceSearch.trim(), limit: 5 })
      const match = history.rows[0]
      if (!match) throw new Error('Invoice not found')
      const result = await getInvoice(match.orderId)
      setInvoice(result)
      setReturnItems([])
      setQuickAmount(String(result.total))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invoice not found')
      setInvoice(null)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleItem = (orderItemId: string, maxQty: number, productName: string) => {
    const existing = returnItems.find((i) => i.orderItemId === orderItemId)
    if (existing) {
      setReturnItems(returnItems.filter((i) => i.orderItemId !== orderItemId))
    } else {
      setReturnItems([...returnItems, { orderItemId, quantity: 1, max: maxQty, productName }])
    }
  }

  const handleQuantityChange = (orderItemId: string, quantity: number) => {
    setReturnItems(
      returnItems.map((item) =>
        item.orderItemId === orderItemId
          ? { ...item, quantity: Math.max(1, Math.min(quantity, item.max)) }
          : item,
      ),
    )
  }

  const handleSubmitReturn = async () => {
    if (!invoice) return
    const isQuick = invoice.orderType === 'quick_payment'
    if (!isQuick && returnItems.length === 0) {
      setError('Please select at least one item to return')
      return
    }
    if (!reason.trim()) {
      setError('Please provide a reason for the return')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      await createReturn({
        orderId: invoice.orderId,
        reason: reason.trim(),
        refundMethod,
        items: isQuick
          ? undefined
          : returnItems.map((item) => ({
              orderItemId: item.orderItemId,
              quantity: item.quantity,
            })),
        amount: isQuick ? Number(quickAmount) || invoice.total : undefined,
      })
      setSuccess(true)
      setInvoice(null)
      setReturnItems([])
      setReason('')
      setInvoiceSearch('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create return')
    } finally {
      setSubmitting(false)
    }
  }

  const isQuickPayment = invoice?.orderType === 'quick_payment'

  return (
    <AdminPage title="Returns" description="Process product returns and Quick Payment refunds">
      <AdminCard title="Find Sale">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={invoiceSearch}
            onChange={(e) => setInvoiceSearch(e.target.value)}
            placeholder="Order ID or invoice number"
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleSearchInvoice()
            }}
            className="min-w-0 flex-1"
          />
          <Button
            type="button"
            onClick={() => void handleSearchInvoice()}
            disabled={loading}
            className="w-full shrink-0 sm:w-auto"
          >
            <Search className="mr-2 h-4 w-4" />
            {loading ? 'Searching…' : 'Search'}
          </Button>
        </div>
        {error ? <div className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
        {success ? (
          <div className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            Return processed successfully.
          </div>
        ) : null}
      </AdminCard>

      {invoice ? (
        <AdminCard title={`Return · ${invoice.invoiceNumber || invoice.orderNumber}`}>
          <div className="mb-4 text-sm text-text-muted">
            Customer: {invoice.customerName} · Total {formatCurrency(invoice.total)} · Channel{' '}
            {invoice.salesChannel}
          </div>

          {isQuickPayment ? (
            <div className="mb-4 space-y-2">
              <p className="text-sm">{invoice.description}</p>
              <label className="block text-sm font-medium text-text">Refund amount</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={quickAmount}
                onChange={(e) => setQuickAmount(e.target.value)}
              />
            </div>
          ) : (
            <div className="mb-4 space-y-2">
              {invoice.items.map((item) => {
                if (!item.orderItemId) return null
                const selected = returnItems.find((r) => r.orderItemId === item.orderItemId)
                return (
                  <div
                    key={item.orderItemId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3"
                  >
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(selected)}
                        onChange={() =>
                          handleToggleItem(item.orderItemId!, item.quantity, item.productName)
                        }
                      />
                      <span className="text-sm font-medium">{item.productName}</span>
                      <span className="text-xs text-text-muted">
                        Sold {item.quantity} · {formatCurrency(item.lineTotal)}
                      </span>
                    </label>
                    {selected ? (
                      <Input
                        type="number"
                        className="w-24"
                        min={1}
                        max={item.quantity}
                        value={selected.quantity}
                        onChange={(e) =>
                          handleQuantityChange(item.orderItemId!, Number(e.target.value) || 1)
                        }
                      />
                    ) : null}
                  </div>
                )
              })}
            </div>
          )}

          <div className="mb-4 space-y-2">
            <label className="block text-sm font-medium text-text">Reason</label>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" />
          </div>

          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-text">Refund method</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={refundMethod === 'cash'}
                  onChange={() => setRefundMethod('cash')}
                />
                Cash
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={refundMethod === 'original'}
                  onChange={() => setRefundMethod('original')}
                />
                Original / UPI
              </label>
            </div>
          </div>

          <Button type="button" onClick={() => void handleSubmitReturn()} disabled={submitting}>
            {submitting ? 'Processing…' : 'Confirm Return'}
          </Button>
        </AdminCard>
      ) : null}
    </AdminPage>
  )
}
