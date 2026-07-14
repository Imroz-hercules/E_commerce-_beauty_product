import { cn } from '@/utils'

interface CategoryFilterProps {
  options: { label: string; value: string }[]
  selected: string[]
  onChange: (values: string[]) => void
  className?: string
}

export function CategoryFilter({ options, selected, onChange, className }: CategoryFilterProps) {
  const toggle = (value: string) => {
    onChange(
      selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value],
    )
  }

  return (
    <fieldset className={cn('space-y-2', className)}>
      <legend className="mb-2 text-sm font-semibold text-text">Category</legend>
      {options.map((option) => (
        <label key={option.value} className="flex cursor-pointer items-center gap-2 text-sm text-text-muted">
          <input
            type="checkbox"
            checked={selected.includes(option.value)}
            onChange={() => toggle(option.value)}
            className="accent-primary"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  )
}
