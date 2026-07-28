import { Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatCurrency } from '@/features/admin/shared'
import type { CartLine } from '../types/billing'

interface PosCartProps {
  lines: CartLine[]
  onIncrease: (index: number) => void
  onDecrease: (index: number) => void
  onRemove: (index: number) => void
  subtotal: number
  gstAmount: number
  discount: number
  grandTotal: number
  disabled?: boolean
}

function lineTotal(line: CartLine) {
  const lineSubtotal = line.price * line.quantity
  const lineTax = (lineSubtotal * line.gstPercent) / 100
  return lineSubtotal + lineTax
}

export function PosCart({
  lines,
  onIncrease,
  onDecrease,
  onRemove,
  subtotal,
  gstAmount,
  discount,
  grandTotal,
  disabled,
}: PosCartProps) {
  if (lines.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-surface p-6 text-center sm:p-8">
        <p className="text-sm text-text-muted">Cart is empty. Add products to get started.</p>
      </div>
    )
  }

  return (
    <div className="min-w-0 space-y-4">
      {/* Mobile: stacked line cards */}
      <ul className="space-y-3 md:hidden">
        {lines.map((line, idx) => (
          <li key={`${line.productId}-${idx}`} className="rounded-lg border border-border bg-surface p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text">{line.productName}</p>
                {line.sku ? <p className="text-xs text-text-muted">SKU: {line.sku}</p> : null}
                <p className="mt-1 text-xs text-text-muted">
                  {formatCurrency(line.price)} · GST {line.gstPercent}%
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onRemove(idx)}
                disabled={disabled}
                className="h-8 w-8 shrink-0 p-0 text-danger hover:bg-danger/10"
                aria-label={`Remove ${line.productName}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1 rounded border border-border">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onDecrease(idx)}
                  disabled={disabled}
                  className="h-8 w-8 p-0"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="min-w-8 text-center text-sm font-medium">{line.quantity}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onIncrease(idx)}
                  disabled={disabled}
                  className="h-8 w-8 p-0"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
              <p className="text-sm font-semibold text-text">{formatCurrency(lineTotal(line))}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="border-b border-border bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-text">Qty</th>
              <th className="px-3 py-2 text-left font-medium text-text">Product</th>
              <th className="px-3 py-2 text-right font-medium text-text">Price</th>
              <th className="px-3 py-2 text-right font-medium text-text">GST%</th>
              <th className="px-3 py-2 text-right font-medium text-text">Total</th>
              <th className="px-3 py-2 text-center font-medium text-text">Action</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, idx) => (
              <tr key={`${line.productId}-${idx}`} className="border-b border-border last:border-0">
                <td className="px-3 py-2">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onDecrease(idx)}
                      disabled={disabled}
                      className="h-6 w-6 p-0"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-medium">{line.quantity}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onIncrease(idx)}
                      disabled={disabled}
                      className="h-6 w-6 p-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </td>
                <td className="px-3 py-2">
                  <div>
                    <p className="font-medium text-text">{line.productName}</p>
                    {line.sku ? <p className="text-xs text-text-muted">SKU: {line.sku}</p> : null}
                  </div>
                </td>
                <td className="px-3 py-2 text-right text-text-muted">{formatCurrency(line.price)}</td>
                <td className="px-3 py-2 text-right text-text-muted">{line.gstPercent}%</td>
                <td className="px-3 py-2 text-right font-medium text-text">
                  {formatCurrency(lineTotal(line))}
                </td>
                <td className="px-3 py-2 text-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(idx)}
                    disabled={disabled}
                    className="h-8 w-8 p-0 text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-surface p-3 sm:p-4">
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-text-muted">Subtotal</span>
          <span className="shrink-0 font-medium text-text">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-text-muted">GST</span>
          <span className="shrink-0 font-medium text-text">{formatCurrency(gstAmount)}</span>
        </div>
        {discount > 0 ? (
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-text-muted">Discount</span>
            <span className="shrink-0 font-medium text-danger">-{formatCurrency(discount)}</span>
          </div>
        ) : null}
        <div className="flex justify-between gap-3 border-t border-border pt-2 text-base">
          <span className="font-semibold text-text">Grand Total</span>
          <span className="shrink-0 font-bold text-primary">{formatCurrency(grandTotal)}</span>
        </div>
      </div>
    </div>
  )
}
