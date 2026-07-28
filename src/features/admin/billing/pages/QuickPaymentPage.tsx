import { useState, useCallback } from 'react'
import { AdminPage, AdminCard, formatCurrency } from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ApiErrorHandler } from '@/api/errors'
import { BillingTabs } from '../components/BillingTabs'
import { CustomerPicker } from '../components/CustomerPicker'
import { QrPaymentModal } from '../components/QrPaymentModal'
import { InvoicePreview } from '../components/InvoicePreview'
import { usePaymentStatusPoll } from '../hooks/usePaymentStatusPoll'
import { quickPayment, getInvoice, cancelPayment } from '../services/billingService'
import { isPaymentSuccess } from '../types/billing'
import type { PaymentMode, Invoice, QrPaymentResponse } from '../types/billing'

type PaymentState = 'idle' | 'processing' | 'qr' | 'success'

export function QuickPaymentPage() {
  const [customerId, setCustomerId] = useState<string | undefined>()
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('CASH')
  const [paymentState, setPaymentState] = useState<PaymentState>('idle')
  const [qrData, setQrData] = useState<QrPaymentResponse | null>(null)
  const [qrStatus, setQrStatus] = useState<'waiting' | 'success' | 'failed' | 'cancelled'>('waiting')
  const [receipt, setReceipt] = useState<Invoice | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    const amountNum = parseFloat(amount)
    if (!description.trim()) {
      setError('Description is required')
      return
    }
    if (!amountNum || amountNum <= 0) {
      setError('Amount must be greater than 0')
      return
    }

    setPaymentState('processing')
    setError(null)

    try {
      const result = await quickPayment({
        customerId,
        description: description.trim(),
        amount: amountNum,
        paymentMode: paymentMode === 'CASH' ? 'cash' : 'upi',
      })

      if ('qrImageUrl' in result) {
        setQrData(result)
        setQrStatus('waiting')
        setPaymentState('qr')
      } else {
        setReceipt(result)
        setPaymentState('success')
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
            setReceipt(await getInvoice(qrData.orderId))
          } catch {
            /* optional */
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

  const handleReset = () => {
    setDescription('')
    setAmount('')
    setPaymentMode('CASH')
    setPaymentState('idle')
    setQrData(null)
    setReceipt(null)
    setError(null)
    setQrStatus('waiting')
  }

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

  return (
    <AdminPage title="Quick Payment" description="Collect payments without inventory (services, advances, misc)">
      <BillingTabs />

      {paymentState === 'success' && receipt ? (
        <AdminCard>
          <InvoicePreview invoice={receipt} />
          <div className="mt-4 print:hidden">
            <Button type="button" onClick={handleReset}>
              New Payment
            </Button>
          </div>
        </AdminCard>
      ) : (
        <AdminCard title="Collect Payment">
          <div className="mx-auto w-full max-w-lg space-y-4">
            <CustomerPicker value={customerId} onChange={setCustomerId} />

            <div>
              <label className="mb-2 block text-sm font-medium text-text">Description</label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Salon service, advance, membership…"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-text">Amount (₹)</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-text">Payment Mode</label>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={paymentMode === 'CASH'}
                    onChange={() => setPaymentMode('CASH')}
                    className="h-4 w-4 text-primary"
                  />
                  <span className="text-sm">Cash</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={paymentMode === 'UPI'}
                    onChange={() => setPaymentMode('UPI')}
                    className="h-4 w-4 text-primary"
                  />
                  <span className="text-sm">UPI</span>
                </label>
              </div>
            </div>

            {amount ? (
              <p className="text-sm text-text-muted">Collecting {formatCurrency(Number(amount) || 0)}</p>
            ) : null}

            {error ? (
              <div className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
            ) : null}

            <Button
              type="button"
              className="w-full tracking-normal sm:tracking-[0.16em]"
              onClick={() => void handleSubmit()}
              disabled={paymentState === 'processing' || paymentState === 'qr'}
            >
              {paymentMode === 'CASH' ? 'Receive Payment' : 'Generate QR'}
            </Button>
          </div>
        </AdminCard>
      )}

      {qrData ? (
        <QrPaymentModal
          isOpen={paymentState === 'qr'}
          onClose={() => {
            setPaymentState(receipt ? 'success' : 'idle')
            if (!receipt) setQrData(null)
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
