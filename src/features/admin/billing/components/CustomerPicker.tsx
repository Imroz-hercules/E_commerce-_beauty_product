import { useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/Input'
import { searchCustomers, type BillingCustomerHit } from '../services/billingService'

interface CustomerPickerProps {
  value?: string
  onChange: (customerId?: string) => void
  disabled?: boolean
}

export function CustomerPicker({ value, onChange, disabled }: CustomerPickerProps) {
  const [mode, setMode] = useState<'walkin' | 'customer'>(value ? 'customer' : 'walkin')
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<BillingCustomerHit[]>([])
  const [selected, setSelected] = useState<BillingCustomerHit | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)

  useEffect(() => {
    if (mode !== 'customer') return
    const term = query.trim()
    if (term.length < 2) {
      setHits([])
      return
    }
    const timer = window.setTimeout(() => {
      const id = ++requestId.current
      setIsSearching(true)
      setError(null)
      void searchCustomers(term)
        .then((rows) => {
          if (id !== requestId.current) return
          setHits(rows)
        })
        .catch((err) => {
          if (id !== requestId.current) return
          setHits([])
          setError(err instanceof Error ? err.message : 'Customer search failed')
        })
        .finally(() => {
          if (id === requestId.current) setIsSearching(false)
        })
    }, 250)
    return () => window.clearTimeout(timer)
  }, [query, mode])

  const handleModeChange = (newMode: 'walkin' | 'customer') => {
    setMode(newMode)
    setQuery('')
    setHits([])
    setSelected(null)
    setError(null)
    if (newMode === 'walkin') {
      onChange(undefined)
    }
  }

  const handleSelect = (hit: BillingCustomerHit) => {
    setSelected(hit)
    setQuery(`${hit.firstName} ${hit.lastName}`.trim())
    setHits([])
    onChange(hit.id)
  }

  const handleClear = () => {
    setSelected(null)
    setQuery('')
    setHits([])
    onChange(undefined)
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-text">Customer</label>
      <div className="flex gap-4">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="customer-mode"
            checked={mode === 'walkin'}
            onChange={() => handleModeChange('walkin')}
            disabled={disabled}
            className="h-4 w-4 text-primary"
          />
          <span className="text-sm">Walk-in</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="customer-mode"
            checked={mode === 'customer'}
            onChange={() => handleModeChange('customer')}
            disabled={disabled}
            className="h-4 w-4 text-primary"
          />
          <span className="text-sm">Customer</span>
        </label>
      </div>

      {mode === 'customer' ? (
        <div className="space-y-2">
          <Input
            type="text"
            value={query}
            onChange={(e) => {
              const next = e.target.value
              setQuery(next)
              setSelected(null)
              // Pass phone/CUS/email through so Generate QR can resolve without picking a row
              onChange(next.trim() || undefined)
            }}
            placeholder="Search phone, name, email, or CUS number…"
            disabled={disabled}
          />
          {isSearching ? <p className="text-xs text-text-muted">Searching…</p> : null}
          {error ? <p className="text-xs text-danger">{error}</p> : null}
          {selected ? (
            <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-3 py-2 text-sm">
              <div>
                <p className="font-medium text-text">
                  {selected.firstName} {selected.lastName}
                </p>
                <p className="text-xs text-text-muted">
                  {[selected.customerNumber, selected.phone, selected.email].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button
                type="button"
                className="text-xs uppercase tracking-wide text-text-muted hover:text-text"
                onClick={handleClear}
                disabled={disabled}
              >
                Clear
              </button>
            </div>
          ) : null}
          {!selected && hits.length > 0 ? (
            <ul className="max-h-48 overflow-auto rounded-lg border border-border bg-surface">
              {hits.map((hit) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    className="flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left text-sm hover:bg-gray-50"
                    onClick={() => handleSelect(hit)}
                    disabled={disabled}
                  >
                    <span className="font-medium text-text">
                      {hit.firstName} {hit.lastName}
                    </span>
                    <span className="text-xs text-text-muted">
                      {[hit.customerNumber, hit.phone, hit.email].filter(Boolean).join(' · ')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {!selected && query.trim().length >= 2 && !isSearching && hits.length === 0 ? (
            <p className="text-xs text-text-muted">No customers found. Leave as Walk-in or check the phone number.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
