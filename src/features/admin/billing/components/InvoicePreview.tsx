import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDateTime } from '@/features/admin/shared'
import type { Invoice } from '../types/billing'

interface InvoicePreviewProps {
  invoice: Invoice
}

export function InvoicePreview({ invoice }: InvoicePreviewProps) {
  const handlePrint = () => {
    window.print()
  }

  const isQuickPayment = invoice.orderType === 'quick_payment'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <h3 className="text-lg font-semibold text-text">
          {isQuickPayment ? 'Payment Receipt' : 'Invoice'}
        </h3>
        <Button type="button" size="sm" onClick={handlePrint}>
          <Printer className="mr-2 h-4 w-4" />
          Print
        </Button>
      </div>

      <div className="invoice-print-root rounded-lg border border-border bg-white p-6 shadow-sm print:border-0 print:p-0 print:shadow-none">
        <div className="space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text">
                {isQuickPayment ? 'Receipt' : 'Tax Invoice'}
              </h1>
              <p className="text-sm text-text-muted">
                {invoice.invoiceNumber || invoice.orderNumber || invoice.orderId}
              </p>
            </div>
            <div className="text-right text-sm">
              <p className="text-text-muted">Date</p>
              <p className="font-medium text-text">{formatDateTime(invoice.createdAt)}</p>
            </div>
          </div>

          <div className="grid gap-4 border-t border-b border-border py-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase text-text-muted">Customer</p>
              <p className="font-medium text-text">{invoice.customerName}</p>
              {invoice.customerPhone ? (
                <p className="text-sm text-text-muted">{invoice.customerPhone}</p>
              ) : null}
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold uppercase text-text-muted">Payment</p>
              <p className="font-medium text-text">{invoice.paymentMode ?? '—'}</p>
              {invoice.qrReference ? (
                <p className="text-sm text-text-muted">Ref: {invoice.qrReference}</p>
              ) : null}
            </div>
          </div>

          {isQuickPayment && invoice.description ? (
            <div>
              <p className="text-xs font-semibold uppercase text-text-muted">Description</p>
              <p className="text-sm text-text">{invoice.description}</p>
            </div>
          ) : null}

          {!isQuickPayment && invoice.items.length > 0 ? (
            <div className="min-w-0 overflow-x-auto">
              <table className="w-full min-w-[20rem] text-sm">
                <thead className="border-b border-border">
                  <tr>
                    <th className="px-2 py-2 text-left font-medium text-text">Item</th>
                    <th className="px-2 py-2 text-center font-medium text-text">Qty</th>
                    <th className="px-2 py-2 text-right font-medium text-text">Price</th>
                    <th className="hidden px-2 py-2 text-right font-medium text-text sm:table-cell">GST</th>
                    <th className="px-2 py-2 text-right font-medium text-text">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, index) => (
                    <tr key={`${item.sku}-${index}`} className="border-b border-border/60">
                      <td className="px-2 py-2">
                        <p className="font-medium text-text">{item.productName}</p>
                        <p className="text-xs text-text-muted">
                          {item.sku}
                          {item.hsnCode ? ` · HSN ${item.hsnCode}` : ''}
                        </p>
                        <p className="mt-0.5 text-xs text-text-muted sm:hidden">
                          GST {item.gstPercent}% ({formatCurrency(item.taxAmount)})
                        </p>
                      </td>
                      <td className="px-2 py-2 text-center">{item.quantity}</td>
                      <td className="px-2 py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                      <td className="hidden px-2 py-2 text-right sm:table-cell">
                        {item.gstPercent}% ({formatCurrency(item.taxAmount)})
                      </td>
                      <td className="px-2 py-2 text-right font-medium">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="ml-auto w-full max-w-xs space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">Subtotal</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>
            {invoice.discountAmount > 0 ? (
              <div className="flex justify-between">
                <span className="text-text-muted">Discount</span>
                <span>-{formatCurrency(invoice.discountAmount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between">
              <span className="text-text-muted">GST</span>
              <span>{formatCurrency(invoice.taxAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
              <span>Grand Total</span>
              <span>{formatCurrency(invoice.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
