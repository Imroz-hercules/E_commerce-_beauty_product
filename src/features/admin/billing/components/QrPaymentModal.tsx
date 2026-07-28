import { ExternalLink, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatCurrency } from '@/features/admin/shared'

interface QrPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  amount: number
  qrImageUrl: string
  paymentLinkUrl?: string
  status: 'waiting' | 'success' | 'failed' | 'cancelled'
  onRefresh?: () => void
  onCancel?: () => void
}

export function QrPaymentModal({
  isOpen,
  onClose,
  amount,
  qrImageUrl,
  paymentLinkUrl,
  status,
  onRefresh,
  onCancel,
}: QrPaymentModalProps) {
  const handleClose = () => {
    if (status !== 'waiting') {
      onClose()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Scan to Pay (Razorpay)">
      <div className="space-y-4">
        <div className="text-center">
          <p className="text-sm text-text-muted">Amount to pay</p>
          <p className="text-2xl font-bold text-primary">{formatCurrency(amount)}</p>
          <p className="mt-1 text-xs text-text-muted">Test mode — use Razorpay test UPI / cards</p>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-[16rem] rounded-lg border border-border bg-white p-3 sm:p-4">
            <img
              src={qrImageUrl}
              alt="Payment QR Code"
              className="mx-auto h-auto w-full max-w-[14rem] object-contain"
            />
          </div>
        </div>

        {paymentLinkUrl ? (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => window.open(paymentLinkUrl, '_blank', 'noopener,noreferrer')}
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Open Razorpay payment page
          </Button>
        ) : null}

        {status === 'waiting' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2">
              <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              <p className="text-sm text-text-muted">Waiting for payment…</p>
            </div>
            <div className="flex gap-2">
              {onRefresh ? (
                <Button type="button" variant="outline" className="flex-1" onClick={onRefresh}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
              ) : null}
              {onCancel ? (
                <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        {status === 'success' ? (
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <p className="font-semibold text-green-700">Payment Successful!</p>
            <p className="text-sm text-green-600">Invoice has been generated</p>
          </div>
        ) : null}

        {status === 'failed' ? (
          <div className="rounded-lg bg-red-50 p-4 text-center">
            <p className="font-semibold text-red-700">Payment Failed</p>
            <p className="text-sm text-red-600">Please try again or use another method</p>
          </div>
        ) : null}

        {status === 'cancelled' ? (
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <p className="font-semibold text-text-muted">Payment Cancelled</p>
          </div>
        ) : null}

        {status !== 'waiting' ? (
          <Button type="button" className="w-full" onClick={onClose}>
            Close
          </Button>
        ) : null}
      </div>
    </Modal>
  )
}
