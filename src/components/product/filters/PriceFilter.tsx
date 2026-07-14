import { cn } from '@/utils'

interface PriceFilterProps {
  min: number
  max: number
  valueMin: number
  valueMax: number
  onChange: (min: number, max: number) => void
  className?: string
}

export function PriceFilter({ min, max, valueMin, valueMax, onChange, className }: PriceFilterProps) {
  return (
    <fieldset className={cn('space-y-3', className)}>
      <legend className="mb-2 text-sm font-semibold text-text">Price</legend>
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="price-min">
          Min price
        </label>
        <input
          id="price-min"
          type="number"
          min={min}
          max={valueMax}
          value={valueMin}
          onChange={(event) => onChange(Number(event.target.value), valueMax)}
          className="h-9 w-full rounded-md border border-border bg-surface px-2 text-sm"
        />
        <span className="text-text-muted">–</span>
        <label className="sr-only" htmlFor="price-max">
          Max price
        </label>
        <input
          id="price-max"
          type="number"
          min={valueMin}
          max={max}
          value={valueMax}
          onChange={(event) => onChange(valueMin, Number(event.target.value))}
          className="h-9 w-full rounded-md border border-border bg-surface px-2 text-sm"
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={valueMax}
        aria-label="Maximum price"
        onChange={(event) => onChange(valueMin, Number(event.target.value))}
        className="w-full accent-primary"
      />
    </fieldset>
  )
}
