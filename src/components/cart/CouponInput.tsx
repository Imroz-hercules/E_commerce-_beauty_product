import { type FormEvent } from 'react'
import { Tag } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

interface CouponInputProps {
  value: string
  onChange: (value: string) => void
  onApply: () => void
  onClear: () => void
  error?: string | null
  success?: string | null
  appliedCode?: string | null
  className?: string
}

export function CouponInput({
  value,
  onChange,
  onApply,
  onClear,
  error,
  success,
  appliedCode,
  className,
}: CouponInputProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onApply()
  }

  return (
    <div className={cn('border border-border bg-surface p-4', className)}>
      <div className="mb-3 flex items-center gap-2">
        <Tag className="h-4 w-4 text-primary" />
        <h3 className="font-display text-sm font-semibold text-text">Coupon</h3>
      </div>

      {appliedCode ? (
        <div className="flex items-center justify-between gap-3 rounded-md bg-success-light px-3 py-2 text-sm text-success">
          <span>{success ?? `${appliedCode} applied`}</span>
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
            Remove
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Enter coupon code"
            aria-label="Coupon code"
            className="flex-1"
          />
          <Button type="submit">Apply</Button>
        </form>
      )}

      {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}
      {!appliedCode && success ? <p className="mt-2 text-xs text-success">{success}</p> : null}
      <p className="mt-2 text-xs text-text-muted">Try GLOW30 or WELCOME10</p>
    </div>
  )
}
