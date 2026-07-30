import { useState, useCallback, useEffect, useRef } from 'react'
import { Plus } from 'lucide-react'
import { AdminPage, AdminCard, formatCurrency } from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ApiErrorHandler } from '@/api/errors'
import { BillingTabs } from '../components/BillingTabs'
import { BarcodeInput } from '../components/BarcodeInput'
import { CustomerPicker } from '../components/CustomerPicker'
import { ProductPickGrid } from '../components/ProductPickGrid'
import { PosCart } from '../components/PosCart'
import { QrPaymentModal } from '../components/QrPaymentModal'
import { InvoicePreview } from '../components/InvoicePreview'
import { usePaymentStatusPoll } from '../hooks/usePaymentStatusPoll'
import {
  searchProducts,
  completePosCash,
  createPosUpiQr,
  getInvoice,
  cancelPayment,
} from '../services/billingService'
import { isPaymentSuccess } from '../types/billing'
import type { CartLine, ProductSearchHit, PaymentMode, Invoice, QrPaymentResponse } from '../types/billing'

type PaymentState = 'idle' | 'processing' | 'qr' | 'success'

export function PosBillingPage() {
  const [customerId, setCustomerId] = useState<string | undefined>()
  const [searchQuery, setSearchQuery] = useState('')
  const [products, setProducts] = useState<ProductSearchHit[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [cart, setCart] = useState<CartLine[]>([])
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('CASH')
  const [paymentState, setPaymentState] = useState<PaymentState>('idle')
  const [qrData, setQrData] = useState<QrPaymentResponse | null>(null)
  const [qrStatus, setQrStatus] = useState<'waiting' | 'success' | 'failed' | 'cancelled'>('waiting')
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [error, setError] = useState<string | null>(null)
  const searchRequestId = useRef(0)

  const totals = cart.reduce(
    (acc, line) => {
      const lineSubtotal = line.price * line.quantity
      const lineTax = (lineSubtotal * line.gstPercent) / 100
      acc.subtotal += lineSubtotal
      acc.gst += lineTax
      return acc
    },
    { subtotal: 0, gst: 0 },
  )
  const discount = 0
  const grandTotal = totals.subtotal + totals.gst - discount

  const runProductSearch = useCallback(async (query: string) => {
    const requestId = ++searchRequestId.current
    setIsSearching(true)
    setError(null)
    try {
      const results = await searchProducts(query)
      if (requestId !== searchRequestId.current) return
      setProducts(results)
      setHasSearched(true)
    } catch (err) {
      if (requestId !== searchRequestId.current) return
      setError(ApiErrorHandler.extractMessage(err, 'Search failed'))
      setProducts([])
      setHasSearched(true)
    } finally {
      if (requestId === searchRequestId.current) {
        setIsSearching(false)
      }
    }
  }, [])

  // Load catalog on open + live search as the cashier types
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void runProductSearch(searchQuery)
    }, searchQuery ? 300 : 0)
    return () => window.clearTimeout(timer)
  }, [searchQuery, runProductSearch])

  const handleSearch = () => {
    void runProductSearch(searchQuery)
  }

  const handleAddProduct = (product: ProductSearchHit) => {
    const existing = cart.find((line) => line.productId === product.id)
    if (existing) {
      setCart(
        cart.map((line) =>
          line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line,
        ),
      )
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          price: product.price,
          gstPercent: product.gstPercent,
          hsnCode: product.hsnCode,
          quantity: 1,
        },
      ])
    }
  }

  const handleBarcodeScan = async (barcode: string) => {
    setIsSearching(true)
    setError(null)
    try {
      const results = await searchProducts(barcode)
      const first = results[0]
      if (first) handleAddProduct(first)
      else setError('Product not found')
    } catch (err) {
      setError(ApiErrorHandler.extractMessage(err, 'Barcode scan failed'))
    } finally {
      setIsSearching(false)
    }
  }

  const handleIncrease = (index: number) => {
    setCart(cart.map((line, i) => (i === index ? { ...line, quantity: line.quantity + 1 } : line)))
  }

  const handleDecrease = (index: number) => {
    const current = cart[index]
    if (!current) return
    if (current.quantity > 1) {
      setCart(cart.map((line, i) => (i === index ? { ...line, quantity: line.quantity - 1 } : line)))
    } else {
      setCart(cart.filter((_, i) => i !== index))
    }
  }

  const handleRemove = (index: number) => {
    setCart(cart.filter((_, i) => i !== index))
  }

  const handleNewBill = () => {
    setCart([])
    setCustomerId(undefined)
    setPaymentMode('CASH')
    setPaymentState('idle')
    setQrData(null)
    setInvoice(null)
    setError(null)
    setProducts([])
    setSearchQuery('')
    setQrStatus('waiting')
  }

  const salePayload = () => ({
    customerId,
    items: cart.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.price,
    })),
    discountAmount: discount > 0 ? discount : undefined,
  })

  const handleCompleteSale = async () => {
    if (cart.length === 0) {
      setError('Cart is empty')
      return
    }
    setPaymentState('processing')
    setError(null)
    try {
      if (paymentMode === 'CASH') {
        setInvoice(await completePosCash(salePayload()))
        setPaymentState('success')
      } else {
        const result = await createPosUpiQr(salePayload())
        setQrData(result)
        setQrStatus('waiting')
        setPaymentState('qr')
      }
    } catch (err) {
      setError(ApiErrorHandler.extractMessage(err, 'Payment failed'))
      setPaymentState('idle')
    }
  }

  const handleQrStatusChange = useCallback(
    async (status: string) => {
      if (isPaymentSuccess(status)) {
        setQrStatus('success')
        if (qrData?.orderId) {
          try {
            setInvoice(await getInvoice(qrData.orderId))
          } catch {
            /* invoice fetch optional at success */
          }
        }
        setPaymentState('success')
      } else if (status === 'failed') {
        setQrStatus('failed')
      } else if (status === 'cancelled') {
        setQrStatus('cancelled')
      }
    },
    [qrData?.orderId],
  )

  usePaymentStatusPoll({
    paymentId: qrData?.paymentId || null,
    enabled: paymentState === 'qr' && qrStatus === 'waiting',
    onStatusChange: (status) => {
      void handleQrStatusChange(status)
    },
  })

  const handleQrCancel = async () => {
    if (qrData?.paymentId) {
      try {
        await cancelPayment(qrData.paymentId)
      } catch {
        /* ignore */
      }
    }
    setPaymentState('idle')
    setQrData(null)
    setQrStatus('waiting')
  }

  const isProcessing = paymentState === 'processing' || paymentState === 'qr'

  return (
    <AdminPage title="Billing" description="Search products, add to bill, and take cash or UPI payment.">
      <BillingTabs />

      {paymentState === 'success' && invoice ? (
        <AdminCard>
          <InvoicePreview invoice={invoice} />
          <div className="mt-4 print:hidden">
            <Button type="button" onClick={handleNewBill}>
              <Plus className="mr-2 h-4 w-4" />
              New Bill
            </Button>
          </div>
        </AdminCard>
      ) : (
        <div className="grid min-w-0 gap-4 lg:grid-cols-2 lg:gap-6">
          <div className="min-w-0 space-y-4 sm:space-y-6">
            <AdminCard
              title="New Bill"
              actions={
                <Button type="button" size="sm" onClick={handleNewBill} className="w-full sm:w-auto">
                  New Bill
                </Button>
              }
            >
              <div className="space-y-4">
                <CustomerPicker
                  value={customerId}
                  onChange={setCustomerId}
                  disabled={isProcessing || cart.length > 0}
                />
                <div>
                  <label className="mb-2 block text-sm font-medium text-text">Barcode Scanner</label>
                  <BarcodeInput onScan={handleBarcodeScan} disabled={isProcessing} />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-text">Product Search</label>
                  <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
                    <Input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by name or SKU..."
                      disabled={isProcessing}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void handleSearch()
                      }}
                      className="min-w-0 flex-1"
                    />
                    <Button
                      type="button"
                      onClick={handleSearch}
                      disabled={isSearching || isProcessing}
                      className="w-full shrink-0 sm:w-auto"
                    >
                      {isSearching ? 'Searching...' : 'Search'}
                    </Button>
                  </div>
                </div>
                {error ? (
                  <div className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
                ) : null}
              </div>
            </AdminCard>

            <AdminCard title="Products">
              <ProductPickGrid
                products={products}
                onAdd={handleAddProduct}
                disabled={isProcessing}
                isLoading={isSearching}
                hasSearched={hasSearched}
                query={searchQuery}
              />
            </AdminCard>
          </div>

          <div className="min-w-0 space-y-4 sm:space-y-6">
            <AdminCard title="Cart">
              <PosCart
                lines={cart}
                onIncrease={handleIncrease}
                onDecrease={handleDecrease}
                onRemove={handleRemove}
                subtotal={totals.subtotal}
                gstAmount={totals.gst}
                discount={discount}
                grandTotal={grandTotal}
                disabled={isProcessing}
              />
            </AdminCard>

            {cart.length > 0 ? (
              <AdminCard title="Payment" className="lg:sticky lg:top-4">
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-text">Payment Mode</label>
                    <div className="flex flex-wrap gap-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="payment-mode"
                          checked={paymentMode === 'CASH'}
                          onChange={() => setPaymentMode('CASH')}
                          disabled={isProcessing}
                          className="h-4 w-4 text-primary"
                        />
                        <span className="text-sm">Cash</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="payment-mode"
                          checked={paymentMode === 'UPI'}
                          onChange={() => setPaymentMode('UPI')}
                          disabled={isProcessing}
                          className="h-4 w-4 text-primary"
                        />
                        <span className="text-sm">UPI</span>
                      </label>
                    </div>
                  </div>
                  <p className="text-sm text-text-muted">Total {formatCurrency(grandTotal)}</p>
                  <Button
                    type="button"
                    className="w-full tracking-normal sm:tracking-[0.16em]"
                    onClick={() => void handleCompleteSale()}
                    disabled={isProcessing || cart.length === 0}
                  >
                    {paymentMode === 'CASH' ? 'Complete Sale' : 'Generate QR'}
                  </Button>
                </div>
              </AdminCard>
            ) : null}
          </div>
        </div>
      )}

      {qrData ? (
        <QrPaymentModal
          isOpen={paymentState === 'qr'}
          onClose={() => {
            setPaymentState(invoice ? 'success' : 'idle')
            if (!invoice) setQrData(null)
          }}
          amount={qrData.amount}
          qrImageUrl={qrData.qrImageUrl}
          paymentLinkUrl={qrData.paymentLinkUrl}
          status={qrStatus}
          onCancel={() => void handleQrCancel()}
        />
      ) : null}
    </AdminPage>
  )
}
