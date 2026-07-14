import type { ShippingOption } from '@/types'
import { formatPrice, cn } from '@/utils'
import { Truck } from 'lucide-react'

interface ShippingEstimatorProps {
  options: ShippingOption[]
  selectedId: string
  onSelect: (id: string) => void
  freeShippingThreshold: number
  banner: string
  currentSubtotal: number
  className?: string
}

export function ShippingEstimator({
  options,
  selectedId,
  onSelect,
  freeShippingThreshold,
  banner,
  currentSubtotal,
  className,
}: ShippingEstimatorProps) {
  const remaining = Math.max(0, freeShippingThreshold - currentSubtotal)
  const qualifies = currentSubtotal >= freeShippingThreshold

  return (
    <div className={cn('border border-border bg-surface p-4', className)}>
      <div className="mb-3 flex items-center gap-2">
        <Truck className="h-4 w-4 text-primary" />
        <h3 className="font-display text-sm font-semibold text-text">Shipping estimate</h3>
      </div>

      <div className="mb-4 rounded-md bg-primary-light px-3 py-2 text-sm text-primary-dark">
        {qualifies ? 'You unlocked free shipping!' : `${banner} · Add ${formatPrice(remaining)} more`}
      </div>

      <fieldset className="space-y-2">
        <legend className="sr-only">Shipping options</legend>
        {options.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-start justify-between gap-3 border border-border px-3 py-2 text-sm has-[:checked]:border-primary"
          >
            <span className="flex items-start gap-2">
              <input
                type="radio"
                name="shipping"
                checked={selectedId === option.id}
                onChange={() => onSelect(option.id)}
                className="mt-1 accent-primary"
              />
              <span>
                <span className="block font-medium text-text">{option.label}</span>
                <span className="text-xs text-text-muted">ETA: {option.eta}</span>
              </span>
            </span>
            <span className="font-medium text-text">
              {qualifies && option.freeThreshold ? 'Free' : formatPrice(option.charge)}
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  )
}
